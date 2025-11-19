import React from 'react';
import { UserProfile } from '../types';
import { X, User, Calendar, Star } from 'lucide-react';

interface ProfileProps {
  user: UserProfile;
  isOpen: boolean;
  onClose: () => void;
}

const Profile: React.FC<ProfileProps> = ({ user, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end backdrop-blur-sm bg-black/40 animate-fade-in">
      <div 
        className="w-full max-w-md h-full bg-slate-900 border-l border-slate-700 shadow-2xl transform transition-transform duration-300 overflow-y-auto"
      >
        <div className="p-6 relative">
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex flex-col items-center mb-8 mt-4">
               <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-nebula to-mystic flex items-center justify-center mb-4 shadow-lg shadow-nebula/20">
                  <span className="text-3xl font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
               </div>
               <h2 className="text-2xl font-serif text-starlight">{user.name}</h2>
               <span className="text-gold text-xs uppercase tracking-widest mt-1 px-3 py-1 border border-gold/30 rounded-full bg-gold/10">
                  {user.archetype}
               </span>
            </div>

            <div className="space-y-8">
              <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700">
                <h3 className="text-xs uppercase text-slate-500 mb-2 flex items-center gap-2">
                  <User className="w-3 h-3" /> About
                </h3>
                <p className="text-slate-300 italic leading-relaxed">"{user.bio}"</p>
                <div className="mt-4 pt-4 border-t border-slate-700 flex items-center gap-2 text-xs text-slate-500">
                   <Calendar className="w-3 h-3" /> Joined {new Date(user.joinedDate).toLocaleDateString()}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-starlight mb-4 flex items-center gap-2">
                  <Star className="w-5 h-5 text-gold" /> Soul Connections ({user.connections.length})
                </h3>
                
                {user.connections.length === 0 ? (
                  <div className="text-center p-8 border border-dashed border-slate-700 rounded-xl text-slate-500 text-sm">
                    No connections yet.<br/>Explore the Unity Web to find resonant souls.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Note: In a real app we would fetch the full profile of these IDs. 
                        Since this is a simulated backend, we are just listing IDs as a placeholder 
                        or we would need to persist the 'connected' spirit details to local storage as well.
                        For this demo, we will display a generic 'Spirit' placeholder if detail is missing.
                    */}
                    {user.connections.map((id, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 bg-slate-800 rounded-lg border border-slate-700 hover:border-nebula transition-colors">
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs">
                           👻
                        </div>
                        <div>
                           <div className="text-sm font-medium text-slate-200">Connected Spirit</div>
                           <div className="text-xs text-slate-500">ID: {id.slice(0, 8)}...</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;