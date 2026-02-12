
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, addDays, isSameDay, isToday } from 'date-fns';
// Fix: Import startOfWeek from specific subpath to resolve "no exported member" error
import startOfWeek from 'date-fns/startOfWeek';
// Fix: Import zhTW from specific subpath to resolve "no exported member" error
import zhTW from 'date-fns/locale/zh-TW';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import { UserRole } from '../../types';

const WeekDetailedView: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { appointments } = useClinic();
  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i));
  }, [currentWeekStart]);

  const changeWeek = (amount: number) => {
    setCurrentWeekStart(prev => addDays(prev, amount * 7));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-cheer-yellow rounded-2xl shadow-lg shadow-cheer-yellow/30">
            <CalendarIcon size={24} className="text-cheer-dark" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-cheer-dark">週排程概覽</h1>
            <p className="text-gray-500 text-sm">{format(currentWeekStart, 'yyyy年 MM月')} 第 {format(currentWeekStart, 'w')} 週</p>
          </div>
        </div>

        <div className="flex items-center bg-white p-1 rounded-full border border-gray-200 shadow-sm">
          <button onClick={() => changeWeek(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={() => setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}
            className="px-4 py-1.5 text-sm font-bold text-cheer-dark hover:bg-cheer-yellow/10 rounded-full"
          >
            本週
          </button>
          <button onClick={() => changeWeek(1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="glass rounded-clinic border border-white/40 shadow-xl overflow-hidden">
        {/* Desk view: 7 columns */}
        <div className="hidden lg:grid grid-cols-7 border-b border-gray-200 bg-white/50">
          {weekDays.map((day) => {
            const isSat = day.getDay() === 6;
            const isSun = day.getDay() === 0;
            const today = isToday(day);
            
            return (
              <div 
                key={day.toISOString()} 
                className={`p-4 border-r border-gray-100 last:border-0 text-center ${today ? 'bg-cheer-yellow/10 ring-2 ring-inset ring-cheer-yellow' : ''}`}
              >
                <p className={`text-xs font-bold mb-1 ${isSat ? 'text-blue-500' : isSun ? 'text-red-500' : 'text-gray-400'}`}>
                  {format(day, 'EEEE', { locale: zhTW })}
                </p>
                <p className={`text-xl font-bold ${today ? 'text-cheer-orange' : 'text-cheer-dark'}`}>
                  {format(day, 'd')}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-7 divide-y lg:divide-y-0 lg:divide-x divide-gray-100 min-h-[500px]">
          {weekDays.map((day) => {
            const dayStr = format(day, 'yyyy-MM-dd');
            const dayAppointments = appointments.filter(app => app.date === dayStr);
            const today = isToday(day);

            return (
              <div 
                key={day.toISOString()} 
                className={`p-2 min-h-[150px] transition-colors group cursor-pointer hover:bg-white/40 ${today ? 'bg-cheer-yellow/5' : ''}`}
                onClick={() => navigate(`/?date=${dayStr}`)}
              >
                {/* Mobile Day Indicator */}
                <div className="lg:hidden flex items-center justify-between mb-2 px-2">
                  <span className="font-bold text-cheer-dark">{format(day, 'MM/dd EEEE', { locale: zhTW })}</span>
                  {today && <span className="text-[10px] bg-cheer-orange text-white px-2 py-0.5 rounded-full uppercase font-bold">Today</span>}
                </div>

                <div className="space-y-2">
                  {dayAppointments.length === 0 ? (
                    <p className="text-[10px] text-gray-300 italic text-center py-4 opacity-0 group-hover:opacity-100">尚無預約</p>
                  ) : (
                    dayAppointments.map(app => (
                      <div 
                        key={app.id} 
                        className={`p-2 rounded-xl border text-[10px] leading-tight shadow-sm bg-white ${
                          app.isGroupTherapy ? 'border-indigo-200' : 'border-cheer-yellow/40'
                        } ${app.status === 'Completed' ? 'opacity-50 grayscale' : ''}`}
                      >
                        <div className="flex justify-between font-bold mb-1">
                          <span>{app.startTime}</span>
                          <span className="text-cheer-orange">{app.patientName}</span>
                        </div>
                        <div className="text-gray-500 truncate">{app.treatmentItem}</div>
                        <div className="flex justify-between mt-1 text-gray-400">
                          <span>{app.therapistName}</span>
                          {user?.role !== UserRole.THERAPIST && <span className="font-bold">${app.patientPrice}</span>}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default WeekDetailedView;
