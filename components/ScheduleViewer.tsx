
import React, { useState, useMemo } from 'react';
import { ScheduledClass } from '../types';

interface Props {
  schedule: ScheduledClass[];
  summary: string;
}

type ViewMode = 'master' | 'department' | 'professor' | 'room';
type DisplayType = 'list' | 'calendar';

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const HOURS = Array.from({ length: 14 }, (_, i) => i + 7);

const COURSE_COLORS = [
  { bg: 'bg-blue-100', border: 'border-blue-600', text: 'text-blue-900' },
  { bg: 'bg-emerald-100', border: 'border-emerald-600', text: 'text-emerald-900' },
  { bg: 'bg-rose-100', border: 'border-rose-600', text: 'text-rose-900' },
  { bg: 'bg-amber-100', border: 'border-amber-600', text: 'text-amber-900' },
  { bg: 'bg-indigo-100', border: 'border-indigo-600', text: 'text-indigo-900' },
  { bg: 'bg-violet-100', border: 'border-violet-600', text: 'text-violet-900' },
  { bg: 'bg-fuchsia-100', border: 'border-fuchsia-600', text: 'text-fuchsia-900' },
  { bg: 'bg-cyan-100', border: 'border-cyan-600', text: 'text-cyan-900' },
];

const getCourseStyle = (id: string) => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COURSE_COLORS[Math.abs(hash) % COURSE_COLORS.length];
};

