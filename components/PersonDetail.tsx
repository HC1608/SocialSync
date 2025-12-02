
import React, { useState } from 'react';
import { ArrowLeft, MapPin, Briefcase, Mail, CheckSquare, Trash2, Sparkles, MessageCircle, Plus } from 'lucide-react';
import { Person, Moment } from '../types';
import { generateFollowUp } from '../services/geminiService';
import { JournalEntry } from './JournalEntry';
import { MomentForm } from './MomentForm';

interface PersonDetailProps {
  person: Person;
  moments: Moment[];
  onBack: () => void;
  onUpdate: (updatedPerson: Person) => void;
  onDelete: (id: string) => void;
  onAddMoment: (moment: Moment) => void;
  onNavigateToPerson: (id: string) => void; // For JournalEntry linking
}

export const PersonDetail: React.FC<PersonDetailProps> = ({ 
  person, 
  moments, 
  onBack, 
  onUpdate, 
  onDelete, 
  onAddMoment,
  onNavigateToPerson
}) => {
  const [generatedMessage, setGeneratedMessage] = useState<string | null>(null);
  const [isGeneratingMsg, setIsGeneratingMsg] = useState(false);
  const [showAddMoment, setShowAddMoment] = useState(false);

  // Filter moments for this person
  const personMoments = moments
    .filter(m => m.peopleIds.includes(person.id))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleGenerateFollowUp = async () => {
    setIsGeneratingMsg(true);
    const lastMomentContent = personMoments[0]?.content || "Just met.";
    const msg = await generateFollowUp(person.name, person.topics, lastMomentContent);
    setGeneratedMessage(msg);
    setIsGeneratingMsg(false);
  };

  const handleDeleteActionItem = (index: number) => {
      const newItems = [...(person.actionItems || [])];
      newItems.splice(index, 1);
      onUpdate({ ...person, actionItems: newItems });
  };

  return (
    <div className="animate-fadeIn pb-12">
      {/* Header Navigation */}
      <button 
        onClick={onBack}
        className="mb-6 flex items-center text-slate-500 hover:text-brand-600 transition-colors font-medium"
      >
        <ArrowLeft size={18} className="mr-2" />
        Back to Dashboard
      </button>

      {/* Main Profile Header */}
      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4">
             <button 
                onClick={() => { if(window.confirm('Delete this person?')) onDelete(person.id); }}
                className="text-slate-300 hover:text-red-500 transition-colors p-2"
             >
                 <Trash2 size={20} />
             </button>
        </div>
        
        <div className="flex flex-col md:flex-row gap-6 md:items-center">
          <img 
            src={`https://picsum.photos/seed/${person.avatarSeed}/400/400`} 
            alt={person.name}
            className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover border-4 border-white shadow-md"
          />
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-slate-900">{person.name}</h1>
            
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-3 text-slate-600">
              {(person.role || person.company) && (
                <div className="flex items-center gap-1.5">
                  <Briefcase size={16} className="text-brand-500" />
                  <span>{person.role} {person.company ? `at ${person.company}` : ''}</span>
                </div>
              )}
              {person.location && (
                <div className="flex items-center gap-1.5 hidden sm:flex text-slate-300">|</div>
              )}
              {person.location && (
                <div className="flex items-center gap-1.5">
                  <MapPin size={16} className="text-brand-500" />
                  <span>{person.location}</span>
                </div>
              )}
            </div>

            {person.email && (
              <div className="flex items-center gap-1.5 mt-2 text-slate-600">
                <Mail size={16} className="text-brand-500" />
                <a href={`mailto:${person.email}`} className="hover:underline hover:text-brand-600">{person.email}</a>
              </div>
            )}
          </div>
        </div>

        {/* Topics Chips */}
        <div className="mt-6 flex flex-wrap gap-2">
          {person.topics.map((topic, i) => (
            <span key={i} className="px-3 py-1 bg-brand-50 text-brand-700 rounded-full text-sm font-medium border border-brand-100">
              {topic}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        {/* Left Column: Timeline & Moments */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">Moments</h2>
            {!showAddMoment && (
              <button 
                onClick={() => setShowAddMoment(true)}
                className="flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg transition-colors"
              >
                <Plus size={16} />
                Add Moment
              </button>
            )}
          </div>

          {showAddMoment && (
            <div className="mb-6">
              <MomentForm 
                people={[person]} // Passing only this person ensures they are selectable/visible
                preSelectedPeople={[person.id]} 
                onSave={(m) => {
                  onAddMoment(m);
                  setShowAddMoment(false);
                }} 
                onCancel={() => setShowAddMoment(false)} 
              />
            </div>
          )}

          {/* Timeline */}
          <div className="space-y-6">
            {personMoments.map((moment) => (
              <JournalEntry 
                key={moment.id} 
                moment={moment} 
                linkedPeople={[]} // Don't show chips for the person we are already viewing
                onPersonClick={onNavigateToPerson}
              />
            ))}
            {personMoments.length === 0 && !showAddMoment && (
              <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                 <p className="text-slate-400 italic">No moments recorded with {person.name} yet.</p>
                 <button onClick={() => setShowAddMoment(true)} className="text-brand-500 font-medium text-sm mt-2 hover:underline">
                   Record your first meeting
                 </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Action Items & AI Tools */}
        <div className="space-y-6">
          
          {/* Action Items */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <CheckSquare size={18} className="text-brand-500" />
              Action Items
            </h3>
            <ul className="space-y-3">
              {person.actionItems && person.actionItems.length > 0 ? (
                person.actionItems.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 group">
                    <button 
                        onClick={() => handleDeleteActionItem(idx)}
                        className="mt-0.5 w-5 h-5 rounded border border-slate-300 flex items-center justify-center hover:border-brand-500 hover:text-brand-500 text-transparent transition-colors"
                    >
                        <div className="w-2.5 h-2.5 bg-current rounded-sm opacity-0 group-hover:opacity-100" />
                    </button>
                    <span className="text-slate-600 text-sm leading-tight">{item}</span>
                  </li>
                ))
              ) : (
                <li className="text-slate-400 text-sm italic">No pending actions.</li>
              )}
            </ul>
          </div>

          {/* AI Follow-up Generator */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100">
            <h3 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-500" />
              AI Assistant
            </h3>
            <p className="text-xs text-indigo-700/70 mb-4">
              Generate a contextual follow-up message based on your last conversation.
            </p>
            
            {!generatedMessage ? (
              <button 
                onClick={handleGenerateFollowUp}
                disabled={isGeneratingMsg}
                className="w-full py-2 bg-white text-indigo-600 border border-indigo-200 rounded-lg text-sm font-semibold hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2"
              >
                {isGeneratingMsg ? (
                  <>Processing...</>
                ) : (
                  <>
                    <MessageCircle size={16} />
                    Draft Follow-up
                  </>
                )}
              </button>
            ) : (
              <div className="bg-white rounded-lg p-3 border border-indigo-100 shadow-sm animate-fadeIn">
                <textarea 
                  className="w-full text-sm text-slate-700 bg-transparent resize-none focus:outline-none min-h-[100px]"
                  value={generatedMessage}
                  readOnly
                />
                <div className="mt-2 flex gap-2">
                  <button 
                    onClick={() => {navigator.clipboard.writeText(generatedMessage); alert("Copied!");}}
                    className="flex-1 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors"
                  >
                    Copy Text
                  </button>
                  <button 
                    onClick={() => setGeneratedMessage(null)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 rounded transition-colors"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
