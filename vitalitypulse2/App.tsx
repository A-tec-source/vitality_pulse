
import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Bell, 
  Activity, 
  Droplets, 
  Footprints, 
  Send, 
  User, 
  Pill, 
  ChevronRight, 
  Camera, 
  Edit2, 
  Check, 
  X,
  Info,
  ShieldCheck,
  Zap,
  Heart,
  Sparkles,
  Target,
  Code,
  Github,
  Award,
  Settings2,
  Mail,
  Lock,
  ArrowRight,
  UserPlus,
  Clock,
  Plus,
  Cloud,
  Fingerprint
} from 'lucide-react';
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";

// Animation Utility Classes
const fadeIn = "animate-in fade-in duration-700 ease-out";
const slideUp = "animate-in fade-in slide-in-from-bottom-8 duration-700 cubic-bezier(0.16, 1, 0.3, 1)";
const scaleIn = "animate-in fade-in zoom-in-95 duration-500 ease-out";

// --- Custom Logo Component ---
const VitalityLogo = ({ size = 48, className = "" }: { size?: number, className?: string }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 100 100" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg" 
    className={className}
  >
    <defs>
      <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#2563eb" />
        <stop offset="100%" stopColor="#4f46e5" />
      </linearGradient>
      <filter id="logoShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
        <feOffset dx="0" dy="4" result="offsetblur" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.3" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <rect x="15" y="15" width="70" height="70" rx="22" fill="url(#logoGradient)" filter="url(#logoShadow)" />
    <path 
      d="M30 50H40L45 35L55 65L60 50H70" 
      stroke="white" 
      strokeWidth="6" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className="animate-pulse"
      style={{ filter: 'drop-shadow(0px 0px 4px rgba(255,255,255,0.5))' }}
    />
    <circle cx="50" cy="50" r="38" stroke="white" strokeWidth="2" strokeOpacity="0.2" />
  </svg>
);

interface CircularProgressProps {
  value: number;
  max: number;
  color: string;
  icon: React.ElementType;
  label: string;
  unit: string;
}

const CircularProgress: React.FC<CircularProgressProps> = ({ value, max, color, icon: Icon, label, unit }) => {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circumference);

  useEffect(() => {
    const percentage = Math.min((value / max) * 100, 100);
    const progress = circumference - (percentage / 100) * circumference;
    setOffset(progress);
  }, [value, max, circumference]);

  return (
    <div className={`bg-white p-4 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col items-center justify-center space-y-3 transition-all duration-500 hover:shadow-md hover:-translate-y-1 ${scaleIn}`}>
      <div className="relative w-24 h-24 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90 origin-center" viewBox="0 0 96 96">
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="currentColor"
            strokeWidth="7"
            fill="transparent"
            className="text-slate-50"
          />
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="currentColor"
            strokeWidth="7"
            fill="transparent"
            strokeDasharray={circumference}
            style={{ 
              strokeDashoffset: offset, 
              transition: 'stroke-dashoffset 1.5s cubic-bezier(0.34, 1.56, 0.64, 1)' 
            }}
            strokeLinecap="round"
            className={`${color}`}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <Icon size={20} className={`${color.replace('stroke-', 'text-')} transition-transform duration-500 hover:scale-110`} />
        </div>
      </div>
      <div className="text-center">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
        <p className="text-xl font-black text-slate-800">
          {value.toLocaleString()}<span className="text-xs font-medium text-slate-400 ml-0.5">{unit}</span>
        </p>
      </div>
    </div>
  );
};

// --- Function Declarations for Gemini Tooling ---
const updateHealthMetricsDeclaration: FunctionDeclaration = {
  name: 'updateHealthMetrics',
  parameters: {
    type: Type.OBJECT,
    description: 'Update the user hydration (water cups) or activity (steps) based on their conversation.',
    properties: {
      waterIncrease: {
        type: Type.NUMBER,
        description: 'Number of water cups to add to the daily total. Use negative values to decrease.',
      },
      stepsIncrease: {
        type: Type.NUMBER,
        description: 'Number of steps to add to the daily total. Use negative values to decrease.',
      }
    },
  },
};

