
import React from 'react';
import { GlobalConstraints } from '../types';

interface Props {
  globals: GlobalConstraints;
  onUpdate: (globals: GlobalConstraints) => void;
}

const GlobalSettings: React.FC<Props> = ({ globals, onUpdate }) => {
  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">University Global Constraints</h2>
      
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Earliest Start Time</label>
            <input 
              type="time" 
              className="w-full border p-3 rounded-xl bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none"
              value={globals.startHour}
              onChange={e => onUpdate({ ...globals, startHour: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Latest End Time</label>
            <input 
              type="time" 
              className="w-full border p-3 rounded-xl bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none"
              value={globals.endHour}
              onChange={e => onUpdate({ ...globals, endHour: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Class Start Minute Offset</label>
          <div className="flex items-center gap-4">
            <input 
              type="range" 
              min="0" 
              max="59" 
              className="flex-1 accent-indigo-600"
              value={globals.minuteOffset}
              onChange={e => onUpdate({ ...globals, minuteOffset: parseInt(e.target.value) })}
            />
            <span className="bg-indigo-100 text-indigo-700 font-bold px-4 py-2 rounded-lg w-16 text-center">
              :{globals.minuteOffset.toString().padStart(2, '0')}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2 italic">Example: Classes will aim to start at 08:{globals.minuteOffset.toString().padStart(2, '0')}, 09:{globals.minuteOffset.toString().padStart(2, '0')}, etc.</p>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Additional University Narrative Rules</label>
          <textarea 
            className="w-full border p-4 rounded-xl bg-slate-50 h-32 focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="e.g. 'No classes during Wednesday noon chapel', 'Allow 15 minutes between all back-to-back classes'"
            value={globals.additionalRules}
            onChange={e => onUpdate({ ...globals, additionalRules: e.target.value })}
          />
        </div>

        <div className="bg-indigo-50 p-4 rounded-2xl flex items-start gap-4">
          <div className="bg-indigo-600 text-white p-2 rounded-lg mt-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <div>
            <h4 className="font-bold text-indigo-900">How these work</h4>
            <p className="text-sm text-indigo-700">The AI uses these as hard guardrails when suggesting times for courses that aren't already frozen.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalSettings;
