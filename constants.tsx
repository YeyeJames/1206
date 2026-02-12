
import React from 'react';
import { TherapyCategory } from './types.ts';

export const CATEGORY_LABELS: Record<TherapyCategory, string> = {
  [TherapyCategory.PSYCHOLOGY]: '心理',
  [TherapyCategory.OCCUPATIONAL]: '職能',
  [TherapyCategory.RTMS]: 'rTMS',
};

export const TIME_SLOTS = Array.from({ length: 26 }, (_, i) => {
  const hour = Math.floor(i / 2) + 8;
  const minute = i % 2 === 0 ? '00' : '30';
  return `${hour.toString().padStart(2, '0')}:${minute}`;
});

export const CLINIC_ROOMS = ['二診', '3-1', '3-2', '3-3', 'rTMS治療室'];

export const STATUS_COLORS = {
  Scheduled: 'bg-[#fffde7] border-yellow-300',
  Completed: 'bg-green-50 border-green-200',
  Cancelled: 'bg-red-50 border-red-200',
  Leave: 'bg-orange-50 border-orange-200',
};

export const getTimePeriod = (timeStr: string) => {
  const hour = parseInt(timeStr.split(':')[0], 10);
  if (hour < 12) return { label: '上午', color: 'bg-cheer-orange text-white', theme: 'warm' };
  if (hour < 17) return { label: '下午', color: 'bg-sky-400 text-white', theme: 'sky' };
  return { label: '晚上', color: 'bg-indigo-500 text-white', theme: 'indigo' };
};
