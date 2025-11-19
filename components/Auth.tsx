import React, { useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { SPIRITUAL_ARCHETYPES, UserProfile } from '../types';
import { createUser } from '../services/authService';

interface AuthProps {
  onLogin: (user: UserProfile) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [archetype, setArchetype] = useState(SPIRITUAL_ARCHETYPES[0]);
  const [bio, setBio] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && bio) {
      const user = createUser(name, archetype, bio);
      onLogin(user);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-lg animate-fade-in">
      <div className="text-center mb-8">
        <div className="inline-block p-3 bg-slate-800/50 rounded-full mb-4 border border-nebula/30">
          <Sparkles className="w-8 h-8 text-gold" />
        </div>
        <h1 className="text-3xl font-serif text-starlight mb-2">Enter the Sanctuary</h1>
        <p className="text-slate-400 text-sm">Create your identity to connect with the collective.</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full bg-slate-900/50 border border-slate-800 p-8 rounded-xl shadow-xl backdrop-blur-md">
        
        <div className="mb-6">
          <label className="block text-xs uppercase tracking-widest text-mystic mb-2">Your Name</label>
          <input 
            type="text" 
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 focus:border-nebula outline-none transition-colors"
            placeholder="How should we call you?"
          />
        </div>

        <div className="mb-6">
          <label className="block text-xs uppercase tracking-widest text-mystic mb-2">Your Archetype</label>
          <div className="grid grid-cols-2 gap-2">
            {SPIRITUAL_ARCHETYPES.map((arch) => (
              <button
                key={arch}
                type="button"
                onClick={() => setArchetype(arch)}
                className={`text-xs p-2 rounded border transition-all text-left ${
                  archetype === arch 
                    ? 'bg-nebula/20 border-nebula text-white' 
                    : 'border-slate-700 text-slate-500 hover:border-slate-500'
                }`}
              >
                {arch}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <label className="block text-xs uppercase tracking-widest text-mystic mb-2">Your Intent (Bio)</label>
          <textarea 
            required
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 focus:border-nebula outline-none transition-colors resize-none h-24"
            placeholder="What are you seeking on this path?"
          />
        </div>

        <button 
          type="submit"
          className="w-full bg-gold text-void font-bold py-4 rounded-lg hover:bg-white transition-all flex items-center justify-center gap-2 group"
        >
          Begin Journey <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </form>
    </div>
  );
};

export default Auth;