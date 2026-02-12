
import React, { useState, useMemo } from 'react';
import { FileText, Download, Printer, TrendingUp, DollarSign, Users, Calendar, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { 
  format, 
  endOfMonth, 
  eachMonthOfInterval, 
  isWithinInterval
} from 'date-fns';
import startOfMonth from 'date-fns/startOfMonth';
import subMonths from 'date-fns/subMonths';
import parseISO from 'date-fns/parseISO';
import zhTW from 'date-fns/locale/zh-TW';

import { useClinic } from '../../context/ClinicContext';
import { Appointment, UserRole, TherapyCategory, AppointmentStatus } from '../../types';

interface TherapistReport {
  id: string;
  name: string;
  totalRevenue: number;
  totalSalary: number;
  count: number;
  items: Appointment[];
}

const ReportsView: React.FC = () => {
  // 從 ClinicContext 獲取真實資料
  const { appointments } = useClinic();
  
  // 月份選擇狀態
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [expandedTherapist, setExpandedTherapist] = useState<string | null>(null);

  // 生成最近 12 個月的選項
  const monthOptions = useMemo(() => {
    const start = subMonths(new Date(), 11);
    const months = eachMonthOfInterval({ start, end: new Date() });
    return months.reverse().map(m => ({
      value: format(m, 'yyyy-MM'),
      label: format(m, 'yyyy年 MM月', { locale: zhTW })
    }));
  }, []);

  // 根據選擇的月份與「已完成 (Completed)」狀態過濾真實預約
  const filteredAppointments = useMemo(() => {
    // 建立該月份的範圍
    const monthStart = startOfMonth(parseISO(`${selectedMonth}-01`));
    const monthEnd = endOfMonth(monthStart);

    return appointments.filter(app => {
      // 只有「已報到 (Completed)」且在該月份內的預約才會進入薪資計算
      const appDate = parseISO(app.date);
      return (
        app.status === AppointmentStatus.COMPLETED && 
        isWithinInterval(appDate, { start: monthStart, end: monthEnd })
      );
    });
  }, [selectedMonth, appointments]);

  // 按治療師分組計算總額
  const therapistReports = useMemo(() => {
    const data = filteredAppointments.reduce((acc, curr) => {
      const tid = curr.therapistId;
      if (!acc[tid]) {
        acc[tid] = { 
          id: tid,
          name: curr.therapistName, 
          totalRevenue: 0, 
          totalSalary: 0, 
          count: 0,
          items: [] 
        };
      }
      acc[tid].totalRevenue += curr.patientPrice;
      acc[tid].totalSalary += curr.therapistFee;
      acc[tid].count += 1;
      acc[tid].items.push(curr);
      return acc;
    }, {} as Record<string, TherapistReport>);

    const reportsArray = Object.values(data) as TherapistReport[];
    return reportsArray.sort((a, b) => b.totalSalary - a.totalSalary);
  }, [filteredAppointments]);

  const exportCSV = () => {
    if (filteredAppointments.length === 0) return;
    const headers = ['日期', '老師姓名', '個案姓名', '項目', '實際收費', '應給薪資'];
    const rows = filteredAppointments.map(app => [
      app.date, 
      app.therapistName, 
      app.patientName, 
      app.treatmentItem, 
      app.patientPrice, 
      app.therapistFee
    ]);
    
    const csvContent = "\uFEFF" + [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `佳樂診所_${selectedMonth}_薪資明細.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* 標題欄 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-500 rounded-2xl shadow-lg shadow-indigo-200">
            <FileText size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-cheer-dark">薪資結算報表</h1>
            <p className="text-gray-500 text-sm">僅計算狀態為「已報到」之個案</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={exportCSV}
            disabled={filteredAppointments.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-full text-sm font-bold text-gray-600 hover:bg-gray-50 shadow-sm transition-all disabled:opacity-30"
          >
            <Download size={18} />
            匯出 CSV
          </button>
          <button 
            onClick={() => window.print()}
            disabled={filteredAppointments.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-cheer-dark text-white rounded-full text-sm font-bold shadow-lg shadow-black/10 hover:opacity-90 transition-all disabled:opacity-30"
          >
            <Printer size={18} />
            列印薪資單
          </button>
        </div>
      </div>

      {/* 月份篩選器 */}
      <div className="glass p-6 rounded-clinic border border-white/40 shadow-xl no-print">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-cheer-yellow/20 rounded-lg">
            <Calendar className="text-cheer-dark" size={20} />
          </div>
          <div className="flex-1 max-w-xs">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">選擇結算月份</label>
            <select 
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full bg-white/50 border border-gray-100 rounded-xl px-4 py-2 font-bold text-cheer-dark focus:ring-2 focus:ring-cheer-yellow outline-none transition-all"
            >
              {monthOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div className="hidden md:flex flex-col items-end">
             <span className="text-xs font-bold text-gray-400">當月結算件數</span>
             <span className="text-xl font-black text-cheer-dark">{filteredAppointments.length} 件</span>
          </div>
        </div>
      </div>

      {/* 總結卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 no-print">
        <div className="glass p-6 rounded-card border border-white shadow-lg space-y-2">
          <p className="text-gray-500 font-bold text-sm">月總收費</p>
          <div className="flex items-end justify-between">
            <p className="text-3xl font-black text-cheer-dark">${therapistReports.reduce((a, b) => a + b.totalRevenue, 0)}</p>
            <DollarSign className="text-green-500 mb-1" size={24} />
          </div>
        </div>
        <div className="glass p-6 rounded-card border border-white shadow-lg space-y-2">
          <p className="text-gray-500 font-bold text-sm">月薪資支出</p>
          <div className="flex items-end justify-between">
            <p className="text-3xl font-black text-cheer-orange">${therapistReports.reduce((a, b) => a + b.totalSalary, 0)}</p>
            <TrendingUp className="text-cheer-orange mb-1" size={24} />
          </div>
        </div>
        <div className="glass p-6 rounded-card border border-white shadow-lg space-y-2">
          <p className="text-gray-500 font-bold text-sm">診所純結餘</p>
          <div className="flex items-end justify-between">
            <p className="text-3xl font-black text-indigo-600">${therapistReports.reduce((a, b) => a + (b.totalRevenue - b.totalSalary), 0)}</p>
            <Info className="text-indigo-400 mb-1" size={24} />
          </div>
        </div>
      </div>

      {/* 治療師清單 */}
      <div className="space-y-4 no-print">
        <h3 className="text-lg font-bold text-cheer-dark px-2">治療師工作酬勞清單</h3>
        {therapistReports.length === 0 ? (
          <div className="p-20 text-center bg-white/40 rounded-clinic border-2 border-dashed border-gray-200">
            <div className="inline-flex p-4 bg-gray-50 rounded-full text-gray-300 mb-4">
              <Calendar size={48} />
            </div>
            <p className="text-xl font-bold text-gray-400 italic">該月份尚未有「已完成」的排程資料</p>
          </div>
        ) : (
          therapistReports.map((report) => (
            <div key={report.id} className="glass rounded-card border border-white shadow-lg overflow-hidden transition-all">
              <div 
                className={`p-6 flex items-center justify-between cursor-pointer hover:bg-white/40 transition-colors ${expandedTherapist === report.id ? 'bg-white/60' : ''}`}
                onClick={() => setExpandedTherapist(expandedTherapist === report.id ? null : report.id)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-cheer-yellow flex items-center justify-center font-bold text-cheer-dark shadow-inner text-lg">
                    {report.name[0]}
                  </div>
                  <div>
                    <h4 className="font-black text-cheer-dark text-lg">{report.name}</h4>
                    <p className="text-xs text-gray-400">本月服務 {report.count} 件個案</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-8">
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">預計給付薪資</p>
                    <p className="text-xl font-black text-cheer-orange">${report.totalSalary}</p>
                  </div>
                  <div className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                    {expandedTherapist === report.id ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                  </div>
                </div>
              </div>

              {expandedTherapist === report.id && (
                <div className="border-t border-gray-100 bg-white/80 p-6 animate-in slide-in-from-top-2 duration-300">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left border-b border-gray-100">
                          <th className="py-2 text-gray-400 font-bold">日期</th>
                          <th className="py-2 text-gray-400 font-bold">個案姓名</th>
                          <th className="py-2 text-gray-400 font-bold">治療項目</th>
                          <th className="py-2 text-gray-400 font-bold">實際收費</th>
                          <th className="py-2 text-gray-400 font-bold text-right">薪資</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {report.items.map((item) => (
                          <tr key={item.id} className="hover:bg-cheer-yellow/5 transition-colors">
                            <td className="py-3 font-medium text-gray-600">{item.date}</td>
                            <td className="py-3 font-bold text-cheer-dark">{item.patientName}</td>
                            <td className="py-3 text-gray-500">{item.treatmentItem}</td>
                            <td className="py-3 text-gray-400 font-mono">${item.patientPrice}</td>
                            <td className="py-3 text-right font-black text-cheer-orange font-mono">${item.therapistFee}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* 列印布局 (A4 Landscape) */}
      {filteredAppointments.length > 0 && (
        <div className="hidden print-only mt-10">
          <div className="text-center mb-10">
            <h2 className="text-4xl font-black mb-2">佳樂診所 - 薪資明細單</h2>
            <p className="text-gray-500 font-bold">結算期間：{selectedMonth}</p>
          </div>
          
          <div className="space-y-16">
            {therapistReports.map((report) => (
              <div key={report.id} className="border-2 border-cheer-dark p-8 rounded-clinic page-break-inside-avoid shadow-sm bg-white">
                <div className="flex justify-between items-end border-b-2 border-cheer-dark pb-6 mb-8">
                  <div>
                    <h3 className="text-3xl font-black">治療師：{report.name}</h3>
                    <p className="text-gray-500 font-bold mt-1">本月服務總計：{report.count} 診次</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">應發薪資總額</p>
                    <p className="text-5xl font-black text-black">${report.totalSalary}</p>
                  </div>
                </div>

                <div className="mb-10">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border-2 border-gray-100 p-3 text-left">日期</th>
                        <th className="border-2 border-gray-100 p-3 text-left">個案</th>
                        <th className="border-2 border-gray-100 p-3 text-left">治療項目</th>
                        <th className="border-2 border-gray-100 p-3 text-right">薪資金額</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.items.map(item => (
                        <tr key={item.id}>
                          <td className="border border-gray-100 p-3">{item.date}</td>
                          <td className="border border-gray-100 p-3 font-bold">{item.patientName}</td>
                          <td className="border border-gray-100 p-3">{item.treatmentItem}</td>
                          <td className="border border-gray-100 p-3 text-right font-mono font-bold">${item.therapistFee}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-between items-center mt-12 pt-8 border-t border-gray-200">
                  <div className="text-sm italic text-gray-400">佳樂診所 人事管理部 敬核</div>
                  <div className="flex gap-16">
                    <div className="flex flex-col items-center">
                      <div className="w-32 border-b-2 border-cheer-dark h-12 mb-2"></div>
                      <span className="text-[10px] font-bold">負責人核章</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="w-32 border-b-2 border-cheer-dark h-12 mb-2"></div>
                      <span className="text-[10px] font-bold">本人簽名領受</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsView;
