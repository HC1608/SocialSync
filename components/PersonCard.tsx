import React from 'react';
import { MapPin, Briefcase, Clock, Tag } from 'lucide-react';
import { Person } from '../types';

interface PersonCardProps {
  person: Person;
  onClick: () => void;
}

export const PersonCard: React.FC<PersonCardProps> = ({ person, onClick }) => {
  const lastMetDate = new Date(person.lastMet || Date.now()).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });

  return (
    <div 
      onClick={onClick}
      className="group bg-white rounded-xl border border-slate-200 p-5 hover:shadow-xl transition-all duration-300 cursor-pointer hover:-translate-y-1 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-1 h-full bg-brand-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="flex items-start gap-4">
        <img 
          src={`https://picsum.photos/seed/${person.avatarSeed}/200/200`} 
          alt={person.name}
          className="w-16 h-16 rounded-full object-cover border-2 border-slate-100 shadow-sm shrink-0"
        />
        
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-slate-800 truncate">{person.name}</h3>
          
          {(person.role || person.company) && (
            <div className="flex items-center gap-1.5 text-sm text-slate-500 mt-0.5 truncate">
              <Briefcase size={14} className="shrink-0" />
              <span className="truncate">
                {person.role}{person.role && person.company ? ' at ' : ''}{person.company}
              </span>
            </div>
          )}

          {person.location && (
            <div className="flex items-center gap-1.5 text-sm text-slate-400 mt-1 truncate">
              <MapPin size={14} className="shrink-0" />
              <span>{person.location}</span>
            </div>
          )}
        </div>
        
        <div className="flex flex-col items-end gap-1">
            <span className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                {lastMetDate}
            </span>
        </div>
      </div>

      {person.topics.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {person.topics.slice(0, 3).map((topic, i) => (
            <span key={i} className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-brand-50 text-brand-700 rounded-md font-medium">
              <Tag size={10} />
              {topic}
            </span>
          ))}
          {person.topics.length > 3 && (
             <span className="text-xs px-2 py-1 bg-slate-50 text-slate-500 rounded-md font-medium">
             +{person.topics.length - 3} more
           </span>
          )}
        </div>
      )}
    </div>
  );
};