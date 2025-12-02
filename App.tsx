
import React, { useState, useEffect } from 'react';
import { MagicInput } from './components/MagicInput';
import { PersonCard } from './components/PersonCard';
import { PersonDetail } from './components/PersonDetail';
import { JournalEntry } from './components/JournalEntry';
import { MomentForm } from './components/MomentForm';
import { Person, ViewState, Moment } from './types';
import { Users, Search, Book, PenLine } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY_PEOPLE = 'socialsync_data';
const STORAGE_KEY_MOMENTS = 'socialsync_moments';

const App: React.FC = () => {
  const [people, setPeople] = useState<Person[]>([]);
  const [moments, setMoments] = useState<Moment[]>([]);
  const [viewState, setViewState] = useState<ViewState>('LIST');
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'NETWORK' | 'JOURNAL'>('NETWORK');
  const [showGlobalAddMoment, setShowGlobalAddMoment] = useState(false);

  // Load data from local storage & Migrate old notes
  useEffect(() => {
    const storedPeopleStr = localStorage.getItem(STORAGE_KEY_PEOPLE);
    const storedMomentsStr = localStorage.getItem(STORAGE_KEY_MOMENTS);

    let loadedPeople: Person[] = [];
    let loadedMoments: Moment[] = [];

    if (storedPeopleStr) {
      try {
        loadedPeople = JSON.parse(storedPeopleStr);
      } catch (e) { console.error("Failed to parse people", e); }
    }

    if (storedMomentsStr) {
      try {
        loadedMoments = JSON.parse(storedMomentsStr);
      } catch (e) { console.error("Failed to parse moments", e); }
    }

    // Migration: Convert embedded notes to global moments
    let migrationOccurred = false;
    loadedPeople.forEach(person => {
      if (person.notes && person.notes.length > 0) {
        person.notes.forEach(note => {
          // Check if this note is already a moment (simple check by ID usually, but IDs might collide if UUID reused, assume distinct for now)
          // Since we are migrating, we create new moments.
          const existingMoment = loadedMoments.find(m => m.id === note.id);
          if (!existingMoment) {
             const newMoment: Moment = {
               id: note.id || uuidv4(),
               content: note.content,
               date: new Date(note.timestamp).toISOString(),
               peopleIds: [person.id],
               tags: note.tags,
             };
             loadedMoments.push(newMoment);
             migrationOccurred = true;
          }
        });
        // Clear notes to prevent re-migration
        person.notes = [];
      }
    });

    if (migrationOccurred) {
      localStorage.setItem(STORAGE_KEY_PEOPLE, JSON.stringify(loadedPeople));
      localStorage.setItem(STORAGE_KEY_MOMENTS, JSON.stringify(loadedMoments));
    }

    setPeople(loadedPeople);
    setMoments(loadedMoments);
  }, []);

  // Save data to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PEOPLE, JSON.stringify(people));
  }, [people]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MOMENTS, JSON.stringify(moments));
  }, [moments]);

  const handlePersonCreated = (person: Person) => {
    // Check if there's an initial note in the person, extract it to a moment
    if (person.notes && person.notes.length > 0) {
       const initialNote = person.notes[0];
       const initialMoment: Moment = {
         id: initialNote.id,
         content: initialNote.content,
         date: new Date(initialNote.timestamp).toISOString(),
         peopleIds: [person.id],
         tags: initialNote.tags
       };
       setMoments([initialMoment, ...moments]);
       person.notes = []; // Clear internal notes
    }
    setPeople([person, ...people]);
  };

  const handleUpdatePerson = (updatedPerson: Person) => {
    setPeople(people.map(p => p.id === updatedPerson.id ? updatedPerson : p));
  };
  
  const handleDeletePerson = (id: string) => {
      setPeople(people.filter(p => p.id !== id));
      // Optionally remove personId from moments, but keeping history is usually better
      setViewState('LIST');
      setSelectedPersonId(null);
  };

  const handleCreateMoment = (newMoment: Moment) => {
    setMoments([newMoment, ...moments]);
    
    // Update lastMet for all involved people
    const timestamp = new Date(newMoment.date).getTime();
    const updatedPeople = people.map(p => {
      if (newMoment.peopleIds.includes(p.id)) {
         return {
           ...p,
           lastMet: (!p.lastMet || timestamp > p.lastMet) ? timestamp : p.lastMet
         };
      }
      return p;
    });
    setPeople(updatedPeople);
  };

  // Views
  const renderDetail = () => {
      const person = people.find(p => p.id === selectedPersonId);
      if (!person) return null;
      return (
        <PersonDetail 
          person={person} 
          moments={moments}
          onBack={() => {
            setViewState('LIST');
            setSelectedPersonId(null);
          }} 
          onUpdate={handleUpdatePerson}
          onDelete={handleDeletePerson}
          onAddMoment={handleCreateMoment}
          onNavigateToPerson={(id) => {
             setSelectedPersonId(id);
             // Already in Detail view, just updating state
          }}
        />
      );
  };

  const renderNetwork = () => {
    const filteredPeople = people.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.topics.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
      <div className="space-y-8 animate-fadeIn">
        <div className="max-w-2xl mx-auto">
          <MagicInput onPersonCreated={handlePersonCreated} />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
             <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
               <Users size={20} className="text-brand-500" />
               Your Network 
               <span className="text-sm font-normal text-slate-400 ml-2">({people.length})</span>
             </h2>
             
             <div className="relative">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
               <input 
                 type="text" 
                 placeholder="Search people..." 
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 className="pl-9 pr-4 py-1.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-100 w-48 transition-all focus:w-64"
               />
             </div>
          </div>

          {filteredPeople.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPeople.map(person => (
                <PersonCard 
                  key={person.id} 
                  person={person} 
                  onClick={() => {
                    setSelectedPersonId(person.id);
                    setViewState('DETAIL');
                  }} 
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
               <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                  <Users size={32} />
               </div>
               <p className="text-slate-500">No people found.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderJournal = () => {
    const sortedMoments = [...moments].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    return (
      <div className="space-y-6 animate-fadeIn max-w-3xl mx-auto">
         <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
               <Book size={20} className="text-brand-500" />
               Journal
            </h2>
            <button 
               onClick={() => setShowGlobalAddMoment(true)}
               className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors flex items-center gap-2 shadow-sm hover:shadow-md"
            >
              <PenLine size={16} />
              Write Entry
            </button>
         </div>

         {showGlobalAddMoment && (
            <div className="mb-8">
              <MomentForm 
                people={people} 
                onSave={(m) => {
                  handleCreateMoment(m);
                  setShowGlobalAddMoment(false);
                }} 
                onCancel={() => setShowGlobalAddMoment(false)} 
              />
            </div>
         )}

         <div className="space-y-6">
           {sortedMoments.map(moment => (
             <JournalEntry 
               key={moment.id} 
               moment={moment} 
               linkedPeople={people.filter(p => moment.peopleIds.includes(p.id))}
               onPersonClick={(id) => {
                 setSelectedPersonId(id);
                 setViewState('DETAIL');
               }}
             />
           ))}
           {moments.length === 0 && !showGlobalAddMoment && (
             <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                   <Book size={32} />
                </div>
                <p className="text-slate-500">Your journal is empty.</p>
                <button onClick={() => setShowGlobalAddMoment(true)} className="text-brand-500 font-medium text-sm mt-2 hover:underline">
                  Write your first entry
                </button>
             </div>
           )}
         </div>
      </div>
    );
  };

  if (viewState === 'DETAIL') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-brand-100">
        <div className="max-w-6xl mx-auto px-4 py-8">
          {renderDetail()}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-brand-100 pb-20">
      
      {/* Header / Nav */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 mb-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">S</div>
              SocialSync
            </h1>
            
            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
              <button 
                onClick={() => setActiveTab('NETWORK')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'NETWORK' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Network
              </button>
              <button 
                onClick={() => setActiveTab('JOURNAL')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'JOURNAL' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Journal
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        {activeTab === 'NETWORK' ? renderNetwork() : renderJournal()}
      </div>
    </div>
  );
};

export default App;