const App = () => {
  // Navigation & View State
  const [view, setView] = useState('landing'); // landing, login, signup, loading, app
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Auth & Syncing States (Mocked for local demo as per constraints)
  const [isSyncing, setIsSyncing] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [loadingText, setLoadingText] = useState('Verifying access...');

  // Profile & Goals State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingGoals, setIsEditingGoals] = useState(false);
  const [isAddingMed, setIsAddingMed] = useState(false);
  
  // Default Data
  const defaultUser = { 
    name: 'Ali',
    email: 'ali@vitality.pulse',
    age: '28',
    bloodType: 'O+',
    height: '178 cm',
    weight: '74 kg'
  };
  const defaultStats = {
    water: 5,
    waterGoal: 8,
    steps: 6432,
    stepsGoal: 10000
  };
  const defaultMeds = [
    { name: 'Multivitamin', time: '08:00 AM', taken: true },
    { name: 'Magnesium', time: '09:00 PM', taken: false },
  ];

  const [user, setUser] = useState(defaultUser);
  const [stats, setStats] = useState(defaultStats);
  const [meds, setMeds] = useState(defaultMeds);

  // Temporary Edit Forms
  const [editForm, setEditForm] = useState({ ...user });
  const [goalForm, setGoalForm] = useState({ ...stats });
  const [newMedForm, setNewMedForm] = useState({ name: '', time: '08:00' });
  
  // Chat State
  const [messages, setMessages] = useState([
    { role: 'ai', content: "Hello! I'm your Vitality Assistant. I have access to your health metrics—how can I help you optimize your wellness today?" }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(() => { scrollToBottom(); }, [messages, isTyping]);

  // --- Handlers ---

  const saveProfile = () => {
    setUser(editForm);
    setIsEditingProfile(false);
  };

  const saveGoals = () => {
    setStats(goalForm);
    setIsEditingGoals(false);
  };

  const handleAddMed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedForm.name || !newMedForm.time) return;
    
    const [hours, minutes] = newMedForm.time.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    const formattedTime = `${h12.toString().padStart(2, '0')}:${minutes} ${ampm}`;

    const newMedsList = [...meds, { name: newMedForm.name, time: formattedTime, taken: false }];
    setMeds(newMedsList);
    
    setNewMedForm({ name: '', time: '08:00' });
    setIsAddingMed(false);
  };

  const toggleMed = (index: number) => {
    const newMeds = [...meds];
    newMeds[index].taken = !newMeds[index].taken;
    setMeds(newMeds);
  };

  // --- AI Handler (Gemini SDK with Function Calling) ---
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    const userMsgText = inputValue;
    const userMessage = { role: 'user', content: userMsgText };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    const systemPrompt = `You are VitalityPulse AI, a premium health assistant. 
    The current user is ${user.name}, aged ${user.age}, weighing ${user.weight}. 
    Current metrics: ${stats.water}/${stats.waterGoal} cups of water, ${stats.steps}/${stats.stepsGoal} steps. 
    Active medications: ${meds.filter(m => !m.taken).map(m => m.name).join(', ') || 'None pending'}.
    Provide concise, professional health coaching. Use emojis sparingly.
    IMPORTANT: You have a tool to update metrics. If the user says they drank water or took steps, CALL updateHealthMetrics.
    If they say "I drink a glass of water", add 1 cup. If they say "I run 200 steps", add 200 steps.
    Max 2 sentences for conversational responses.`;

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts: [{ text: userMsgText }] },
        config: {
          systemInstruction: systemPrompt,
          tools: [{ functionDeclarations: [updateHealthMetricsDeclaration] }]
        }
      });

      // Handle Function Calls
      if (response.functionCalls && response.functionCalls.length > 0) {
        let updateSuccess = false;
        let toolResults = [];

        for (const fc of response.functionCalls) {
          if (fc.name === 'updateHealthMetrics') {
            const args = fc.args as { waterIncrease?: number; stepsIncrease?: number };
            setStats(prev => ({
              ...prev,
              water: prev.water + (args.waterIncrease || 0),
              steps: prev.steps + (args.stepsIncrease || 0)
            }));
            updateSuccess = true;
            toolResults.push({ result: "Success: Metrics updated in dashboard." });
          }
        }

        // If we update metrics, we might want a conversational follow-up
        // Since this is a single turn generateContent, we'll look for text in the first response
        // or just add a manual confirmation if the model didn't provide text alongside the tool call
        if (response.text) {
          setMessages(prev => [...prev, { role: 'ai', content: response.text }]);
        } else {
          setMessages(prev => [...prev, { role: 'ai', content: "Got it! I've updated your metrics in the dashboard." }]);
        }
      } else {
        const aiResponse = response.text || "I'm having trouble connecting right now.";
        setMessages(prev => [...prev, { role: 'ai', content: aiResponse }]);
      }
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'ai', content: "Connection lost. Please check your internet." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentView = view;
    setView('loading');
    
    setLoadingText("Authenticating vault...");
    await new Promise(r => setTimeout(r, 800));
    
    setLoadingText("Syncing biometric profile...");
    await new Promise(r => setTimeout(r, 1000));

    const newUser = { ...user };
    if (currentView === 'signup') {
      newUser.name = authForm.name || 'Ali';
      newUser.email = authForm.email || 'ali@vitality.pulse';
    } else {
      newUser.email = authForm.email || user.email;
    }
    
    setUser(newUser);
    setEditForm(newUser);
    
    setLoadingText("Initializing environment...");
    await new Promise(r => setTimeout(r, 600));

    setView('app');
    setActiveTab('dashboard');
  };

  // --- Screen Renderers ---

  const renderLoading = () => (
    <div className={`p-8 flex flex-col items-center justify-center h-full bg-white ${fadeIn}`}>
      <div className="relative mb-12 flex items-center justify-center">
        <div className="w-24 h-24 bg-blue-50 rounded-[2rem] flex items-center justify-center text-blue-600">
          <Fingerprint size={48} className="animate-pulse" />
        </div>
        <div className="absolute inset-0 w-24 h-24 border-4 border-blue-600 border-t-transparent rounded-[2rem] animate-spin"></div>
      </div>
      
      <div className="text-center space-y-3">
        <h3 className="text-xl font-black text-slate-800 tracking-tight">Securing Session</h3>
        <p className="text-slate-400 text-sm font-bold uppercase tracking-[0.2em] animate-pulse">
          {loadingText}
        </p>
      </div>

      <div className="mt-16 w-48 h-1 bg-slate-50 rounded-full overflow-hidden">
        <div className="h-full bg-blue-600 rounded-full animate-progress-flow"></div>
      </div>
    </div>
  );

  const renderLanding = () => (
    <div className={`p-8 flex flex-col items-center justify-between h-full bg-white ${fadeIn}`}>
      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8">
        <div className="relative group">
          <div className="absolute -inset-4 bg-blue-100/50 rounded-[3rem] blur-xl group-hover:bg-blue-200/50 transition-colors"></div>
          <VitalityLogo size={120} className="relative z-10 transition-transform duration-700 hover:rotate-3" />
        </div>
        <div className="space-y-3 relative z-10">
          <h1 className="text-4xl font-black text-slate-800 tracking-tighter">VitalityPulse</h1>
          <p className="text-slate-400 font-medium max-w-[240px] leading-relaxed mx-auto">
            Your intelligence-driven journey to peak longevity starts here.
          </p>
        </div>
      </div>

      <div className="w-full space-y-4 pb-10">
        <button 
          onClick={() => setView('signup')}
          className="w-full bg-blue-600 text-white py-5 rounded-[2rem] font-black text-sm tracking-[0.1em] shadow-xl shadow-blue-100 flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          GET STARTED <ArrowRight size={18} />
        </button>
        <button 
          onClick={() => setView('login')}
          className="w-full bg-slate-50 text-slate-400 py-5 rounded-[2rem] font-black text-sm tracking-[0.1em] border border-slate-100 active:scale-95 transition-transform"
        >
          SIGN IN
        </button>
      </div>
    </div>
  );

  const renderLogin = () => (
    <form onSubmit={handleAuthSubmit} className={`p-8 flex flex-col h-full bg-white ${slideUp}`}>
      <div className="flex justify-between items-center mb-10">
        <button type="button" onClick={() => setView('landing')} className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-2xl text-slate-400">
          <X size={20} />
        </button>
        <VitalityLogo size={40} />
      </div>

      <div className="space-y-2 mb-10">
        <h2 className="text-4xl font-black text-slate-800 tracking-tight">Welcome Back</h2>
        <p className="text-slate-400 font-bold text-sm">Sign in to sync your vitals.</p>
      </div>

      <div className="space-y-5">
        <div className="relative">
          <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          <input 
            type="email" 
            placeholder="Email address" 
            required
            value={authForm.email}
            onChange={(e) => setAuthForm({...authForm, email: e.target.value})}
            className="w-full bg-slate-50 border-none rounded-[1.5rem] py-5 pl-14 pr-6 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
          />
        </div>
        <div className="relative">
          <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          <input 
            type="password" 
            placeholder="Password" 
            required
            value={authForm.password}
            onChange={(e) => setAuthForm({...authForm, password: e.target.value})}
            className="w-full bg-slate-50 border-none rounded-[1.5rem] py-5 pl-14 pr-6 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
          />
        </div>
        <p className="text-right text-xs font-black text-blue-600 uppercase tracking-widest cursor-pointer">Forgot Password?</p>
      </div>

      <div className="mt-auto pb-10 space-y-6">
        <button 
          type="submit"
          className="w-full bg-blue-600 text-white py-5 rounded-[2rem] font-black text-sm tracking-[0.1em] shadow-xl shadow-blue-100 flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          SIGN IN <Sparkles size={18} fill="white" />
        </button>
        <p className="text-center text-xs font-bold text-slate-400">
          Don't have an account? <span onClick={() => setView('signup')} className="text-blue-600 cursor-pointer">Create one</span>
        </p>
      </div>
    </form>
  );

  const renderSignup = () => (
    <form onSubmit={handleAuthSubmit} className={`p-8 flex flex-col h-full bg-white overflow-y-auto ${slideUp}`}>
      <div className="flex justify-between items-center mb-10">
        <button type="button" onClick={() => setView('landing')} className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-2xl text-slate-400">
          <X size={20} />
        </button>
        <VitalityLogo size={40} />
      </div>

      <div className="space-y-2 mb-10">
        <h2 className="text-4xl font-black text-slate-800 tracking-tight">Join Vitality</h2>
        <p className="text-slate-400 font-bold text-sm">Create your health identity.</p>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          <input 
            type="text" 
            placeholder="Full Name"
            required
            value={authForm.name}
            onChange={(e) => setAuthForm({...authForm, name: e.target.value})}
            className="w-full bg-slate-50 border-none rounded-[1.5rem] py-5 pl-14 pr-6 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
          />
        </div>
        <div className="relative">
          <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          <input 
            type="email" 
            placeholder="Email address"
            required
            value={authForm.email}
            onChange={(e) => setAuthForm({...authForm, email: e.target.value})}
            className="w-full bg-slate-50 border-none rounded-[1.5rem] py-5 pl-14 pr-6 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
          />
        </div>
        <div className="relative">
          <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          <input 
            type="password" 
            placeholder="Create Password"
            required
            value={authForm.password}
            onChange={(e) => setAuthForm({...authForm, password: e.target.value})}
            className="w-full bg-slate-50 border-none rounded-[1.5rem] py-5 pl-14 pr-6 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
          />
        </div>
        
        <div className="pt-4 flex items-center gap-3">
          <div className="w-6 h-6 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
            <Check size={14} strokeWidth={4} />
          </div>
          <p className="text-[10px] text-slate-400 font-bold leading-tight">
            I agree to the <span className="text-slate-800 underline">Longevity Terms</span> and <span className="text-slate-800 underline">Biometric Data Policy</span>.
          </p>
        </div>
      </div>

      <div className="mt-12 pb-10 space-y-6">
        <button 
          type="submit"
          className="w-full bg-blue-600 text-white py-5 rounded-[2rem] font-black text-sm tracking-[0.1em] shadow-xl shadow-blue-100 flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          CREATE ACCOUNT <UserPlus size={18} />
        </button>
        <p className="text-center text-xs font-bold text-slate-400">
          Already a member? <span onClick={() => setView('login')} className="text-blue-600 cursor-pointer">Sign in</span>
        </p>
      </div>
    </form>
  );

  const renderDashboard = () => (
    <div className={`p-5 space-y-8 h-full overflow-y-auto pb-24 ${slideUp}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <VitalityLogo size={42} className="shrink-0" />
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">Vitality</h1>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">Status: Optimized</p>
          </div>
        </div>
        <button 
          onClick={() => setActiveTab('profile')} 
          className="h-12 w-12 bg-blue-50 rounded-2xl flex items-center justify-center border-2 border-white shadow-sm overflow-hidden transition-all active:scale-90 relative"
        >
          {isSyncing && <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full animate-ping" />}
          <User className="text-blue-600 size-6" />
        </button>
      </div>

      <div className="bg-slate-50 rounded-[2.5rem] p-6 text-center border border-slate-100">
        <h2 className="text-xl font-black text-slate-800 tracking-tight">Hi, {user.name} 👋</h2>
        <p className="text-slate-400 text-sm font-medium">Your health journey is on track.</p>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <CircularProgress value={stats.water} max={stats.waterGoal} color="stroke-blue-500" icon={Droplets} label="Hydration" unit="cups" />
        <CircularProgress value={stats.steps} max={stats.stepsGoal} color="stroke-emerald-500" icon={Footprints} label="Activity" unit="steps" />
      </div>

      <div className={`bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 ${scaleIn}`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-black text-slate-800 flex items-center gap-2 tracking-tight">
            <Bell className="size-5 text-amber-500" /> Daily Routine
          </h2>
          <button 
            onClick={() => setIsAddingMed(true)}
            className="text-blue-600 text-xs font-black bg-blue-50 px-4 py-2 rounded-full hover:bg-blue-100 active:scale-95 transition-all flex items-center gap-1.5"
          >
            <Plus size={14} strokeWidth={3} /> NEW
          </button>
        </div>
        <div className="space-y-4">
          {meds.map((med, idx) => (
            <div 
              key={idx} 
              className={`group flex items-center justify-between p-4 bg-slate-50 rounded-3xl transition-all hover:bg-white hover:shadow-md border border-transparent hover:border-slate-100`}
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl transition-colors duration-500 ${med.taken ? 'bg-emerald-100 text-emerald-600' : 'bg-white text-slate-300'}`}>
                  <Pill className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-700">{med.name}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{med.time}</p>
                </div>
              </div>
              <button 
                onClick={() => toggleMed(idx)}
                className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${med.taken ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200 bg-white'}`}
              >
                {med.taken && <Check size={14} strokeWidth={4} />}
              </button>
            </div>
          ))}
          {meds.length === 0 && (
            <div className="py-10 text-center space-y-2">
              <p className="text-slate-300 font-bold text-sm">No reminders set</p>
              <p className="text-xs text-slate-400">Tap + NEW to add one</p>
            </div>
          )}
        </div>
      </div>

      {isAddingMed && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center px-4 pb-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-sm bg-white rounded-[3rem] p-8 space-y-6 shadow-2xl animate-in slide-in-from-bottom-20 duration-500 cubic-bezier(0.16, 1, 0.3, 1)">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-800 tracking-tight">New Reminder</h3>
              <button onClick={() => setIsAddingMed(false)} className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Name</label>
                <div className="relative">
                  <Pill className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    type="text"
                    className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Vitamin D"
                    value={newMedForm.name}
                    onChange={(e) => setNewMedForm({...newMedForm, name: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reminder Time</label>
                <div className="relative">
                  <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    type="time"
                    className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500"
                    value={newMedForm.time}
                    onChange={(e) => setNewMedForm({...newMedForm, time: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <button 
              onClick={handleAddMed}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-sm tracking-widest shadow-lg shadow-blue-100 active:scale-95 transition-transform"
            >
              SAVE REMINDER
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const renderChat = () => (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-100 animate-pulse-slow">
            <Sparkles className="size-5" />
          </div>
          <div>
            <h2 className="font-black text-slate-800 text-sm tracking-tight">Assistant</h2>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-[9px] text-slate-400 uppercase tracking-[0.1em] font-black">AI Active</span>
            </div>
          </div>
        </div>
        <VitalityLogo size={32} />
      </div>
      
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} ${slideUp}`}>
            <div className={`max-w-[80%] p-4 rounded-[2rem] text-sm leading-relaxed shadow-sm ${
              m.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'bg-white text-slate-700 rounded-tl-none border border-slate-100'
            }`}>
              {m.content}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex items-center gap-2 px-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest animate-pulse">
            <div className="flex gap-1">
              <span className="w-1 h-1 bg-slate-300 rounded-full animate-bounce"></span>
              <span className="w-1 h-1 bg-slate-300 rounded-full animate-bounce delay-75"></span>
              <span className="w-1 h-1 bg-slate-300 rounded-full animate-bounce delay-150"></span>
            </div>
            AI Processing
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="p-5 bg-white border-t border-slate-100 flex gap-3">
        <input 
          value={inputValue} 
          onChange={(e) => setInputValue(e.target.value)} 
          placeholder="Ask about your metrics..." 
          className="flex-1 bg-slate-50 border-none rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none" 
        />
        <button type="submit" className="bg-blue-600 text-white p-4 rounded-2xl shadow-xl shadow-blue-100 active:scale-90 transition-transform">
          <Send size={20} fill="currentColor" />
        </button>
      </form>
    </div>
  );

  const renderAbout = () => (
    <div className={`p-6 space-y-10 h-full overflow-y-auto pb-24 ${slideUp}`}>
      <div className="text-center space-y-5 pt-10">
        <div className="relative inline-block group">
            <div className="absolute -inset-6 bg-blue-100/50 rounded-full blur-2xl group-hover:bg-blue-200/50 transition-colors"></div>
            <VitalityLogo size={120} className="relative z-10 transition-transform hover:scale-110" />
        </div>
        <div>
          <h1 className="text-5xl font-black text-slate-800 tracking-tighter">VitalityPulse</h1>
          <div className="bg-blue-600 text-white font-black text-xs uppercase tracking-[0.4em] py-2 px-5 rounded-full inline-block mt-4 shadow-lg shadow-blue-100">
            INTELLIGENCE V1.0.4
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[3rem] p-8 space-y-10 border border-slate-100 shadow-xl shadow-slate-100/50">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-black text-blue-600 uppercase tracking-[0.3em] flex items-center gap-2">
              <Code size={16} /> CREATED BY
            </h3>
            <div className="flex items-center gap-2">
              <Award size={14} className="text-amber-500" />
              <span className="text-[10px] font-black text-slate-400">LEAD ARCHITECTS</span>
            </div>
          </div>
          
          <div className="bg-slate-50 rounded-[2rem] p-6 flex items-center justify-between border border-slate-100 hover:border-blue-200 transition-colors group">
            <div className="flex items-center gap-5">
              <div className="flex -space-x-4">
                <div className="w-14 h-14 rounded-3xl bg-blue-600 border-4 border-white flex items-center justify-center text-xl text-white font-black shadow-lg transform group-hover:-translate-y-1 transition-transform">S</div>
                <div className="w-14 h-14 rounded-3xl bg-indigo-600 border-4 border-white flex items-center justify-center text-xl text-white font-black shadow-lg transform group-hover:translate-y-1 transition-transform">A</div>
              </div>
              <div>
                <h4 className="text-xl font-black text-slate-800 tracking-tight">Safe & Ali</h4>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Engineering Duo</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="p-2 bg-white rounded-xl text-slate-400 hover:text-blue-600 border border-slate-100 shadow-sm transition-all">
                <Github size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-[11px] font-black text-blue-600 uppercase tracking-[0.3em]">THE MISSION</h3>
          <p className="text-slate-600 text-xl leading-tight font-black tracking-tight">
            Bridging the gap between daily habits and long-term longevity.
          </p>
          <p className="text-slate-400 text-sm leading-relaxed font-medium">
            VitalityPulse leverages state-of-the-art Generative AI to transform passive health data into proactive life-saving insights.
          </p>
        </div>

        <div className="space-y-5">
          {[
            { icon: Zap, title: 'Real-time Analytics', desc: 'Gemini-powered personalized insights.', color: 'text-amber-500 bg-amber-50' },
            { icon: ShieldCheck, title: 'Vault Security', desc: 'Enterprise-grade biometric encryption.', color: 'text-emerald-500 bg-emerald-50' },
            { icon: Heart, title: 'Ecosystem Sync', desc: 'Fluid integration of life metrics.', color: 'text-rose-500 bg-rose-50' }
          ].map((feature, i) => (
            <div key={i} className="flex items-center gap-5 p-2 transition-transform hover:translate-x-2">
              <div className={`p-4 rounded-2xl ${feature.color}`}>
                <feature.icon size={20} />
              </div>
              <div>
                <h4 className="font-black text-slate-800 text-sm tracking-tight">{feature.title}</h4>
                <p className="text-xs text-slate-400 font-medium">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className={`p-6 space-y-8 h-full overflow-y-auto pb-24 ${slideUp}`}>
      <div className="flex flex-col items-center pt-4">
        <div className="relative group cursor-pointer">
          <div className="h-28 w-28 bg-gradient-to-tr from-blue-50 to-white rounded-full flex items-center justify-center overflow-hidden border-4 border-white shadow-xl transition-transform group-hover:scale-105">
            <User className="text-blue-600 size-14" />
          </div>
          <button className="absolute bottom-1 right-1 bg-blue-600 p-2.5 rounded-2xl border-4 border-white shadow-lg text-white active:scale-90 transition-transform">
            <Camera size={16} />
          </button>
        </div>
        
        <div className="text-center mt-6 w-full px-8 flex flex-col items-center">
          {isEditingProfile ? (
            <div className="space-y-3 w-full animate-in fade-in slide-in-from-top-2 duration-300">
              <input 
                className="w-full text-center text-2xl font-black border-b-2 border-blue-500 bg-slate-50 rounded-t-xl px-2 py-1 outline-none transition-colors" 
                value={editForm.name} 
                onChange={(e) => setEditForm({...editForm, name: e.target.value})} 
                placeholder="Name"
              />
              <input 
                className="w-full text-center text-sm font-bold text-slate-400 bg-slate-50 rounded-b-xl px-2 py-1 outline-none transition-colors" 
                value={editForm.email} 
                onChange={(e) => setEditForm({...editForm, email: e.target.value})} 
                placeholder="Email"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <h2 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">
                {user.name}
              </h2>
              <p className="text-slate-400 font-bold text-sm tracking-wide uppercase mb-4">{user.email}</p>
              <button 
                onClick={() => { setEditForm({...user}); setIsEditingProfile(true); }} 
                className="flex items-center gap-2 bg-blue-50 text-blue-600 px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-100 active:scale-95 transition-all shadow-sm border border-blue-100"
              >
                <Edit2 size={12} /> Edit Profile
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Age', key: 'age' as keyof typeof defaultUser },
          { label: 'Blood', key: 'bloodType' as keyof typeof defaultUser, color: 'text-rose-600' },
          { label: 'Weight', key: 'weight' as keyof typeof defaultUser }
        ].map((item) => (
          <div key={item.label} className="bg-white p-4 rounded-[2rem] border border-slate-100 text-center shadow-sm hover:shadow-md transition-shadow">
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">{item.label}</p>
            {isEditingProfile ? (
              <input 
                className="w-full text-center text-sm font-black text-slate-800 bg-slate-50 rounded-xl py-1 mt-1 outline-none focus:ring-1 focus:ring-blue-500" 
                value={editForm[item.key as keyof typeof defaultUser] as string} 
                onChange={(e) => setEditForm({...editForm, [item.key]: e.target.value})} 
              />
            ) : (
              <p className={`text-sm font-black ${item.color || 'text-slate-800'}`}>
                {user[item.key as keyof typeof defaultUser]}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="bg-slate-50 rounded-[2.5rem] p-6 space-y-6 border border-slate-100 relative overflow-hidden">
        <div className="flex items-center justify-between relative z-10">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Target size={14} className="text-blue-500" /> Daily Goals
            </h3>
            {!isEditingGoals ? (
              <button 
                onClick={() => { setGoalForm({...stats}); setIsEditingGoals(true); }}
                className="p-2 text-slate-300 hover:text-blue-600 transition-colors"
              >
                <Settings2 size={16} />
              </button>
            ) : (
              <div className="flex gap-2">
                <button 
                  onClick={saveGoals}
                  className="bg-emerald-500 text-white p-1.5 rounded-lg shadow-sm active:scale-90 transition-transform"
                >
                  <Check size={14} strokeWidth={3} />
                </button>
                <button 
                  onClick={() => setIsEditingGoals(false)}
                  className="bg-slate-200 text-slate-500 p-1.5 rounded-lg active:scale-90 transition-transform"
                >
                  <X size={14} strokeWidth={3} />
                </button>
              </div>
            )}
        </div>

        <div className="space-y-4 relative z-10">
            <div className={`flex items-center justify-between bg-white p-4 rounded-[1.5rem] border border-slate-100 shadow-sm transition-all ${isEditingGoals ? 'ring-2 ring-blue-100' : ''}`}>
                <div className="flex items-center gap-3 w-full">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                        <Droplets size={18} />
                    </div>
                    <div className="flex-1">
                        <p className="text-xs font-bold text-slate-500">Hydration</p>
                        {isEditingGoals ? (
                          <div className="flex items-center gap-2 mt-1">
                            <input 
                              type="number"
                              className="w-16 bg-slate-50 rounded-lg px-2 py-1 text-sm font-black text-slate-800 outline-none focus:ring-1 focus:ring-blue-500"
                              value={goalForm.waterGoal}
                              onChange={(e) => setGoalForm({...goalForm, waterGoal: parseInt(e.target.value) || 0})}
                            />
                            <span className="text-xs font-bold text-slate-400">Cups</span>
                          </div>
                        ) : (
                          <p className="text-sm font-black text-slate-800">{stats.waterGoal} Cups</p>
                        )}
                    </div>
                </div>
            </div>

            <div className={`flex items-center justify-between bg-white p-4 rounded-[1.5rem] border border-slate-100 shadow-sm transition-all ${isEditingGoals ? 'ring-2 ring-emerald-100' : ''}`}>
                <div className="flex items-center gap-3 w-full">
                    <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                        <Footprints size={18} />
                    </div>
                    <div className="flex-1">
                        <p className="text-xs font-bold text-slate-500">Activity</p>
                        {isEditingGoals ? (
                          <div className="flex items-center gap-2 mt-1">
                            <input 
                              type="number"
                              className="w-24 bg-slate-50 rounded-lg px-2 py-1 text-sm font-black text-slate-800 outline-none focus:ring-1 focus:ring-emerald-500"
                              value={goalForm.stepsGoal}
                              onChange={(e) => setGoalForm({...goalForm, stepsGoal: parseInt(e.target.value) || 0})}
                            />
                            <span className="text-xs font-bold text-slate-400">Steps</span>
                          </div>
                        ) : (
                          <p className="text-sm font-black text-slate-800">{stats.stepsGoal.toLocaleString()} Steps</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
      </div>

      <div className="pt-6 space-y-3">
        <button 
          onClick={() => setView('landing')}
          className="w-full py-4 rounded-[1.5rem] border border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] hover:bg-slate-50 transition-colors"
        >
          Sign Out
        </button>
      </div>

      {isEditingProfile && (
        <div className={`flex gap-3 pt-2 ${fadeIn}`}>
          <button 
            onClick={saveProfile}
            className="flex-1 bg-blue-600 text-white py-4 rounded-[1.5rem] font-black text-sm tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-blue-100 active:scale-95 transition-transform"
          >
            <Check size={18} strokeWidth={3} /> DONE
          </button>
          <button 
            onClick={() => setIsEditingProfile(false)} 
            className="px-6 bg-slate-100 text-slate-500 rounded-[1.5rem] font-bold flex items-center justify-center active:scale-95 transition-transform"
          >
            <X size={20} />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex justify-center min-h-screen bg-slate-100 font-sans antialiased text-slate-900 overflow-hidden">
      <style>{`
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.9; transform: scale(1.02); }
        }
        @keyframes progress-flow {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(0); }
          100% { transform: translateX(100%); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 4s infinite cubic-bezier(0.4, 0, 0.6, 1);
        }
        .animate-progress-flow {
          animation: progress-flow 2s infinite ease-in-out;
        }
      `}</style>
      
      <div className="w-full max-w-md bg-white shadow-[0_32px_64px_-12px_rgba(0,0,0,0.15)] flex flex-col relative h-[100dvh]">
        <div className="flex-1 overflow-hidden relative">
          {view === 'landing' && renderLanding()}
          {view === 'login' && renderLogin()}
          {view === 'signup' && renderSignup()}
          {view === 'loading' && renderLoading()}
          
          {view === 'app' && (
            <>
              <div className={`absolute inset-0 transition-all duration-700 ${activeTab === 'dashboard' ? 'translate-x-0 opacity-100 pointer-events-auto' : '-translate-x-full opacity-0 pointer-events-none'}`}>
                {renderDashboard()}
              </div>
              <div className={`absolute inset-0 transition-all duration-700 ${activeTab === 'chat' ? 'translate-x-0 opacity-100 pointer-events-auto' : 'translate-x-full opacity-0 pointer-events-none'}`}>
                {renderChat()}
              </div>
              <div className={`absolute inset-0 transition-all duration-700 ${activeTab === 'profile' ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-full opacity-0 pointer-events-none'}`}>
                {renderProfile()}
              </div>
              <div className={`absolute inset-0 transition-all duration-700 ${activeTab === 'about' ? 'scale-100 opacity-100 pointer-events-auto' : 'scale-90 opacity-0 pointer-events-none'}`}>
                {renderAbout()}
              </div>
            </>
          )}
        </div>

        {/* Navigation Bar (Only in App view) */}
        {view === 'app' && (activeTab !== 'profile' || (!isEditingProfile && !isEditingGoals)) && (
          <div className="bg-white/80 backdrop-blur-xl border-t border-slate-50 px-4 py-4 flex justify-between items-center z-50 rounded-t-[2.5rem] shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)]">
            {[
              { id: 'dashboard', icon: Activity, label: 'Vitality' },
              { id: 'chat', icon: MessageSquare, label: 'AI' },
              { id: 'profile', icon: User, label: 'Profile' },
              { id: 'about', icon: Info, label: 'About' }
            ].map((tab) => (
              <button 
                key={tab.id} 
                onClick={() => { setActiveTab(tab.id); setIsEditingProfile(false); setIsEditingGoals(false); setIsAddingMed(false); }} 
                className={`group flex flex-col items-center gap-1.5 transition-all duration-500 relative flex-1 ${
                  activeTab === tab.id ? 'text-blue-600' : 'text-slate-300'
                }`}
              >
                {activeTab === tab.id && (
                  <span className="absolute -top-3 w-1 h-1 bg-blue-600 rounded-full animate-bounce"></span>
                )}
                <tab.icon 
                  size={22} 
                  className={`transition-all duration-500 ${activeTab === tab.id ? 'scale-110' : 'group-hover:scale-110'}`} 
                />
                <span className={`text-[8px] font-black uppercase tracking-widest transition-opacity duration-500 ${activeTab === tab.id ? 'opacity-100' : 'opacity-0'}`}>
                  {tab.label}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
