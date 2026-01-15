
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  Calendar, 
  Moon, 
  Sun,
  Heart, 
  User, 
  ChevronRight, 
  MessageSquare, 
  Coffee,
  CheckCircle2,
  Circle,
  Sparkles,
  Volume2,
  VolumeX,
  Bell,
  ArrowRightLeft,
  Clock,
  Baby,
  ArrowRight,
  ShieldCheck,
  Settings,
  Droplets,
  Wind,
  Phone,
  AlertCircle,
  X,
  Save
} from 'lucide-react';
import { NightSchedule, Parent, ParentNames, AppTab, EmergencyContacts } from './types';
import { DAYS, TIPS, AFFIRMATIONS, KINDNESS_PROMPTS, COLORS, ICON_MAP } from './constants';

// --- Sound Synthesis Utility ---

const playCalmChime = () => {
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextClass) return;
  
  const ctx = new AudioContextClass();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
  osc.frequency.exponentialRampToValueAtTime(329.63, ctx.currentTime + 1.5); // E4

  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + 2);
};

// --- Components ---

const TabButton = ({ active, icon: Icon, label, onClick }: { active: boolean, icon: any, label: string, onClick: () => void }) => (
  <button 
    onClick={onClick}
    aria-label={label}
    className={`flex flex-col items-center justify-center space-y-1 transition-colors duration-200 ${active ? 'text-[#2ECC71]' : 'text-[#94A3B8]'}`}
  >
    <Icon size={24} strokeWidth={active ? 2.5 : 2} />
    <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>
  </button>
);

const Card: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = "" }) => (
  <div className={`bg-[#1A241D] rounded-[32px] p-6 shadow-sm border border-white/5 transition-colors duration-300 ${className}`}>
    {children}
  </div>
);

const EmergencyModal: React.FC<{ isOpen: boolean, onClose: () => void, partnerName: string, contacts: EmergencyContacts }> = ({ isOpen, onClose, partnerName, contacts }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-end justify-center p-4 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#1A241D] rounded-[40px] p-8 shadow-2xl border border-white/10 animate-in slide-in-from-bottom-10 duration-500">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-red-500/20 rounded-2xl">
              <AlertCircle size={24} className="text-red-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Emergency Help</h2>
              <p className="text-xs text-[#94A3B8]">Quick access to support</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-white/5 rounded-full text-white/50" aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <a href={`tel:${contacts.emergencyServices || '911'}`} className="flex items-center justify-between p-5 bg-red-500 rounded-3xl text-white font-bold transition-transform active:scale-95 shadow-lg shadow-red-500/20">
            <div className="flex items-center space-x-4">
              <Phone size={24} />
              <div className="text-left">
                <p>Emergency Services</p>
                <p className="text-[10px] opacity-80 font-normal">Dial: {contacts.emergencyServices || '911/999'}</p>
              </div>
            </div>
            <ChevronRight size={20} />
          </a>

          {contacts.pediatrician && (
            <a href={`tel:${contacts.pediatrician}`} className="w-full flex items-center justify-between p-5 bg-white/5 rounded-3xl text-white font-bold transition-transform active:scale-95 border border-white/10">
              <div className="flex items-center space-x-4">
                <Baby size={24} className="text-[#2ECC71]" />
                <div className="text-left">
                  <p>Pediatrician</p>
                  <p className="text-[10px] text-[#94A3B8] font-normal">Contact: {contacts.pediatrician}</p>
                </div>
              </div>
              <Phone size={20} className="text-[#94A3B8]" />
            </a>
          )}

          {contacts.partner && (
            <a href={`tel:${contacts.partner}`} className="w-full flex items-center justify-between p-5 bg-white/5 rounded-3xl text-white font-bold transition-transform active:scale-95 border border-white/10">
              <div className="flex items-center space-x-4">
                <User size={24} className="text-[#2ECC71]" />
                <div className="text-left">
                  <p>Call {partnerName}</p>
                  <p className="text-[10px] text-[#94A3B8] font-normal">Mobile: {contacts.partner}</p>
                </div>
              </div>
              <Phone size={20} className="text-[#94A3B8]" />
            </a>
          )}
          
          {!contacts.partner && !contacts.pediatrician && (
             <p className="text-xs text-[#94A3B8] text-center bg-white/5 p-4 rounded-2xl italic">
               Setup partner and doctor numbers in the 'Team' tab for quick access.
             </p>
          )}
        </div>

        <p className="mt-8 text-center text-[10px] text-[#94A3B8] px-4 leading-relaxed">
          Stay calm. Your baby relies on your steady presence. Breathe deeply before you call.
        </p>
      </div>
    </div>
  );
};

