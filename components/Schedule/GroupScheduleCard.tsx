
import React from 'react';
import { Users, PlusCircle, MapPin, User } from 'lucide-react';
import { Appointment, AppointmentStatus } from '../../types';
import ScheduleCard from './ScheduleCard';

interface GroupScheduleCardProps {
  groupTitle: string;
  therapistName: string;
  startTime: string;
  room?: string;
  appointments: Appointment[];
  onStatusChange: (id: string, status: AppointmentStatus) => void;
  onDelete: (id: string) => void;
  onEdit: (app: Appointment) => void;
  onQuickJoin: (app: Appointment) => void;
}

const GroupScheduleCard: React.FC<GroupScheduleCardProps> = ({
  groupTitle,
  therapistName,
  startTime,
  room,
  appointments,
  onStatusChange,
  onDelete,
  onEdit,
  onQuickJoin
}) => {
  return (
    <div className="glass rounded-clinic border-2 border-indigo-100 shadow-lg overflow-hidden mb-6">
      {/* Group Header */}
      <div className="bg-indigo-50/50 px-6 py-4 border-b border-indigo-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-200">
            <Users size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-cheer-dark flex items-center gap-2">
              {therapistName} - {groupTitle}
            </h3>
            <div className="flex items-center gap-4 text-sm text-indigo-600 font-bold mt-0.5">
              <span className="flex items-center gap-1">
                <Users size={14} className="opacity-70" />
                團體人數: {appointments.length}
              </span>
              <span className="flex items-center gap-1">
                <MapPin size={14} className="opacity-70" />
                {room || '未指定診間'}
              </span>
            </div>
          </div>
        </div>

        <button 
          onClick={() => onQuickJoin(appointments[0])}
          className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-white border-2 border-indigo-500 text-indigo-600 font-black text-sm shadow-sm hover:bg-indigo-50 transition-all active:scale-95"
        >
          <PlusCircle size={18} />
          快速加入成員
        </button>
      </div>

      {/* Patient Mini Cards List */}
      <div className="p-4 md:p-6 space-y-3 bg-white/30">
        {appointments.map(app => (
          <ScheduleCard 
            key={app.id} 
            appointment={app} 
            onStatusChange={onStatusChange}
            onDelete={onDelete}
            onEdit={onEdit}
            isMini={true}
          />
        ))}
      </div>
    </div>
  );
};

export default GroupScheduleCard;
