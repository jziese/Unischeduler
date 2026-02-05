
import React, { useState } from 'react';
import { Professor } from '../types';

interface Props {
  professors: Professor[];
  onUpdate: (profs: Professor[]) => void;
}

const ProfessorManager: React.FC<Props> = ({ professors, onUpdate }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Professor>>({});

  const departments = Array.from(new Set(professors.map(p => p.department))).filter(Boolean);

  const handleAdd = () => {
    const newProf: Professor = {
      id: crypto.randomUUID(),
      name: 'New Professor',
      department: '',
      constraints: ''
    };
    onUpdate([...professors, newProf]);
    setEditingId(newProf.id);
    setFormData(newProf);
  };

  const handleSave = () => {
    if (editingId) {
      onUpdate(professors.map(p => p.id === editingId ? { ...p, ...formData } as Professor : p));
      setEditingId(null);
    }
  };

  const handleDelete = (id: string) => {
    onUpdate(professors.filter(p => p.id !== id));
  };

  return (
    <div className="space-y-6">
      <datalist id="dept-list">
        {departments.map(d => <option key={d} value={d} />)}
      </datalist>

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Professors</h2>
        <button 
          onClick={handleAdd}
          className="bg-accent-600 hover:bg-accent-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          Add Professor
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {professors.map(prof => (
          <div key={prof.id} className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow relative">
            {editingId === prof.id ? (
              <div className="space-y-3">
                <input 
                  className="w-full border p-2 rounded dark:bg-slate-900 dark:text-white dark:border-slate-600"
                  value={formData.name || ''}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Professor Name"
                />
                <input 
                  className="w-full border p-2 rounded text-sm dark:bg-slate-900 dark:text-white dark:border-slate-600"
                  value={formData.department || ''}
                  list="dept-list"
                  onChange={e => setFormData({ ...formData, department: e.target.value })}
                  placeholder="Department"
                />
                <textarea 
                  className="w-full border p-2 rounded text-sm h-32 dark:bg-slate-900 dark:text-white dark:border-slate-600"
                  value={formData.constraints || ''}
                  onChange={e => setFormData({ ...formData, constraints: e.target.value })}
                  placeholder="Narrative preferences (e.g., 'Prefer mornings', 'No Friday classes')"
                />
                <div className="flex gap-2">
                  <button onClick={handleSave} className="bg-emerald-600 text-white px-3 py-1 rounded text-sm">Save</button>
                  <button onClick={() => setEditingId(null)} className="bg-slate-200 dark:bg-slate-700 dark:text-slate-300 px-3 py-1 rounded text-sm">Cancel</button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex justify-between">
                  <h3 className="font-bold text-lg dark:text-white">{prof.name}</h3>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditingId(prof.id); setFormData(prof); }} className="text-accent-600 hover:text-accent-800">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => handleDelete(prof.id)} className="text-rose-600 hover:text-rose-800">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
                <p className="text-accent-600 text-xs font-semibold mb-2">{prof.department}</p>
                <p className="text-slate-600 dark:text-slate-400 text-sm italic">{prof.constraints || 'No constraints listed'}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProfessorManager;