const ScheduleViewer: React.FC<Props> = ({ schedule, summary }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('master');
  const [displayType, setDisplayType] = useState<DisplayType>('list');

  const groupedSchedule = useMemo(() => {
    const groups: Record<string, ScheduledClass[]> = {};
    schedule.forEach(item => {
      let key = 'Other';
      if (viewMode === 'department') key = item.department;
      if (viewMode === 'professor') {
        item.professorNames.forEach(pName => {
           if (!groups[pName]) groups[pName] = [];
           groups[pName].push(item);
        });
        return;
      }
      if (viewMode === 'room') key = item.roomName;
      
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return groups;
  }, [schedule, viewMode]);

  const sortedGroups = Object.keys(groupedSchedule).sort();

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Timetable</h2>
          <div className="flex gap-2">
            <button onClick={() => setDisplayType('list')} className={`text-xs px-3 py-1 rounded-full font-bold transition-colors ${displayType === 'list' ? 'bg-accent-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}>List</button>
            <button onClick={() => setDisplayType('calendar')} className={`text-xs px-3 py-1 rounded-full font-bold transition-colors ${displayType === 'calendar' ? 'bg-accent-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}>Calendar</button>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <select 
            className="border p-2 rounded-lg bg-slate-50 dark:bg-slate-900 dark:text-white text-sm font-medium focus:ring-2 focus:ring-accent-500"
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value as ViewMode)}
          >
            <option value="master">Master List</option>
            <option value="department">By Department</option>
            <option value="professor">By Professor</option>
            <option value="room">By Room</option>
          </select>
          <button onClick={() => window.print()} className="bg-accent-600 hover:bg-accent-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2 font-bold shadow-lg">
            PDF/Print
          </button>
        </div>
      </div>

      <div className="bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 p-4 rounded-xl text-emerald-800 dark:text-emerald-400 text-sm italic no-print flex items-start gap-3">
         <div>
          <span className="font-bold block mb-1 uppercase tracking-tighter">AI Reasoning Summary</span>
          {summary}
         </div>
      </div>

      <div className="space-y-12">
        {viewMode === 'master' ? (
          displayType === 'list' ? <ScheduleTable items={schedule} title="Master List" /> : <ScheduleCalendar items={schedule} title="Master Calendar" />
        ) : (
          sortedGroups.map(groupName => (
            <div key={groupName} className="page-break">
              {displayType === 'list' ? <ScheduleTable items={groupedSchedule[groupName]} title={groupName} /> : <ScheduleCalendar items={groupedSchedule[groupName]} title={groupName} />}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const ScheduleTable: React.FC<{ items: ScheduledClass[]; title: string }> = ({ items, title }) => (
  <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
    <div className="bg-slate-50 dark:bg-slate-900 px-6 py-4 border-b border-slate-200 dark:border-slate-700">
      <h3 className="font-bold text-slate-700 dark:text-slate-300 text-lg uppercase tracking-wider">{title}</h3>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-slate-50 dark:bg-slate-900 text-slate-400 text-xs font-bold uppercase">
            <th className="px-6 py-3">Course</th>
            <th className="px-6 py-3">Days</th>
            <th className="px-6 py-3">Time</th>
            <th className="px-6 py-3">Room</th>
            <th className="px-6 py-3">Professor(s)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
          {items.map((item, idx) => (
            <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
              <td className="px-6 py-4">
                <div className="font-black text-xs text-accent-600 uppercase">{item.courseNumber}</div>
                <div className="font-semibold text-slate-800 dark:text-white">{item.courseName}</div>
              </td>
              <td className="px-6 py-4">
                <div className="flex gap-1">
                  {item.days.map(d => <span key={d} className="bg-accent-50 dark:bg-accent-900/20 text-accent-600 text-[10px] px-1.5 py-0.5 rounded font-bold">{d.substring(0, 3)}</span>)}
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 font-medium">{item.startTime} - {item.endTime}</td>
              <td className="px-6 py-4 text-accent-600 font-bold">{item.roomName}</td>
              <td className="px-6 py-4 text-slate-700 dark:text-slate-300 text-sm">{item.professorNames.join(', ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const ScheduleCalendar: React.FC<{ items: ScheduledClass[]; title: string }> = ({ items, title }) => {
  const getSlotPosition = (time: string) => {
    const [h, m] = time.split(':').map(Number);
    return ((h - 7) * 60 + m);
  };
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden p-6">
      <h3 className="font-bold text-slate-700 dark:text-slate-300 text-lg uppercase tracking-wider mb-6 border-b pb-4">{title}</h3>
      <div className="grid grid-cols-[80px_repeat(5,1fr)] relative border-l border-t border-slate-100 dark:border-slate-700">
        <div className="bg-slate-50 dark:bg-slate-900 h-10"></div>
        {DAYS.map(day => <div key={day} className="bg-slate-50 dark:bg-slate-900 border-r dark:border-slate-700 text-center py-2 text-xs font-bold text-slate-400 uppercase">{day}</div>)}
        {HOURS.map(hour => (
          <React.Fragment key={hour}>
            <div className="border-r border-b dark:border-slate-700 h-12 flex items-center justify-center text-[10px] font-bold text-slate-400">{hour}:00</div>
            {DAYS.map(day => (
              <div key={`${hour}-${day}`} className="border-r border-b dark:border-slate-700 h-12 relative">
                {items.filter(item => item.days.includes(day) && item.startTime.startsWith(hour.toString().padStart(2, '0'))).map((item, idx) => {
                  const style = getCourseStyle(item.courseId);
                  const top = (parseInt(item.startTime.split(':')[1]) / 60) * 48;
                  const duration = (getSlotPosition(item.endTime) - getSlotPosition(item.startTime));
                  const height = (duration / 60) * 48;
                  return (
                    <div key={`${item.courseId}-${idx}`} style={{ top: `${top}px`, height: `${height}px` }} className={`absolute left-0.5 right-0.5 ${style.bg} border-l-4 ${style.border} rounded p-1 z-10 overflow-hidden shadow-sm`}>
                      <div className={`text-[9px] font-black uppercase tracking-tighter ${style.text}`}>{item.courseNumber}</div>
                      <div className={`text-[8px] font-bold leading-tight truncate ${style.text}`}>{item.courseName}</div>
                      <div className="text-[7px] text-slate-500 font-medium truncate">{item.roomName} | {item.startTime}</div>
                    </div>
                  );
                })}
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default ScheduleViewer;