const OnboardingView: React.FC<{ onComplete: (names: ParentNames) => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [names, setNames] = useState<ParentNames>({ a: '', b: '' });

  const steps = [
    {
      title: "Welcome to Lullaby",
      description: "A calm space for you and your partner to navigate the nights as a team.",
      icon: <Sparkles className="w-12 h-12 text-[#2ECC71]" />
    },
    {
      title: "Who are we caring with?",
      description: "Enter your names or nicknames (e.g., Sarah & Alex).",
      icon: <Heart className="w-12 h-12 text-[#2ECC71]" />
    },
    {
      title: "Rest is Productive",
      description: "Our goal is fairness, sleep protection, and kindness. Ready to start your first night?",
      icon: <ShieldCheck className="w-12 h-12 text-[#2ECC71]" />
    }
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onComplete(names);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#0E1510] p-8 flex flex-col items-center justify-center text-center animate-in fade-in duration-700">
      <div className="mb-8 p-6 bg-[#1A241D] rounded-full shadow-lg">
        {steps[step].icon}
      </div>
      
      <h1 className="text-3xl font-serif text-white mb-4 transition-all">
        {steps[step].title}
      </h1>
      
      <p className="text-[#94A3B8] mb-12 max-w-xs leading-relaxed">
        {steps[step].description}
      </p>

      {step === 1 && (
        <div className="w-full max-w-xs space-y-4 mb-12 animate-in slide-in-from-bottom-4">
          <input 
            type="text"
            placeholder="First Parent Name"
            value={names.a}
            onChange={(e) => setNames({...names, a: e.target.value})}
            className="w-full p-4 rounded-2xl border-none bg-[#1A241D] text-white shadow-sm focus:ring-2 focus:ring-[#2ECC71]"
          />
          <input 
            type="text"
            placeholder="Second Parent Name"
            value={names.b}
            onChange={(e) => setNames({...names, b: e.target.value})}
            className="w-full p-4 rounded-2xl border-none bg-[#1A241D] text-white shadow-sm focus:ring-2 focus:ring-[#2ECC71]"
          />
        </div>
      )}

      <button 
        onClick={handleNext}
        disabled={step === 1 && (!names.a || !names.b)}
        className="flex items-center space-x-2 px-10 py-4 bg-[#2ECC71] text-[#0E1510] font-bold rounded-full shadow-xl hover:opacity-90 transition-all disabled:opacity-30"
      >
        <span>{step === steps.length - 1 ? "Let's Begin" : "Next"}</span>
        <ArrowRight size={20} />
      </button>

      <div className="mt-12 flex space-x-2">
        {steps.map((_, i) => (
          <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-[#2ECC71]' : 'w-1.5 bg-white/10'}`} />
        ))}
      </div>
    </div>
  );
};

const TodayView: React.FC<{ 
  schedule: NightSchedule, 
  onUpdate: (s: NightSchedule) => void,
  notificationsEnabled: boolean,
  setNotificationsEnabled: (val: boolean) => void,
  onOpenHandover: () => void,
  names: ParentNames,
  onOpenEmergency: () => void,
  onLogAction: (action: string) => void
}> = ({ schedule, onUpdate, notificationsEnabled, setNotificationsEnabled, onOpenHandover, names, onOpenEmergency, onLogAction }) => {
  const [tipIndex, setTipIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTipIndex(prev => (prev + 1) % TIPS.length);
    }, 20000);
    const clock = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => {
      clearInterval(timer);
      clearInterval(clock);
    };
  }, []);

  const getDisplayName = (p: Parent) => p === 'Parent A' ? names.a : names.b;

  const shiftProgress = useMemo(() => {
    const hours = currentTime.getHours();
    const mins = currentTime.getMinutes();
    const totalMins = hours * 60 + mins;

    if (totalMins >= 1260 || totalMins < 60) {
      let elapsed = 0;
      if (totalMins >= 1260) elapsed = totalMins - 1260;
      else elapsed = 180 + totalMins;
      return Math.min(100, (elapsed / 240) * 100);
    }
    
    if (totalMins >= 60 && totalMins < 300) {
      const elapsed = totalMins - 60;
      return Math.min(100, (elapsed / 240) * 100);
    }

    return 0;
  }, [currentTime]);

  const activeShiftInfo = useMemo(() => {
    const hours = currentTime.getHours();
    if (hours >= 21 || hours < 1) return { label: "Early Shift", person: getDisplayName(schedule.earlyShift), next: getDisplayName(schedule.lateShift), nextTime: "2:00 AM" };
    if (hours >= 1 && hours < 5) return { label: "Late Shift", person: getDisplayName(schedule.lateShift), next: "Morning recovery", nextTime: "5:00 AM" };
    return { label: "No Active Shift", person: "Rest Period", next: getDisplayName(schedule.earlyShift), nextTime: "9:00 PM" };
  }, [currentTime, schedule, names]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <header className="mb-6 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-[#2ECC71] rounded-full flex items-center justify-center">
             <Moon size={18} className="text-[#0E1510]" />
          </div>
          <span className="text-sm font-semibold text-white tracking-wide uppercase">Lullaby</span>
        </div>
        <div className="flex items-center space-x-2">
           <button 
             onClick={onOpenEmergency}
             className="text-red-400 p-2 hover:bg-red-500/10 rounded-full transition-colors"
             aria-label="Emergency Help"
           >
             <AlertCircle size={22} />
           </button>
           <button 
             onClick={() => setNotificationsEnabled(!notificationsEnabled)}
             className={`p-2 rounded-full transition-colors ${notificationsEnabled ? 'text-[#2ECC71] bg-[#2ECC71]/10' : 'text-[#94A3B8]'}`}
             aria-label="Toggle Alerts"
           >
             {notificationsEnabled ? <Volume2 size={22} /> : <VolumeX size={22} />}
           </button>
        </div>
      </header>

      <div className="mb-8">
        <h1 className="text-4xl font-semibold text-white mb-1">Good evening, {names.a}</h1>
        <p className="text-[#2ECC71] text-sm font-medium">Communication builds a stronger team.</p>
      </div>

      <Card className="relative overflow-hidden group">
        <div className="flex items-center space-x-2 mb-4">
          <div className="w-2 h-2 bg-[#2ECC71] rounded-full animate-pulse" />
          <span className="text-[10px] font-bold text-[#2ECC71] uppercase tracking-[0.2em]">{activeShiftInfo.label}</span>
        </div>
        
        <h2 className="text-3xl font-semibold text-white mb-2">{activeShiftInfo.person === getDisplayName(schedule.primary) ? "Your turn" : `${activeShiftInfo.person}'s turn`}</h2>
        <p className="text-[#94A3B8] text-sm mb-6">Next: <span className="text-[#2ECC71]">{activeShiftInfo.next}</span> starts at {activeShiftInfo.nextTime}</p>
        
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mb-8">
          <div 
            className="h-full bg-[#2ECC71] rounded-full transition-all duration-1000 shadow-[0_0_12px_rgba(46,204,113,0.5)]" 
            style={{ width: `${shiftProgress}%` }}
          />
        </div>

        <button 
          onClick={onOpenHandover}
          className="flex items-center space-x-2 text-white font-medium text-sm group"
        >
          <span>View Detailed Notes</span>
          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </button>

        <div className="absolute -bottom-10 left-0 right-0 h-24 bg-gradient-to-t from-[#2ECC71]/20 to-transparent blur-2xl opacity-50 pointer-events-none" />
      </Card>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-widest ml-1">Quick Logs</h3>
        <div className="grid grid-cols-3 gap-4">
          <button 
            onClick={() => onLogAction("Logged a feed")}
            className="flex flex-col items-center p-6 bg-[#1A241D] rounded-[24px] border border-white/5 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-[#2ECC71]/10 rounded-full flex items-center justify-center mb-3">
              <Baby size={22} className="text-[#2ECC71]" />
            </div>
            <span className="text-xs font-semibold text-white">Log Feed</span>
          </button>
          <button 
            onClick={() => onLogAction("Baby fell asleep")}
            className="flex flex-col items-center p-6 bg-[#1A241D] rounded-[24px] border border-white/5 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-indigo-500/10 rounded-full flex items-center justify-center mb-3">
              <Moon size={22} className="text-indigo-400" />
            </div>
            <span className="text-xs font-semibold text-white">Log Sleep</span>
          </button>
          <button 
            onClick={() => onLogAction("Diaper change complete")}
            className="flex flex-col items-center p-6 bg-[#1A241D] rounded-[24px] border border-white/5 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center mb-3">
              <Droplets size={22} className="text-blue-400" />
            </div>
            <span className="text-xs font-semibold text-white">Diaper</span>
          </button>
        </div>
      </div>

      <button 
        onClick={onOpenEmergency}
        className="w-full flex items-center justify-between p-6 bg-[#251212] rounded-[24px] border border-red-500/20 group hover:border-red-500/40 transition-colors"
      >
        <div className="flex items-center space-x-4">
           <div className="p-3 bg-red-500/10 rounded-2xl group-hover:bg-red-500/20 transition-colors">
              <AlertCircle size={24} className="text-red-400" />
           </div>
           <div className="text-left">
              <h4 className="text-sm font-bold text-white">Crisis Contacts</h4>
              <p className="text-[10px] text-[#94A3B8]">Pediatrician, Partner, Emergency</p>
           </div>
        </div>
        <Phone size={20} className="text-red-400/50" />
      </button>

      <Card className="bg-[#1A241D] border-none">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-[#D4A373]/10 rounded-2xl">
            <Heart size={24} className="text-[#D4A373]" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white mb-1">Small act of love</h4>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              {KINDNESS_PROMPTS[Math.floor(Date.now() / 86400000) % KINDNESS_PROMPTS.length].replace('your partner', names.b)}
            </p>
          </div>
        </div>
      </Card>

      <div className="bg-[#1A241D]/50 p-6 rounded-[24px] border border-white/5 flex items-start space-x-3">
        <div className="p-2 bg-[#2ECC71]/10 rounded-full">
           <Wind size={18} className="text-[#2ECC71]" />
        </div>
        <p className="text-xs leading-relaxed text-[#94A3B8] italic">{TIPS[tipIndex]}</p>
      </div>
    </div>
  );
};

