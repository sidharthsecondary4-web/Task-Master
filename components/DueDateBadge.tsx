import React from 'react';
import { CalendarIcon } from './icons/CalendarIcon';

interface DueDateBadgeProps {
  dueDate: string;
}

const DueDateBadge: React.FC<DueDateBadgeProps> = ({ dueDate }) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize today to the start of the day

  const date = new Date(dueDate);
  // The date from input is timezone-agnostic (YYYY-MM-DD), so we need to compensate
  // for the user's timezone offset to compare correctly.
  const correctedDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
  correctedDate.setHours(0, 0, 0, 0);

  const isOverdue = correctedDate < today;
  const isToday = correctedDate.getTime() === today.getTime();
  
  let textColor = 'text-slate-500 dark:text-slate-400';
  if (isOverdue) {
    textColor = 'text-rose-600 dark:text-rose-500';
  } else if (isToday) {
    textColor = 'text-amber-600 dark:text-amber-500';
  }

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(correctedDate);

  return (
    <span className={`flex items-center gap-1 text-xs font-medium ${textColor}`}>
      <CalendarIcon className="w-3 h-3" />
      <span>{formattedDate}</span>
    </span>
  );
};

export default DueDateBadge;
