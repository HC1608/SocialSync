import React, { useState } from 'react';
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { extractPersonData } from '../services/geminiService';
import { Person, Note } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface MagicInputProps {
  onPersonCreated: (person: Person) => void;
}

export const MagicInput: React.FC<MagicInputProps> = ({ onPersonCreated }) => {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleMagicSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsProcessing(true);
    try {
      // AI Processing
      const data = await extractPersonData(input);

      // Construct new Person object
      const newPerson: Person = {
        id: uuidv4(),
        name: data.name || "Unknown",
        role: data.role,
        company: data.company,
        location: data.location,
        email: data.email,
        avatarSeed: (data.name || "user") + Date.now(),
        topics: data.topics || [],
        actionItems: data.actionItems || [],
        lastMet: Date.now(),
        notes: [
          {
            id: uuidv4(),
            content: data.summary || input,
            timestamp: Date.now(),
            tags: ['Initial Meeting', ...(data.topics || [])]
          }
        ]
      };

      onPersonCreated(newPerson);
      setInput('');
    } catch (error) {
      console.error("Failed to process magic input", error);
      alert("Something went wrong with the magic entry. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden mb-8 transition-all focus-within:ring-2 focus-within:ring-brand-400">
      <div className="bg-gradient-to-r from-brand-50 to-white px-4 py-2 border-b border-slate-100 flex items-center gap-2 text-brand-600 text-xs font-semibold uppercase tracking-wider">
        <Sparkles size={14} />
        <span>Magic Entry</span>
      </div>
      <form onSubmit={handleMagicSubmit} className="relative">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g., 'Met Sarah from Acme Corp at the cafe. She loves hiking and mentioned a new project in Tokyo. Remind me to send her the trail map.'"
          className="w-full p-4 pr-16 text-slate-700 placeholder-slate-400 focus:outline-none resize-none min-h-[100px] text-base"
          disabled={isProcessing}
        />
        <button
          type="submit"
          disabled={isProcessing || !input.trim()}
          className={`absolute bottom-3 right-3 p-2 rounded-full transition-all duration-200 
            ${isProcessing || !input.trim() 
              ? 'bg-slate-100 text-slate-400' 
              : 'bg-brand-600 text-white hover:bg-brand-700 shadow-md hover:shadow-lg hover:scale-105'
            }`}
        >
          {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <ArrowRight size={20} />}
        </button>
      </form>
    </div>
  );
};