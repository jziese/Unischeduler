
import React, { useState, useEffect } from 'react';
import { Professor, Course, Room, ScheduledClass, DurationType, GlobalConstraints } from './types';
import ProfessorManager from './components/ProfessorManager';
import CourseManager from './components/CourseManager';
import RoomManager from './components/RoomManager';
import GlobalSettings from './components/GlobalSettings';
import ScheduleViewer from './components/ScheduleViewer';
import { generateScheduleWithAI } from './services/geminiService';

type ThemeColor = 'indigo' | 'rose' | 'emerald' | 'amber' | 'slate';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'globals' | 'profs' | 'courses' | 'rooms' | 'schedule'>('profs');
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [themeColor, setThemeColor] = useState<ThemeColor>('indigo');
  const [globals, setGlobals] = useState<GlobalConstraints>({
    startHour: "08:20",
    endHour: "18:00",
    minuteOffset: 20,
    additionalRules: "Non-locked classes should end no later than 16:10."
  });
  const [schedule, setSchedule] = useState<ScheduledClass[]>([]);
  const [summary, setSummary] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  useEffect(() => {
    setProfessors([
      { id: '1', name: 'Dr. Alice Smith', department: 'Biology', constraints: 'Prefer teaching MWF mornings. No classes after 3pm.' },
      { id: '2', name: 'Prof. Bob Jones', department: 'Arts', constraints: 'Prefers studio rooms with hardwood floors.' }
    ]);
    setRooms([
      { id: '1', name: 'Science Hall 101', capacity: 50 },
      { id: '2', name: 'Studio 302', capacity: 30 }
    ]);
    setCourses([
      { 
        id: '1', name: 'Introduction to Bio', courseNumber: 'BIO 101', professorIds: ['1'], preferredRoomId: '1', 
        durationType: DurationType.FOUR_BY_FIFTY, department: 'Biology', otherConstraints: '', conflictingCourseIds: [], isLocked: false 
      },
      { 
        id: '2', name: 'Dance 101', courseNumber: 'THEA 120', professorIds: ['2'], preferredRoomId: '2', 
        durationType: DurationType.TWO_BY_ONE_FIFTY, department: 'Arts', otherConstraints: '', conflictingCourseIds: [], 
        isLocked: true, lockedRoomId: '2', lockedDays: ['Monday', 'Wednesday'], lockedStartTime: '11:20', lockedEndTime: '12:10' 
      }
    ]);
  }, []);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const result = await generateScheduleWithAI(professors, rooms, courses, globals);
      setSchedule(result.classes);
      setSummary(result.generationSummary);
      setActiveTab('schedule');
    } catch (err) {
      setError("AI Generation failed. Check API key.");
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const themeClasses = {
    indigo: { accent: 'text-indigo-600', bg: 'bg-indigo-600', hover: 'hover:bg-indigo-700', border: 'border-indigo-600' },
    rose: { accent: 'text-rose-600', bg: 'bg-rose-600', hover: 'hover:bg-rose-700', border: 'border-rose-600' },
    emerald: { accent: 'text-emerald-600', bg: 'bg-emerald-600', hover: 'hover:bg-emerald-700', border: 'border-emerald-600' },
    amber: { accent: 'text-amber-600', bg: 'bg-amber-600', hover: 'hover:bg-amber-700', border: 'border-amber-600' },
    slate: { accent: 'text-slate-800', bg: 'bg-slate-800', hover: 'hover:bg-slate-900', border: 'border-slate-800' },
  };

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-900 pb-20 transition-colors duration-300`}>
      <style>{`
        :root {
          --accent-600: ${themeColor === 'indigo' ? '#4f46e5' : themeColor === 'rose' ? '#e11d48' : themeColor === 'emerald' ? '#059669' : themeColor === 'amber' ? '#d97706' : '#1e293b'};
          --accent-700: ${themeColor === 'indigo' ? '#4338ca' : themeColor === 'rose' ? '#be123c' : themeColor === 'emerald' ? '#047857' : themeColor === 'amber' ? '#b45309' : '#0f172a'};
        }
        .bg-accent-600 { background-color: var(--accent-600); }
        .bg-accent-700 { background-color: var(--accent-700); }
        .text-accent-600 { color: var(--accent-600); }
        .border-accent-600 { border-color: var(--accent-600); }
        .bg-accent-50 { background-color: ${themeColor === 'indigo' ? '#eef2ff' : themeColor === 'rose' ? '#fff1f2' : themeColor === 'emerald' ? '#ecfdf5' : themeColor === 'amber' ? '#fffbeb' : '#f8fafc'}; }
      `}</style>

      <nav className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="bg-accent-600 p-2 rounded-lg"><svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div>
                <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter">UNISCHEDULER <span className="text-accent-600">AI</span></h1>
              </div>
              <div className="hidden md:flex items-center gap-2 px-4 border-l dark:border-slate-700">
                {(['indigo', 'rose', 'emerald', 'amber', 'slate'] as ThemeColor[]).map(c => (
                  <button key={c} onClick={() => setThemeColor(c)} className={`w-4 h-4 rounded-full ${themeClasses[c].bg} ${themeColor === c ? 'ring-2 ring-offset-2 ring-slate-400' : ''}`} />
                ))}
              </div>
            </div>
            <div className="hidden md:flex space-x-6 h-full items-center">
              <TabButton active={activeTab === 'globals'} onClick={() => setActiveTab('globals')}>Rules</TabButton>
              <TabButton active={activeTab === 'profs'} onClick={() => setActiveTab('profs')}>Profs</TabButton>
              <TabButton active={activeTab === 'courses'} onClick={() => setActiveTab('courses')}>Courses</TabButton>
              <TabButton active={activeTab === 'rooms'} onClick={() => setActiveTab('rooms')}>Rooms</TabButton>
              <TabButton active={activeTab === 'schedule'} onClick={() => setActiveTab('schedule')}>Final</TabButton>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white">
                {isDarkMode ? <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" /></svg> : <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" /></svg>}
              </button>
              <button onClick={handleGenerate} disabled={isGenerating} className={`px-6 py-2 rounded-full font-bold text-white shadow-lg transition-all ${isGenerating ? 'bg-slate-300' : 'bg-accent-600 hover:bg-accent-700'}`}>
                {isGenerating ? 'Optimizing...' : 'Generate AI Schedule'}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 pt-8">
        {error && <div className="mb-6 bg-rose-50 p-3 rounded-xl border border-rose-200 text-rose-700 flex items-center gap-3">{error}</div>}
        <div className="animate-fade-in">
          {activeTab === 'globals' && <GlobalSettings globals={globals} onUpdate={setGlobals} />}
          {activeTab === 'profs' && <ProfessorManager professors={professors} onUpdate={setProfessors} />}
          {activeTab === 'courses' && <CourseManager courses={courses} professors={professors} rooms={rooms} onUpdate={setCourses} />}
          {activeTab === 'rooms' && <RoomManager rooms={rooms} onUpdate={setRooms} />}
          {activeTab === 'schedule' && (schedule.length > 0 ? <ScheduleViewer schedule={schedule} summary={summary} /> : <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700"><h3 className="text-2xl font-bold dark:text-white">Ready to Schedule?</h3><p className="text-slate-500 mt-2">Fill in your data then hit the generate button.</p></div>)}
        </div>
      </main>

      {isGenerating && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-[100] no-print">
          <div className="bg-white dark:bg-slate-800 p-10 rounded-3xl text-center space-y-6 animate-in zoom-in duration-300">
            <div className="w-24 h-24 border-4 border-slate-100 dark:border-slate-700 border-t-accent-600 rounded-full animate-spin mx-auto" />
            <h3 className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter uppercase">Syncing Logic...</h3>
            <p className="text-slate-500 text-sm">Our AI is balancing co-taught classes, explicit conflicts, and departmental rules.</p>
          </div>
        </div>
      )}
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button onClick={onClick} className={`px-2 pt-1 border-b-4 text-sm font-bold transition-all h-full ${active ? 'border-accent-600 text-accent-600' : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}>
    {children}
  </button>
);

export default App;
