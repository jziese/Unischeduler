
import React, { useState } from 'react';
import { Room } from '../types';

interface Props {
  rooms: Room[];
  onUpdate: (rooms: Room[]) => void;
}

const RoomManager: React.FC<Props> = ({ rooms, onUpdate }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Room>>({});

  const handleAdd = () => {
    const newRoom: Room = {
      id: crypto.randomUUID(),
      name: 'New Room',
      capacity: 30
    };
    onUpdate([...rooms, newRoom]);
    setEditingId(newRoom.id);
    setFormData(newRoom);
  };

  const handleSave = () => {
    if (editingId) {
      onUpdate(rooms.map(r => r.id === editingId ? { ...r, ...formData } as Room : r));
      setEditingId(null);
    }
  };

  const handleDelete = (id: string) => {
    onUpdate(rooms.filter(r => r.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Classrooms</h2>
        <button 
          onClick={handleAdd}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          Add Room
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {rooms.map(room => (
          <div key={room.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
            {editingId === room.id ? (
              <div className="space-y-2">
                <input 
                  className="w-full border p-1 rounded text-sm"
                  value={formData.name || ''}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Room"
                />
                <input 
                  type="number"
                  className="w-full border p-1 rounded text-sm"
                  value={formData.capacity || 0}
                  onChange={e => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                  placeholder="Cap"
                />
                <button onClick={handleSave} className="w-full bg-emerald-600 text-white py-1 rounded text-xs">OK</button>
              </div>
            ) : (
              <div>
                <div className="flex justify-end gap-1 mb-1">
                  <button onClick={() => { setEditingId(room.id); setFormData(room); }} className="text-indigo-400 hover:text-indigo-600">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                  </button>
                  <button onClick={() => handleDelete(room.id)} className="text-rose-400 hover:text-rose-600">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
                <div className="text-indigo-600 font-bold text-lg">{room.name}</div>
                <div className="text-slate-400 text-xs">Cap: {room.capacity}</div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default RoomManager;
