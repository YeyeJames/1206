
import React from 'react';
import { Edit3, CheckCircle2, XCircle, Clock, Users, PlusCircle, User, MapPin } from 'lucide-react';
import { Appointment, AppointmentStatus } from '../../types.ts';
import { STATUS_COLORS, getTimePeriod, CATEGORY_LABELS } from '../../constants.tsx';

interface ScheduleCardProps {
  appointment: Appointment;
  onStatusChange: (id: string, status: AppointmentStatus) => void;
  onDelete: (id: string) => void;
  onEdit?: (app: Appointment) => void;
  onQuickJoin?: (id: string) => void;
  isMini?: boolean;
}

const ScheduleCard: React.FC<ScheduleCardProps> = ({ 
  appointment, 
  onStatusChange, 
  onDelete,
  onEdit,
  onQuickJoin,
  isMini = false
}) => {
  const period = getTimePeriod(appointment.startTime);
  const statusClass = STATUS_COLORS[appointment.status];
  const isGroup = appointment.isGroupTherapy;

  if (isMini) {
    return (
      <div className={`flex flex-col sm:flex-row items-center gap-4 p-3 rounded-2xl border-2 transition-all duration-200 ${statusClass} hover:border-indigo-300`}>
        <div className="flex-1 min-w-0 flex items-center gap-3 w-full">
          <div className="w-10 h-10 rounded-full bg-white/80 border border-black/5 flex items-center justify-center text-cheer-dark shadow-sm shrink-0">
            <User size={20} />
          </div>
          <div className="truncate">
            <h4 className="font-black text-cheer-dark text-lg truncate">{appointment.patientName}</h4>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">應收: ${appointment.patientPrice}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          {appointment.status === AppointmentStatus.SCHEDULED ? (
            <>
              <button onClick={() => onStatusChange(appointment.id, AppointmentStatus.COMPLETED)} className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-green-500 text-white text-xs font-black shadow-md shadow-green-200 hover:bg-green-600 transition-all"><CheckCircle2 size={14} /> 報到</button>
              <button onClick={() => onStatusChange(appointment.id, AppointmentStatus.LEAVE)} className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-orange-400 text-white text-xs font-black shadow-md shadow-orange-200 hover:bg-orange-500 transition-all"><Clock size={14} /> 請假</button>
            </>
          ) : (
            <div className="flex items-center gap-3 px-2">
               <span className={`text-[11px] font-black uppercase px-3 py-1 rounded-full ${appointment.status === AppointmentStatus.COMPLETED ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{appointment.status === AppointmentStatus.COMPLETED ? '已報到' : '已請假'}</span>
               <button onClick={() => onStatusChange(appointment.id, AppointmentStatus.SCHEDULED)} className="text-[10px] font-bold text-gray-400 hover:text-cheer-dark underline decoration-dotted underline-offset-4">重設</button>
            </div>
          )}
          <div className="flex items-center gap-1 border-l border-black/5 pl-2 ml-1">
            <button onClick={() => onEdit?.(appointment)} className="p-2 text-gray-300 hover:text-cheer-dark transition-colors"><Edit3 size={16} /></button>
            <button onClick={() => onDelete(appointment.id)} className="p-2 text-gray-200 hover:text-red-500 transition-colors"><XCircle size={16} /></button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative group flex flex-col md:flex-row gap-4 p-4 md:p-5 rounded-card border-2 transition-all duration-300 ${statusClass} shadow-sm hover:shadow-xl hover:-translate-y-1 ${isGroup ? 'border-l-8 border-l-indigo-400' : ''}`}>
      <div className={`flex-shrink-0 flex flex-col items-center justify-center w-full md:w-20 py-3 md:py-0 rounded-2xl ${period.color} shadow-lg shadow-black/5`}>
        <span className="text-[10px] font-bold opacity-80 uppercase tracking-wider">{period.label}</span>
        <span className="text-xl font-bold">{appointment.startTime}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center flex-wrap gap-2 mb-1">
          <h3 className="text-xl font-bold text-cheer-dark truncate">{appointment.patientName}</h3>
          {isGroup && <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700 uppercase"><Users size={10} /> 團體成員</div>}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500 font-medium">
          <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-cheer-orange" />{CATEGORY_LABELS[appointment.category]} - {appointment.treatmentItem}</span>
          <span className="flex items-center gap-1"><Users size={14} />{appointment.therapistName}</span>
          {appointment.room && <span className="flex items-center gap-1"><MapPin size={14} />診間: {appointment.room}</span>}
        </div>
        {!isGroup && <div className="mt-2"><div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/50 border border-black/5 text-[10px] font-bold text-cheer-dark">收費: ${appointment.patientPrice}</div></div>}
      </div>
      <div className="flex flex-col items-stretch justify-center gap-3 border-t md:border-t-0 md:border-l border-black/5 pt-4 md:pt-0 md:pl-5 md:min-w-[160px] flex-shrink-0">
        {appointment.status === AppointmentStatus.SCHEDULED ? (
          <div className="grid grid-cols-2 md:flex md:flex-col gap-2 w-full">
            {isGroup && onQuickJoin && <button onClick={() => onQuickJoin(appointment.id)} className="col-span-2 flex items-center justify-center gap-1 px-3 py-2 rounded-full bg-indigo-500 text-white text-[11px] font-bold shadow-md shadow-indigo-200 hover:bg-indigo-600 transition-colors w-full"><PlusCircle size={14} /> 快速加入</button>}
            <button onClick={() => onStatusChange(appointment.id, AppointmentStatus.COMPLETED)} className="flex items-center justify-center gap-1 px-4 py-2 rounded-full bg-green-500 text-white text-xs font-bold hover:bg-green-600 transition-colors shadow-md shadow-green-200"><CheckCircle2 size={14} /> 報到</button>
            <button onClick={() => onStatusChange(appointment.id, AppointmentStatus.LEAVE)} className="flex items-center justify-center gap-1 px-4 py-2 rounded-full bg-orange-400 text-white text-xs font-bold hover:bg-orange-500 transition-colors shadow-md shadow-orange-200"><Clock size={14} /> 請假</button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full ${appointment.status === AppointmentStatus.COMPLETED ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{appointment.status === AppointmentStatus.COMPLETED ? '已報到' : '已請假'}</span>
            <button onClick={() => onStatusChange(appointment.id, AppointmentStatus.SCHEDULED)} className="text-[10px] font-bold text-gray-400 hover:text-cheer-dark underline decoration-dotted underline-offset-4">取消狀態</button>
          </div>
        )}
        <div className="flex items-center justify-center gap-4 pt-1 border-t border-black/5 md:border-0">
          <button onClick={() => onEdit?.(appointment)} className="p-2 text-gray-400 hover:text-cheer-dark hover:bg-black/5 rounded-full transition-all" title="編輯預約"><Edit3 size={18} /></button>
          <button onClick={() => onDelete(appointment.id)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all" title="刪除預約"><XCircle size={18} /></button>
        </div>
      </div>
    </div>
  );
};

export default ScheduleCard;
