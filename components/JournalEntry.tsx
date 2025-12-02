
import React from 'react';
import { Calendar, MapPin, Users, Tag } from 'lucide-react';
import { Moment, Person } from '../types';

interface JournalEntryProps {
  moment: Moment;
  linkedPeople: Person[];
  onPersonClick: (personId: string) => void;
}

export const JournalEntry: React.FC<JournalEntryProps> = ({ moment, linkedPeople, onPersonClick }) => {
  const date = new Date(moment.date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {moment.image && (
        <div className="w-full h-48 sm:h-64 overflow-hidden bg-slate-100">
          <img 
            src={moment.image} 
            alt="Moment" 
            className="w-full h-full object-cover transition-transform hover:scale-105 duration-500"
          />
        </div>
      )}
      
      <div className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-sm text-slate-500 font-medium">
            <Calendar size={14} className="text-brand-500" />
            {date}
          </div>
          {moment.location && (
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <MapPin size={12} />
              {moment.location}
            </div>
          )}
        </div>

        <p className="text-slate-800 leading-relaxed whitespace-pre-wrap">{moment.content}</p>

        {(linkedPeople.length > 0 || (moment.tags && moment.tags.length > 0)) && (
          <div className="mt-4 pt-4 border-t border-slate-50 flex flex-wrap gap-3 items-center">
            {linkedPeople.length > 0 && (
              <div className="flex flex-wrap gap-2 items-center">
                <Users size={14} className="text-slate-400" />
                {linkedPeople.map(p => (
                  <button
                    key={p.id}
                    onClick={(e) => { e.stopPropagation(); onPersonClick(p.id); }}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-slate-50 hover:bg-brand-50 text-xs font-medium text-slate-700 hover:text-brand-600 transition-colors border border-slate-100 hover:border-brand-100"
                  >
                    <img 
                      src={`https://picsum.photos/seed/${p.avatarSeed}/50/50`} 
                      alt={p.name}
                      className="w-4 h-4 rounded-full"
                    />
                    {p.name}
                  </button>
                ))}
              </div>
            )}

            {moment.tags && moment.tags.length > 0 && (
               <div className="flex flex-wrap gap-2 ml-auto">
                 {moment.tags.map(tag => (
                   <span key={tag} className="flex items-center gap-1 text-xs text-brand-500 bg-brand-50 px-2 py-0.5 rounded">
                     <Tag size={10} />
                     {tag}
                   </span>
                 ))}
               </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
