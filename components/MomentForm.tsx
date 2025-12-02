
import React, { useState, useRef } from 'react';
import { Camera, X, Users, Calendar, MapPin, Loader2 } from 'lucide-react';
import { Person, Moment } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface MomentFormProps {
  people: Person[];
  preSelectedPeople?: string[];
  onSave: (moment: Moment) => void;
  onCancel: () => void;
}

export const MomentForm: React.FC<MomentFormProps> = ({ people, preSelectedPeople = [], onSave, onCancel }) => {
  const [content, setContent] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [location, setLocation] = useState('');
  const [selectedPeople, setSelectedPeople] = useState<string[]>(preSelectedPeople);
  const [image, setImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size too large. Please select an image under 5MB.");
        return;
      }
      setIsProcessing(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setIsProcessing(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const togglePerson = (id: string) => {
    if (selectedPeople.includes(id)) {
      setSelectedPeople(selectedPeople.filter(pid => pid !== id));
    } else {
      setSelectedPeople([...selectedPeople, id]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const newMoment: Moment = {
      id: uuidv4(),
      content,
      date,
      location: location.trim() || undefined,
      peopleIds: selectedPeople,
      image: image || undefined,
      tags: []
    };

    onSave(newMoment);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 animate-slideIn">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-slate-800">Record a Moment</h3>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What happened? e.g. 'Had coffee with Sarah, discussed the new roadmap...'"
          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-200 resize-none min-h-[100px]"
          autoFocus
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
            <Calendar size={16} className="text-slate-400" />
            <input 
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent text-sm w-full focus:outline-none text-slate-700"
            />
          </div>
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
            <MapPin size={16} className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Location (optional)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="bg-transparent text-sm w-full focus:outline-none text-slate-700 placeholder-slate-400"
            />
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />
          {image ? (
            <div className="relative rounded-xl overflow-hidden h-40 w-full border border-slate-200 group">
              <img src={image} alt="Preview" className="w-full h-full object-cover" />
              <button 
                type="button"
                onClick={() => setImage(null)}
                className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full hover:bg-black/70 transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-500 hover:border-brand-300 hover:text-brand-500 transition-colors text-sm font-medium"
            >
              {isProcessing ? <Loader2 className="animate-spin" size={16} /> : <Camera size={16} />}
              Add Photo
            </button>
          )}
        </div>

        {/* People Selector */}
        <div>
          <div className="flex items-center gap-2 mb-2 text-sm font-medium text-slate-700">
            <Users size={16} className="text-brand-500" />
            Link People
          </div>
          <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1">
            {people.map(person => (
              <button
                key={person.id}
                type="button"
                onClick={() => togglePerson(person.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-all flex items-center gap-1
                  ${selectedPeople.includes(person.id)
                    ? 'bg-brand-100 text-brand-700 border-brand-200'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-brand-200'
                  }`}
              >
                {person.name}
                {selectedPeople.includes(person.id) && <X size={10} />}
              </button>
            ))}
            {people.length === 0 && <span className="text-xs text-slate-400 italic">No people added yet.</span>}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
           <button 
             type="button" 
             onClick={onCancel}
             className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800"
           >
             Cancel
           </button>
           <button 
             type="submit"
             disabled={!content.trim() || isProcessing}
             className="px-6 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium shadow-md hover:bg-brand-700 disabled:opacity-50 disabled:shadow-none transition-all"
           >
             Save Moment
           </button>
        </div>
      </form>
    </div>
  );
};
