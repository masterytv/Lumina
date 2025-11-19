import React, { useState, useCallback, useEffect } from 'react';
import { ViewState, DailyCard, CollectiveThought, UserProfile } from './types';
import { generateDailyCard, generateInsight, generateCollectiveResonance } from './services/geminiService';
import { getCurrentUser, addConnection } from './services/authService';
import Navbar from './components/Navbar';
import UnityWeb from './components/UnityWeb';
import Auth from './components/Auth';
import Profile from './components/Profile';
import { ArrowRight, RefreshCcw, Send, Wind, Eye } from 'lucide-react';

function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [view, setView] = useState<ViewState>(ViewState.AUTH);
  const [card, setCard] = useState<DailyCard | null>(null);
  const [reflection, setReflection] = useState('');
  const [insight, setInsight] = useState('');
  const [collectiveData, setCollectiveData] = useState<CollectiveThought[]>([]);
  const [loading, setLoading] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Init Auth
  useEffect(() => {
    const existingUser = getCurrentUser();
    if (existingUser) {
      setUser(existingUser);
      setView(ViewState.HOME);
    } else {
      setView(ViewState.AUTH);
    }
  }, []);

  const handleLogin = (newUser: UserProfile) => {
    setUser(newUser);
    setView(ViewState.HOME);
  };

  const handleConnect = (spiritId: string) => {
    const updatedUser = addConnection(spiritId);
    if (updatedUser) setUser(updatedUser);
  };

  // Reset Flow
  const reset = useCallback(() => {
    setView(ViewState.HOME);
    setCard(null);
    setReflection('');
    setInsight('');
    setCollectiveData([]);
  }, []);

  // Step 1: Start -> Breathe
  const startJourney = () => setView(ViewState.BREATHE);

  // Step 2: Breathe -> Draw
  const finishBreathing = useCallback(async () => {
    setLoading(true);
    const newCard = await generateDailyCard();
    setCard(newCard);
    setLoading(false);
    setView(ViewState.DRAW);
  }, []);

  // Step 3: Draw -> Reflect
  const goToReflection = () => setView(ViewState.REFLECT);

  // Step 4: Reflect -> Unity
  const submitReflection = useCallback(async () => {
    if (!card || !reflection.trim()) return;
    setLoading(true);
    
    // Parallelize for better UX speed
    const [aiInsight, resonance] = await Promise.all([
      generateInsight(card, reflection),
      generateCollectiveResonance(card, reflection)
    ]);

    setInsight(aiInsight);
    setCollectiveData(resonance);
    setLoading(false);
    setView(ViewState.UNITY);
  }, [card, reflection]);

  return (
    <div className="min-h-screen bg-void text-starlight flex flex-col">
      <Navbar 
        reset={reset} 
        currentView={view} 
        user={user} 
        onOpenProfile={() => setIsProfileOpen(true)} 
      />
      
      {user && (
        <Profile 
          user={user} 
          isOpen={isProfileOpen} 
          onClose={() => setIsProfileOpen(false)} 
        />
      )}

      <main className="flex-grow flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
        
        {/* Background Ambient Light */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-nebula/20 blur-[120px] rounded-full pointer-events-none"></div>

        {/* LOADING STATE */}
        {loading && (
          <div className="z-20 flex flex-col items-center justify-center animate-pulse">
            <SparkleLoader />
            <p className="mt-4 text-nebula font-light text-lg tracking-widest">Consulting the Ether...</p>
          </div>
        )}

        {/* VIEW: AUTH */}
        {!loading && view === ViewState.AUTH && (
          <div className="z-10 w-full flex justify-center">
            <Auth onLogin={handleLogin} />
          </div>
        )}

        {/* VIEW: HOME */}
        {!loading && view === ViewState.HOME && user && (
          <div className="text-center max-w-2xl animate-fade-in z-10">
            <h1 className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-starlight via-mystic to-nebula mb-6">
              Welcome, {user.name}
            </h1>
            <p className="text-lg md:text-xl text-slate-300 mb-12 leading-relaxed">
              The sanctuary awaits. <br/>
              Pause, reflect, and see how your inner world weaves into the collective tapestry.
            </p>
            <button 
              onClick={startJourney}
              className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-medium text-void bg-gold rounded-full overflow-hidden transition-all hover:bg-white hover:shadow-[0_0_30px_rgba(251,191,36,0.5)]"
            >
              <span className="relative z-10 flex items-center gap-2">
                Begin Journey <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
          </div>
        )}

        {/* VIEW: BREATHE */}
        {!loading && view === ViewState.BREATHE && (
          <div className="text-center z-10 animate-fade-in">
            <Wind className="w-16 h-16 text-mystic mx-auto mb-8 animate-float" />
            <h2 className="text-3xl font-light mb-4">Take a deep breath</h2>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">
              Inhale clarity. Exhale distraction.<br/>
              Center yourself before drawing your insight.
            </p>
            
            <div className="relative w-32 h-32 mx-auto mb-12 flex items-center justify-center">
               <div className="absolute inset-0 border-4 border-mystic/30 rounded-full animate-ping"></div>
               <div className="w-full h-full border-4 border-mystic rounded-full animate-pulse-slow"></div>
            </div>

            <button 
              onClick={finishBreathing}
              className="text-starlight border border-starlight/30 px-6 py-2 rounded-full hover:bg-starlight/10 transition-colors"
            >
              I am Ready
            </button>
          </div>
        )}

        {/* VIEW: DRAW (CARD REVEAL) */}
        {!loading && view === ViewState.DRAW && card && (
          <div className="w-full max-w-md animate-fade-in z-10 perspective-1000">
            <div className="group relative w-full aspect-[3/4] transition-all duration-700 transform-style-3d">
               {/* The Card Content */}
               <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-8 flex flex-col items-center justify-between text-center">
                  <div className="text-xs uppercase tracking-[0.3em] text-gold mt-4">{card.theme}</div>
                  
                  <div className="my-auto">
                    <div className="text-5xl mb-6 opacity-80">✨</div>
                    <h3 className="text-2xl md:text-3xl font-serif leading-tight text-slate-100 mb-4">
                      {card.prompt}
                    </h3>
                    <div className="w-12 h-1 bg-gradient-to-r from-transparent via-nebula to-transparent mx-auto my-6"></div>
                    <p className="text-sm text-slate-400 italic">"{card.symbol}"</p>
                  </div>

                  <div className="mb-4 w-full">
                    <button 
                      onClick={goToReflection}
                      className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-mystic rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-2 group"
                    >
                      Reflect on this <Eye className="w-4 h-4 group-hover:text-white" />
                    </button>
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* VIEW: REFLECT */}
        {!loading && view === ViewState.REFLECT && card && (
          <div className="w-full max-w-2xl animate-fade-in z-10">
             <div className="mb-8 text-center">
               <p className="text-gold text-sm tracking-widest uppercase mb-2">{card.theme}</p>
               <h3 className="text-2xl font-serif">{card.question}</h3>
             </div>

             <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-1">
                <textarea
                  className="w-full h-48 bg-transparent p-6 text-lg text-slate-200 placeholder-slate-600 focus:outline-none resize-none font-light"
                  placeholder="Type your reflection here... Let your thoughts flow without judgment."
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                />
             </div>

             <div className="mt-6 flex justify-end">
               <button
                 onClick={submitReflection}
                 disabled={reflection.length < 10}
                 className={`
                   flex items-center gap-2 px-8 py-3 rounded-full text-void font-bold transition-all
                   ${reflection.length < 10 ? 'bg-slate-600 cursor-not-allowed' : 'bg-mystic hover:bg-white hover:shadow-lg cursor-pointer'}
                 `}
               >
                 Connect to Unity <Send className="w-4 h-4" />
               </button>
             </div>
          </div>
        )}

        {/* VIEW: UNITY (RESULT) */}
        {!loading && view === ViewState.UNITY && card && (
          <div className="w-full max-w-4xl animate-fade-in z-10 flex flex-col md:flex-row gap-8 h-full overflow-y-auto md:overflow-visible">
            
            {/* Left: Insights */}
            <div className="w-full md:w-1/3 space-y-6">
              <div className="bg-gradient-to-b from-slate-800 to-slate-900 border border-slate-700 p-6 rounded-xl shadow-lg">
                <h4 className="text-gold text-xs uppercase tracking-widest mb-3">A Message for You</h4>
                <p className="text-lg font-serif italic leading-relaxed text-slate-200">
                  "{insight}"
                </p>
              </div>

              <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
                <h4 className="text-mystic text-xs uppercase tracking-widest mb-3">Your Reflection</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {reflection}
                </p>
              </div>

              <button 
                onClick={reset}
                className="w-full py-3 flex items-center justify-center gap-2 text-slate-400 hover:text-white transition-colors border border-dashed border-slate-700 hover:border-slate-500 rounded-lg"
              >
                <RefreshCcw className="w-4 h-4" /> Start New Journey
              </button>
            </div>

            {/* Right: Visualization */}
            <div className="w-full md:w-2/3">
               <div className="mb-4">
                 <h3 className="text-2xl font-light">The Web of Unity</h3>
                 <p className="text-slate-400 text-sm">
                   Click on the nodes to connect with other souls.
                 </p>
               </div>
               <UnityWeb 
                  userReflection={reflection} 
                  relatedThoughts={collectiveData}
                  connectedIds={user?.connections || []}
                  onConnect={handleConnect}
                />
            </div>

          </div>
        )}

      </main>
    </div>
  );
}

const SparkleLoader = () => (
  <svg className="w-12 h-12 text-gold animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

export default App;