
import React, { useState, useEffect, useMemo } from 'react';
import { TherapyCategory, Appointment, AppointmentStatus, TreatmentItem, Therapist } from '../../types';
import { CATEGORY_LABELS, TIME_SLOTS, CLINIC_ROOMS } from '../../constants';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (app: Partial<Appointment>) => void;
  appointment?: Appointment | null;
  initialDate?: string;
}

const AppointmentModal: React.FC<AppointmentModalProps> = ({ isOpen, onClose, onSave, appointment, initialDate }) => {
  // Load settings from localStorage
  const treatmentItems: TreatmentItem[] = JSON.parse(localStorage.getItem('clinic_items') || '[]');
  const therapists: Therapist[] = JSON.parse(localStorage.getItem('clinic_therapists') || '[]');

  const [formData, setFormData] = useState<Partial<Appointment>>({
    patientName: '',
    therapistId: therapists[0]?.id || 't1',
    therapistName: therapists[0]?.name || '王老師',
    date: initialDate || new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    category: TherapyCategory.PSYCHOLOGY,
    treatmentItemId: '',
    treatmentItem: '',
    patientPrice: 0,
    therapistFee: 0,
    isGroupTherapy: false,
    status: AppointmentStatus.SCHEDULED,
    room: ''
  });

  useEffect(() => {
    if (appointment) {
      setFormData(appointment);
    } else {
      setFormData(prev => ({ 
        ...prev, 
        patientName: '',
        date: initialDate || prev.date 
      }));
    }
  }, [appointment, initialDate, isOpen]);

  const filteredItems = useMemo(() => {
    return treatmentItems.filter(item => item.category === formData.category);
  }, [formData.category, treatmentItems]);

  const handleCategoryChange = (cat: TherapyCategory) => {
    setFormData(prev => ({ 
      ...prev, 
      category: cat,
      treatmentItemId: '',
      treatmentItem: '',
      patientPrice: 0,
      therapistFee: 0,
      isGroupTherapy: false
    }));
  };

  const handleTherapistChange = (therapistId: string) => {
    const t = therapists.find(x => x.id === therapistId);
    if (t) {
      setFormData(prev => ({
        ...prev,
        therapistId: t.id,
        therapistName: t.name
      }));
    }
  };

  const handleItemChange = (itemId: string) => {
    const item = treatmentItems.find(i => i.id === itemId);
    if (item) {
      setFormData(prev => ({
        ...prev,
        treatmentItemId: item.id,
        treatmentItem: item.name,
        patientPrice: item.defaultPrice,
        therapistFee: item.defaultFee,
        isGroupTherapy: item.isGroup
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.treatmentItemId) {
      alert('請選擇治療項目');
      return;
    }
    onSave(formData);
    onClose();
  };

  // Determine if this is a "Quick Join" template (has data but no ID)
  const isTemplate = appointment && !appointment.id;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-bold text-gray-400 mb-1">個案姓名</label>
          <input 
            type="text" 
            required
            autoFocus
            value={formData.patientName}
            onChange={e => setFormData({ ...formData, patientName: e.target.value })}
            className="w-full px-4 py-4 bg-white/50 border-2 border-cheer-yellow/30 rounded-2xl focus:ring-4 focus:ring-cheer-yellow/20 focus:border-cheer-yellow outline-none font-black text-xl text-cheer-dark placeholder:font-normal placeholder:text-gray-300 transition-all shadow-sm"
            placeholder="請輸入個案姓名"
          />
          {isTemplate && (
            <p className="mt-2 text-xs text-indigo-500 font-bold flex items-center gap-1">
              ✨ 已自動載入團體設定，僅需輸入姓名即可完成。
            </p>
          )}
        </div>

        <div className={isTemplate ? 'opacity-60 grayscale-[0.5]' : ''}>
          <label className="block text-sm font-bold text-gray-400 mb-1">治療師姓名</label>
          <select 
            value={formData.therapistId}
            onChange={e => handleTherapistChange(e.target.value)}
            disabled={isTemplate}
            className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-cheer-yellow outline-none font-bold disabled:bg-gray-100"
          >
            {therapists.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        <div className={isTemplate ? 'opacity-60 grayscale-[0.5]' : ''}>
          <label className="block text-sm font-bold text-gray-400 mb-1">治療類別</label>
          <select 
            value={formData.category}
            onChange={e => handleCategoryChange(e.target.value as TherapyCategory)}
            disabled={isTemplate}
            className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-cheer-yellow outline-none font-bold disabled:bg-gray-100"
          >
            {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
        </div>

        <div className={isTemplate ? 'opacity-60 grayscale-[0.5]' : ''}>
          <label className="block text-sm font-bold text-gray-400 mb-1">治療項目</label>
          <select 
            required
            value={formData.treatmentItemId}
            onChange={e => handleItemChange(e.target.value)}
            disabled={isTemplate}
            className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-cheer-yellow outline-none font-bold disabled:bg-gray-100"
          >
            <option value="">請選擇項目</option>
            {filteredItems.map(item => (
              <option key={item.id} value={item.id}>
                {item.name} {item.isGroup ? '(團體)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className={isTemplate ? 'opacity-60 grayscale-[0.5]' : ''}>
          <label className="block text-sm font-bold text-gray-400 mb-1">開始時間</label>
          <select 
            value={formData.startTime}
            onChange={e => setFormData({ ...formData, startTime: e.target.value })}
            disabled={isTemplate}
            className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-cheer-yellow outline-none font-bold disabled:bg-gray-100"
          >
            {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className={isTemplate ? 'opacity-60 grayscale-[0.5]' : ''}>
          <label className="block text-sm font-bold text-gray-400 mb-1">治療地點 (診間)</label>
          <select 
            value={formData.room}
            onChange={e => setFormData({ ...formData, room: e.target.value })}
            disabled={isTemplate}
            className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-cheer-yellow outline-none font-bold disabled:bg-gray-100"
          >
            <option value="">請選擇診間</option>
            {CLINIC_ROOMS.map(room => (
              <option key={room} value={room}>{room}</option>
            ))}
          </select>
        </div>

        <div className="col-span-2 p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase">預計收費金額</label>
            <p className="text-2xl font-black text-cheer-dark">${formData.patientPrice}</p>
          </div>
          {formData.isGroupTherapy && (
            <div className="pt-2">
               <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700">
                ✨ 團體項目
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="pt-6 flex gap-3">
        <button 
          type="button" 
          onClick={onClose}
          className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-bold hover:bg-gray-200 transition-colors"
        >
          取消
        </button>
        <button 
          type="submit"
          className="flex-1 py-4 bg-cheer-orange text-white rounded-2xl font-black text-lg shadow-lg shadow-cheer-orange/30 hover:bg-cheer-orange/90 active:scale-95 transition-all"
        >
          {isTemplate ? '確認加入成員' : '儲存預約'}
        </button>
      </div>
    </form>
  );
};

export default AppointmentModal;
