
import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { format } from 'date-fns';
import { Plus, Search, Filter, Calendar as CalendarIcon, AlertTriangle } from 'lucide-react';
import { Appointment, AppointmentStatus } from '../../types';
import ScheduleCard from './ScheduleCard';
import GroupScheduleCard from './GroupScheduleCard';
import AppointmentModal from './AppointmentModal';
import Modal from '../Common/Modal';
import { useClinic } from '../../context/ClinicContext';

const ScheduleView: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { appointments, addAppointment, updateAppointment, deleteAppointment, updateStatus } = useClinic();
  const [selectedDate, setSelectedDate] = useState(searchParams.get('date') || format(new Date(), 'yyyy-MM-dd'));
  const [filterText, setFilterText] = useState('');
  
  // Modal states
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<Appointment | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleSaveAppointment = (appData: Partial<Appointment>) => {
    if (editingApp && editingApp.id) {
      updateAppointment(editingApp.id, appData);
    } else {
      const newApp: Appointment = {
        ...appData,
        id: Math.random().toString(36).substr(2, 9),
        lastUpdated: Date.now()
      } as Appointment;
      addAppointment(newApp);
    }
    setEditingApp(null);
    setIsAppModalOpen(false);
  };

  const confirmDelete = () => {
    if (deleteConfirmId) {
      deleteAppointment(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  const filteredList = useMemo(() => {
    let list = appointments.filter(app => app.date === selectedDate);
    if (filterText) {
      const lower = filterText.toLowerCase();
      list = list.filter(app => 
        app.patientName.toLowerCase().includes(lower) || 
        app.therapistName.toLowerCase().includes(lower) ||
        app.treatmentItem.toLowerCase().includes(lower)
      );
    }
    return list.sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [appointments, selectedDate, filterText]);

  // Logic to group therapy sessions
  const renderedItems = useMemo(() => {
    const items: (Appointment | { type: 'group'; id: string; appointments: Appointment[] })[] = [];
    const groupMap: Record<string, Appointment[]> = {};

    filteredList.forEach(app => {
      if (app.isGroupTherapy) {
        const key = `group-${app.therapistId}-${app.startTime}-${app.room || 'none'}-${app.treatmentItemId}`;
        if (!groupMap[key]) {
          groupMap[key] = [];
          items.push({ type: 'group', id: key, appointments: groupMap[key] });
        }
        groupMap[key].push(app);
      } else {
        items.push(app);
      }
    });

    return items;
  }, [filteredList]);

  const handleQuickJoin = (app: Appointment) => {
    const template: Partial<Appointment> = {
      date: app.date,
      startTime: app.startTime,
      endTime: app.endTime,
      therapistId: app.therapistId,
      therapistName: app.therapistName,
      category: app.category,
      treatmentItemId: app.treatmentItemId,
      treatmentItem: app.treatmentItem,
      patientPrice: app.patientPrice,
      therapistFee: app.therapistFee,
      isGroupTherapy: true,
      room: app.room,
      status: AppointmentStatus.SCHEDULED,
      patientName: '' 
    };
    setEditingApp(template as Appointment);
    setIsAppModalOpen(true);
  };

  return (
    <div className="space-y-6 pb-24 md:pb-0">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-cheer-yellow rounded-2xl shadow-lg shadow-cheer-yellow/30">
            <CalendarIcon size={24} className="text-cheer-dark" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-cheer-dark">當日排程</h1>
            <p className="text-gray-500 text-sm">{selectedDate}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative group flex-1 md:flex-none min-w-[200px]">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-cheer-orange transition-colors" />
            <input 
              type="text" 
              placeholder="搜尋個案或老師..." 
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-full focus:ring-2 focus:ring-cheer-yellow focus:border-transparent outline-none transition-all shadow-sm font-medium"
            />
          </div>
          
          <div className="relative flex-1 md:flex-none">
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full pl-4 pr-4 py-3 bg-white border border-gray-200 rounded-full focus:ring-2 focus:ring-cheer-yellow outline-none shadow-sm font-bold text-cheer-dark"
            />
          </div>

          <button 
            onClick={() => { setEditingApp(null); setIsAppModalOpen(true); }}
            className="p-3 bg-cheer-orange text-white rounded-full shadow-lg shadow-cheer-orange/30 hover:scale-110 active:scale-95 transition-all"
          >
            <Plus size={24} />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {renderedItems.length > 0 ? (
          renderedItems.map((item) => {
            if ('type' in item && item.type === 'group') {
              const first = item.appointments[0];
              return (
                <GroupScheduleCard 
                  key={item.id}
                  groupTitle={first.treatmentItem}
                  therapistName={first.therapistName}
                  startTime={first.startTime}
                  room={first.room}
                  appointments={item.appointments}
                  onStatusChange={updateStatus}
                  onDelete={(id) => setDeleteConfirmId(id)}
                  onEdit={(app) => { setEditingApp(app); setIsAppModalOpen(true); }}
                  onQuickJoin={handleQuickJoin}
                />
              );
            } else {
              const app = item as Appointment;
              return (
                <ScheduleCard 
                  key={app.id} 
                  appointment={app} 
                  onStatusChange={updateStatus}
                  onDelete={(id) => setDeleteConfirmId(id)}
                  onEdit={(app) => { setEditingApp(app); setIsAppModalOpen(true); }}
                />
              );
            }
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-white/40 rounded-clinic border-2 border-dashed border-gray-200">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
              <Filter size={32} />
            </div>
            <p className="text-xl font-bold text-gray-400 italic">本日目前尚無相關預約</p>
          </div>
        )}
      </div>

      <div className="fixed bottom-8 right-8 md:hidden z-[1000]">
        <button 
          onClick={() => { setEditingApp(null); setIsAppModalOpen(true); }}
          className="w-16 h-16 bg-cheer-orange text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-105 active:scale-90 transition-transform"
        >
          <Plus size={32} />
        </button>
      </div>

      <Modal 
        isOpen={isAppModalOpen} 
        onClose={() => { setIsAppModalOpen(false); setEditingApp(null); }} 
        title={editingApp ? (editingApp.id ? '編輯預約' : '快速加入成員') : '新增預約'}
      >
        <AppointmentModal 
          isOpen={isAppModalOpen}
          onClose={() => { setIsAppModalOpen(false); setEditingApp(null); }}
          onSave={handleSaveAppointment}
          appointment={editingApp}
          initialDate={selectedDate}
        />
      </Modal>

      <Modal 
        isOpen={deleteConfirmId !== null} 
        onClose={() => setDeleteConfirmId(null)} 
        title="確認刪除"
      >
        <div className="text-center space-y-6">
          <div className="inline-flex w-16 h-16 bg-red-50 rounded-full items-center justify-center text-red-500 mb-2">
            <AlertTriangle size={32} />
          </div>
          <p className="text-gray-600 font-medium">確定要刪除這筆預約嗎？<br/>此操作將無法復原。</p>
          <div className="flex gap-4">
            <button 
              onClick={() => setDeleteConfirmId(null)}
              className="flex-1 py-3 bg-gray-100 text-gray-500 rounded-xl font-bold hover:bg-gray-200 transition-colors"
            >
              取消
            </button>
            <button 
              onClick={confirmDelete}
              className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-colors shadow-lg shadow-red-200"
            >
              確認刪除
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ScheduleView;