const HandoverView: React.FC<{ schedule: NightSchedule, onUpdate: (s: NightSchedule) => void, names: ParentNames }> = ({ schedule, onUpdate, names }) => {
  const getDisplayName = (p: Parent) => p === 'Parent A' ? names.a : names.b;
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 pb-32">
      <header>
        <h1 className="text-3xl font-serif text-white mb-1">Shift Handover</h1>
        <p className="text-[#94A3B8] text-sm">Communication is kindness.</p>
      </header>

      <Card className="bg-[#1A241D]">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-[#2ECC71]/10 rounded-xl">
            <MessageSquare size={20} className="text-[#2ECC71]" />
          </div>
          <div>
            <h2 className="font-semibold text-white">Night Notes</h2>
            <p className="text-xs text-[#94A3B8]">Share what {names.b} needs to know</p>
          </div>
        </div>

        <textarea 
          value={schedule.handoverNotes}
          onChange={(e) => onUpdate({ ...schedule, handoverNotes: e.target.value })}
          placeholder="How was the baby? Any timing for the next feed?"
          className="w-full h-64 p-5 text-base bg-[#0E1510] border border-white/5 rounded-2xl focus:ring-1 focus:ring-[#2ECC71] outline-none resize-none text-white placeholder:text-[#94A3B8]/30 mb-6 shadow-inner font-mono text-sm"
        />

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-[#0E1510] rounded-2xl border border-white/5">
            <div className="flex items-center space-x-2 mb-2">
              <Baby size={16} className="text-[#2ECC71]" />
              <span className="text-[10px] uppercase font-bold text-[#94A3B8]">Last Check</span>
            </div>
            <p className="text-xs text-white">Just checked on baby</p>
          </div>
          <div className="p-4 bg-[#0E1510] rounded-2xl border border-white/5">
            <div className="flex items-center space-x-2 mb-2">
              <Heart size={16} className="text-red-400" />
              <span className="text-[10px] uppercase font-bold text-[#94A3B8]">Mood</span>
            </div>
            <p className="text-xs text-white">Doing well overall</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

const ScheduleView: React.FC<{ schedule: NightSchedule[], onUpdate: (s: NightSchedule[]) => void, names: ParentNames }> = ({ schedule, onUpdate, names }) => {
  const toggleParent = (dayIndex: number, field: keyof NightSchedule) => {
    const newSchedule = [...schedule];
    const current = newSchedule[dayIndex][field] as Parent;
    (newSchedule[dayIndex] as any)[field] = current === 'Parent A' ? 'Parent B' : 'Parent A';
    onUpdate(newSchedule);
  };
  const getDisplayName = (p: Parent) => p === 'Parent A' ? names.a : names.b;

  return (
    <div className="space-y-6 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h1 className="text-3xl font-serif text-white mb-1">Weekly Rhythm</h1>
        <p className="text-[#94A3B8] text-sm">Planning ahead reduces night-time friction.</p>
      </header>
      <div className="space-y-4">
        {schedule.map((day, idx) => (
          <Card key={day.day} className="overflow-hidden p-0 bg-[#1A241D]">
            <div className="p-5 flex items-center justify-between border-b border-white/5 bg-white/5">
              <span className="font-semibold text-white">{day.day}</span>
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <p className="text-[8px] uppercase font-bold text-[#94A3B8]">Primary</p>
                  <button 
                    onClick={() => toggleParent(idx, 'primary')}
                    className="text-xs font-medium px-3 py-1 bg-[#2ECC71] text-[#0E1510] rounded-full border-none shadow-sm truncate max-w-[100px]"
                  >
                    {getDisplayName(day.primary)}
                  </button>
                </div>
              </div>
            </div>
            <div className="p-5 grid grid-cols-2 gap-y-4 gap-x-8">
              <div className="flex items-center space-x-3">
                {ICON_MAP.feeding}
                <div>
                  <p className="text-[10px] text-[#94A3B8] uppercase font-bold">Feeding</p>
                  <input 
                    type="text" 
                    className="text-sm border-none bg-transparent p-0 focus:ring-0 w-full text-white"
                    value={day.feeding}
                    onChange={(e) => {
                      const newSched = [...schedule];
                      newSched[idx].feeding = e.target.value;
                      onUpdate(newSched);
                    }}
                  />
                </div>
              </div>
              <div className="flex items-center space-x-3">
                {ICON_MAP.soothing}
                <div>
                  <p className="text-[10px] text-[#94A3B8] uppercase font-bold">Soothing</p>
                  <input 
                    type="text" 
                    className="text-sm border-none bg-transparent p-0 focus:ring-0 w-full text-white"
                    value={day.soothing}
                    onChange={(e) => {
                      const newSched = [...schedule];
                      newSched[idx].soothing = e.target.value;
                      onUpdate(newSched);
                    }}
                  />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => localStorage.getItem('lullaby_notifs') === 'true');
  const [isOnboarded, setIsOnboarded] = useState(() => localStorage.getItem('lullaby_onboarded') === 'true');
  const [parentNames, setParentNames] = useState<ParentNames>(() => {
    const saved = localStorage.getItem('lullaby_names');
    return saved ? JSON.parse(saved) : { a: 'Sarah', b: 'Alex' };
  });
  
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContacts>(() => {
    const saved = localStorage.getItem('lullaby_contacts');
    return saved ? JSON.parse(saved) : { emergencyServices: '911', pediatrician: '', partner: '' };
  });

  const [currentAlert, setCurrentAlert] = useState<string | null>(null);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const lastAlertedHour = useRef<number>(-1);

  const [schedule, setSchedule] = useState<NightSchedule[]>(() => {
    const saved = localStorage.getItem('lullaby_schedule');
    if (saved) return JSON.parse(saved);
    return DAYS.map((day, idx) => ({
      day,
      primary: idx % 2 === 0 ? 'Parent A' : 'Parent B',
      secondary: idx % 2 === 0 ? 'Parent B' : 'Parent A',
      earlyShift: idx % 2 === 0 ? 'Parent A' : 'Parent B',
      lateShift: idx % 2 === 0 ? 'Parent B' : 'Parent A',
      feeding: 'Bottles/Nursing',
      soothing: 'Rocking',
      recovery: 'Sleep until 8am',
      handoverNotes: ''
    }));
  });

  useEffect(() => {
    localStorage.setItem('lullaby_onboarded', String(isOnboarded));
    localStorage.setItem('lullaby_names', JSON.stringify(parentNames));
    localStorage.setItem('lullaby_schedule', JSON.stringify(schedule));
    localStorage.setItem('lullaby_notifs', String(notificationsEnabled));
    localStorage.setItem('lullaby_contacts', JSON.stringify(emergencyContacts));
  }, [isOnboarded, parentNames, schedule, notificationsEnabled, emergencyContacts]);

  const currentDayIndex = useMemo(() => (new Date().getDay() + 6) % 7, []); 
  const tonight = schedule[currentDayIndex];

  const updateTonight = (updated: NightSchedule) => {
    const newSched = [...schedule];
    newSched[currentDayIndex] = updated;
    setSchedule(newSched);
  };

  const logAction = (action: string) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newNote = tonight.handoverNotes ? `${tonight.handoverNotes}\n- ${time}: ${action}` : `- ${time}: ${action}`;
    updateTonight({ ...tonight, handoverNotes: newNote });
    playCalmChime();
    
    setCurrentAlert(`Success: ${action} logged.`);
    setTimeout(() => {
      setActiveTab('handover');
      setCurrentAlert(null);
    }, 800);
  };

  const completeOnboarding = (names: ParentNames) => {
    setParentNames(names);
    setIsOnboarded(true);
    playCalmChime();
  };

  useEffect(() => {
    if (!notificationsEnabled || !isOnboarded) return;
    const checkTime = () => {
      const now = new Date();
      const hour = now.getHours();
      const minutes = now.getMinutes();
      if (minutes === 0 && hour !== lastAlertedHour.current) {
        const getDisplayName = (p: Parent) => p === 'Parent A' ? parentNames.a : parentNames.b;
        if (hour === 21) triggerAlert(`Early shift starting: ${getDisplayName(tonight.earlyShift)}'s turn.`);
        else if (hour === 1) triggerAlert(`Handover: ${getDisplayName(tonight.lateShift)}'s shift begins.`);
        else if (hour === 5) triggerAlert(`Night shifts complete. Time for recovery!`);
        lastAlertedHour.current = hour;
      }
    };
    const triggerAlert = (msg: string) => {
      setCurrentAlert(msg);
      playCalmChime();
      setTimeout(() => setCurrentAlert(null), 10000);
    };
    const interval = setInterval(checkTime, 1000 * 30);
    return () => clearInterval(interval);
  }, [notificationsEnabled, tonight, isOnboarded, parentNames]);

  if (!isOnboarded) return <OnboardingView onComplete={completeOnboarding} />;

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col relative shadow-xl overflow-hidden bg-[#0E1510] selection:bg-[#2ECC71]/30">
      <EmergencyModal 
        isOpen={emergencyOpen} 
        onClose={() => setEmergencyOpen(false)} 
        partnerName={parentNames.b} 
        contacts={emergencyContacts}
      />
      {currentAlert && (
        <div className="fixed top-6 left-6 right-6 z-[60] animate-in slide-in-from-top-full duration-500">
          <div className="bg-[#1A241D] text-white p-4 rounded-3xl shadow-2xl flex items-center space-x-3 border border-[#2ECC71]/30 backdrop-blur-md">
            <div className="p-2 bg-[#2ECC71] rounded-full">
              <Bell size={18} className="text-[#0E1510]" />
            </div>
            <p className="text-sm font-medium leading-tight flex-1">{currentAlert}</p>
            <button onClick={() => setCurrentAlert(null)} className="text-white/50 text-xs px-2 py-1">Dismiss</button>
          </div>
        </div>
      )}
      <div className="h-4 w-full" />
      <main className="flex-1 px-6 overflow-y-auto pt-8">
        {activeTab === 'today' && (
          <TodayView 
            schedule={tonight} 
            onUpdate={updateTonight} 
            notificationsEnabled={notificationsEnabled}
            setNotificationsEnabled={setNotificationsEnabled}
            onOpenHandover={() => setActiveTab('handover')}
            names={parentNames}
            onOpenEmergency={() => setEmergencyOpen(true)}
            onLogAction={logAction}
          />
        )}
        {activeTab === 'schedule' && <ScheduleView schedule={schedule} onUpdate={setSchedule} names={parentNames} />}
        {activeTab === 'handover' && <HandoverView schedule={tonight} onUpdate={updateTonight} names={parentNames} />}
        {activeTab === 'support' && (
            <div className="animate-in fade-in duration-500 space-y-8 pb-32">
              <header className="mb-6 flex justify-between items-center">
                <h1 className="text-3xl font-serif text-white mb-1">Team Support</h1>
                <button onClick={() => setEmergencyOpen(true)} className="text-red-400 p-2 hover:bg-red-500/10 rounded-full transition-colors">
                  <AlertCircle size={22} />
                </button>
              </header>

              <Card className="bg-[#2ECC71]/5 border-[#2ECC71]/10">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-[#2ECC71]/10 rounded-2xl"><Heart size={20} className="text-[#2ECC71]" /></div>
                  <p className="text-sm leading-relaxed text-[#94A3B8]">{KINDNESS_PROMPTS[Math.floor(Date.now() / 86400000) % KINDNESS_PROMPTS.length]}</p>
                </div>
              </Card>

              {/* Emergency Setup Card */}
              <Card className="bg-[#1A241D] border-white/10">
                <div className="flex items-center space-x-3 mb-6">
                   <div className="p-2 bg-red-500/10 rounded-xl">
                      <Phone size={20} className="text-red-400" />
                   </div>
                   <div>
                      <h2 className="font-semibold text-white">Contact Setup</h2>
                      <p className="text-[10px] text-[#94A3B8] uppercase tracking-wider">Crisis Recovery Numbers</p>
                   </div>
                </div>
                
                <div className="space-y-4">
                   <div className="space-y-1.5">
                      <label className="text-[10px] text-[#94A3B8] font-bold uppercase ml-1">Emergency Services</label>
                      <input 
                        type="tel"
                        value={emergencyContacts.emergencyServices}
                        onChange={(e) => setEmergencyContacts({...emergencyContacts, emergencyServices: e.target.value})}
                        placeholder="911, 999, or local SOS"
                        className="w-full bg-[#0E1510] border border-white/5 rounded-2xl p-4 text-sm text-white focus:ring-1 focus:ring-red-400 outline-none"
                      />
                   </div>
                   <div className="space-y-1.5">
                      <label className="text-[10px] text-[#94A3B8] font-bold uppercase ml-1">Pediatrician Number</label>
                      <input 
                        type="tel"
                        value={emergencyContacts.pediatrician}
                        onChange={(e) => setEmergencyContacts({...emergencyContacts, pediatrician: e.target.value})}
                        placeholder="Doctor's office number"
                        className="w-full bg-[#0E1510] border border-white/5 rounded-2xl p-4 text-sm text-white focus:ring-1 focus:ring-[#2ECC71] outline-none"
                      />
                   </div>
                   <div className="space-y-1.5">
                      <label className="text-[10px] text-[#94A3B8] font-bold uppercase ml-1">{parentNames.b}'s Mobile</label>
                      <input 
                        type="tel"
                        value={emergencyContacts.partner}
                        onChange={(e) => setEmergencyContacts({...emergencyContacts, partner: e.target.value})}
                        placeholder="Partner's direct line"
                        className="w-full bg-[#0E1510] border border-white/5 rounded-2xl p-4 text-sm text-white focus:ring-1 focus:ring-[#2ECC71] outline-none"
                      />
                   </div>
                </div>
                <div className="mt-6 p-4 bg-white/5 rounded-2xl flex items-start space-x-3">
                   <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                   <p className="text-[10px] text-[#94A3B8] leading-relaxed italic">
                     These numbers will be available in the "Emergency Help" menu for one-tap calling during difficult moments.
                   </p>
                </div>
              </Card>

              <Card className="bg-[#1A241D] border-none relative overflow-hidden">
                <Sparkles className="absolute -right-4 -top-4 text-[#2ECC71]/10 w-24 h-24" />
                <div className="relative z-10">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-[#2ECC71] mb-2">A Gentle Thought</p>
                  <p className="font-serif italic text-xl text-white">"{AFFIRMATIONS[Math.floor(Date.now() / 86400000) % AFFIRMATIONS.length]}"</p>
                </div>
              </Card>

              <div className="p-6 bg-[#151E18] rounded-[32px] border border-white/5">
                <h3 className="text-sm font-bold text-white mb-4">Reset App State</h3>
                <button 
                  onClick={() => { if (confirm("Clear all data?")) { localStorage.clear(); window.location.reload(); } }}
                  className="text-red-400 text-xs font-bold uppercase tracking-widest border border-red-400/30 px-6 py-3 rounded-full hover:bg-red-400/10"
                >Clear All Data</button>
              </div>
            </div>
        )}
      </main>
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto px-6 py-4 flex items-center justify-between z-50 rounded-t-[40px] shadow-2xl bg-[#0E1510]/95 backdrop-blur-xl border-t border-white/5 pb-8">
        <TabButton active={activeTab === 'today'} icon={Moon} label="Today" onClick={() => setActiveTab('today')} />
        <TabButton active={activeTab === 'schedule'} icon={Calendar} label="Plan" onClick={() => setActiveTab('schedule')} />
        <TabButton active={activeTab === 'handover'} icon={ArrowRightLeft} label="Notes" onClick={() => setActiveTab('handover')} />
        <TabButton active={activeTab === 'support'} icon={Heart} label="Team" onClick={() => setActiveTab('support')} />
      </nav>
    </div>
  );
}
