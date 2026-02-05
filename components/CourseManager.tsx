
import React, { useState } from 'react';
import { Course, Professor, Room, DurationType } from '../types';

interface Props {
  courses: Course[];
  professors: Professor[];
  rooms: Room[];
  onUpdate: (courses: Course[]) => void;
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const CourseManager: React.FC<Props> = ({ courses, professors, rooms, onUpdate }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Course>>({});

  const departments = Array.from(new Set(courses.map(c => c.department))).filter(Boolean);

  const handleAdd = () => {
    const newCourse: Course = {
      id: crypto.randomUUID(),
      name: 'New Course',
      courseNumber: '',
      professorIds: [],
      preferredRoomId: rooms[0]?.id || '',
      durationType: DurationType.FOUR_BY_FIFTY,
      department: '',
      otherConstraints: '',
      conflictingCourseIds: [],
      isLocked: false
    };
    onUpdate([...courses, newCourse]);
    setEditingId(newCourse.id);
    setFormData(newCourse);
  };

  const handleSave = () => {
    if (editingId) {
      onUpdate(courses.map(c => c.id === editingId ? { ...c, ...formData } as Course : c));
      setEditingId(null);
    }
  };

  const handleDelete = (id: string) => {
    onUpdate(courses.filter(c => c.id !== id));
  };

  const toggleDay = (day: string) => {
    const current = formData.lockedDays || [];
    setFormData({ ...formData, lockedDays: current.includes(day) ? current.filter(d => d !== day) : [...current, day] });
  };

  const toggleProfessor = (profId: string) => {
    const current = formData.professorIds || [];
    setFormData({ ...formData, professorIds: current.includes(profId) ? current.filter(id => id !== profId) : [...current, profId] });
  };

  const toggleConflict = (conflictId: string) => {
    const current = formData.conflictingCourseIds || [];
    setFormData({ ...formData, conflictingCourseIds: current.includes(conflictId) ? current.filter(id => id !== conflictId) : [...current, conflictId] });
  };

  return (
    <div className="space-y-6">
      <datalist id="course-dept-list">
        {departments.map(d => <option key={d} value={d} />)}
      </datalist>

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Courses</h2>
        <button 
          onClick={handleAdd}
          className="bg-accent-600 hover:bg-accent-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          Add Course
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {courses.map(course => (
          <div key={course.id} className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
            {editingId === course.id ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">COURSE NAME</label>
                    <input 
                      className="w-full border p-2 rounded dark:bg-slate-900 dark:text-white dark:border-slate-600"
                      value={formData.name || ''}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">COURSE NUMBER (e.g. THEA 120)</label>
                    <input 
                      className="w-full border p-2 rounded dark:bg-slate-900 dark:text-white dark:border-slate-600"
                      value={formData.courseNumber || ''}
                      onChange={e => setFormData({ ...formData, courseNumber: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">DEPARTMENT</label>
                  <input 
                    className="w-full border p-2 rounded dark:bg-slate-900 dark:text-white dark:border-slate-600"
                    value={formData.department || ''}
                    list="course-dept-list"
                    onChange={e => setFormData({ ...formData, department: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Professors (Co-teaching supported)</label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {professors.map(p => (
                      <button
                        key={p.id}
                        onClick={() => toggleProfessor(p.id)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${formData.professorIds?.includes(p.id) ? 'bg-accent-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'}`}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Schedule Pattern</label>
                    <select 
                      className="w-full border p-2 rounded dark:bg-slate-900 dark:text-white dark:border-slate-600"
                      value={formData.durationType || ''}
                      onChange={e => setFormData({ ...formData, durationType: e.target.value as DurationType })}
                    >
                      {Object.values(DurationType).map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </div>
                  {formData.durationType === DurationType.OTHER && (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Custom Frequency/Duration</label>
                      <input 
                        className="w-full border p-2 rounded dark:bg-slate-900 dark:text-white dark:border-slate-600"
                        placeholder="e.g. 1x/week 50 min"
                        value={formData.customDuration || ''}
                        onChange={e => setFormData({ ...formData, customDuration: e.target.value })}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Cannot overlap with:</label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {courses.filter(c => c.id !== course.id).map(c => (
                      <button
                        key={c.id}
                        onClick={() => toggleConflict(c.id)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${formData.conflictingCourseIds?.includes(c.id) ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'}`}
                      >
                        {c.courseNumber || c.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 py-2 border-y border-slate-100 dark:border-slate-700">
                  <input type="checkbox" id={`lock-${course.id}`} checked={formData.isLocked || false} onChange={e => setFormData({ ...formData, isLocked: e.target.checked })} />
                  <label htmlFor={`lock-${course.id}`} className="text-sm font-bold text-slate-700 dark:text-slate-300">Freeze this class</label>
                </div>

                {formData.isLocked && (
                  <div className="bg-amber-50 dark:bg-amber-900/10 p-4 rounded-lg space-y-3 border border-amber-100 dark:border-amber-900/30">
                    <div className="flex gap-1">
                      {DAYS.map(d => <button key={d} onClick={() => toggleDay(d)} className={`px-2 py-1 rounded text-[10px] font-bold ${formData.lockedDays?.includes(d) ? 'bg-amber-600 text-white' : 'bg-white dark:bg-slate-800'}`}>{d.substring(0,3)}</button>)}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <input type="time" className="border p-1 rounded text-sm dark:bg-slate-900" value={formData.lockedStartTime || ''} onChange={e => setFormData({ ...formData, lockedStartTime: e.target.value })} />
                      <input type="time" className="border p-1 rounded text-sm dark:bg-slate-900" value={formData.lockedEndTime || ''} onChange={e => setFormData({ ...formData, lockedEndTime: e.target.value })} />
                    </div>
                    <select className="w-full border p-1 rounded text-sm dark:bg-slate-900" value={formData.lockedRoomId || ''} onChange={e => setFormData({ ...formData, lockedRoomId: e.target.value })}>
                      <option value="">Select Room</option>
                      {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Additional Narrative Constraints</label>
                  <textarea className="w-full border p-2 rounded text-sm h-20 dark:bg-slate-900 dark:text-white dark:border-slate-600" value={formData.otherConstraints || ''} onChange={e => setFormData({ ...formData, otherConstraints: e.target.value })} />
                </div>

                <div className="flex gap-2">
                  <button onClick={handleSave} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-semibold">Save</button>
                  <button onClick={() => setEditingId(null)} className="bg-slate-200 dark:bg-slate-700 dark:text-slate-300 px-4 py-2 rounded-lg text-sm">Cancel</button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="text-accent-600 font-black text-xs uppercase">{course.courseNumber || 'No Number'}</div>
                    <h3 className="font-bold text-xl dark:text-white">{course.name}</h3>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditingId(course.id); setFormData(course); }} className="text-accent-600"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                    <button onClick={() => handleDelete(course.id)} className="text-rose-600"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                  </div>
                </div>
                <div className="text-sm dark:text-slate-400 mb-2">
                  Prof(s): {course.professorIds.map(id => professors.find(p => p.id === id)?.name).join(', ') || 'Unassigned'}
                </div>
                {course.conflictingCourseIds.length > 0 && (
                  <div className="mb-2">
                    <span className="text-[10px] font-bold text-rose-500 uppercase">Conflicts: </span>
                    <span className="text-[10px] text-slate-500">{course.conflictingCourseIds.map(id => courses.find(c => c.id === id)?.courseNumber || '???').join(', ')}</span>
                  </div>
                )}
                <div className={`text-xs font-bold p-2 rounded ${course.isLocked ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 dark:bg-slate-700 dark:text-slate-300'}`}>
                   {course.isLocked ? `FROZEN: ${course.lockedDays?.join('/')} @ ${course.lockedStartTime}` : course.durationType === DurationType.OTHER ? `Other: ${course.customDuration}` : course.durationType}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CourseManager;
