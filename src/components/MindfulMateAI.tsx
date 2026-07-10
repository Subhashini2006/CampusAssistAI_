import React, { useState, useEffect, useRef } from 'react';
import { 
  Brain, Send, Sparkles, Smile, BookOpen, Clock, Play, Pause, RotateCcw, 
  Calendar, CheckSquare, Plus, Trash2, Edit2, AlertCircle, RefreshCw, 
  ArrowRight, Heart, Activity, Check, Volume2, Info, ChevronRight, MessageSquare, ListTodo, FileText, User, Bell, Sun, Moon
} from 'lucide-react';

interface MindfulMateAIProps {
  studentEmail: string;
  studentName: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedActions?: string[];
}

interface ChatThread {
  id: string;
  title: string;
  messages: ChatMessage[];
  lastUpdated: string;
}

interface MoodLog {
  id: string;
  date: string;
  mood: 'Anxious' | 'Sad' | 'Neutral' | 'Happy' | 'Excited';
  emoji: string;
  note: string;
}

interface StudyPlanItem {
  id: string;
  subject: string;
  topic: string;
  duration: number; // in mins
  date: string;
  completed: boolean;
}

interface MindfulJournal {
  id: string;
  title: string;
  content: string;
  date: string;
  moodAssociated?: string;
}

export default function MindfulMateAI({ studentEmail, studentName }: MindfulMateAIProps) {
  // Navigation tabs (local to MindfulMate)
  // 'home' maps to default view with chat/tools, 'history' for detailed chat log,
  // 'progress' for stats, 'calendar' for study planner, 'notes' for journal, 'reminders' for stress busters
  const [subView, setSubView] = useState<'home' | 'chat' | 'progress' | 'calendar' | 'notes' | 'reminders'>('home');
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');

  // --- PERSISTENT STATE LOGIC (localStorage with fallbacks) ---
  const [threads, setThreads] = useState<ChatThread[]>(() => {
    const saved = localStorage.getItem(`mindful_threads_${studentEmail}`);
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'initial-thread',
        title: 'Welcome Conversation',
        lastUpdated: new Date().toLocaleDateString(),
        messages: [
          {
            id: 'welcome',
            sender: 'assistant',
            text: `Hello **${studentName}**! 👋 Welcome to **MindfulMate AI** – your combined academic tutor and mental well-being companion.

I'm equipped to help you solve tough course problems, draft study schedules, explain concepts, OR provide CBT-grounded mindfulness techniques when exams get stressful.

*How can I support your mind and studies today?*`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            suggestedActions: ["Create a study plan", "Share a calming exercise", "Help with a study doubt"]
          }
        ]
      }
    ];
  });

  const [activeThreadId, setActiveThreadId] = useState<string>('initial-thread');
  const [inputText, setInputText] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Mood Logs
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>(() => {
    const saved = localStorage.getItem(`mindful_moods_${studentEmail}`);
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', date: '2026-07-01', mood: 'Neutral', emoji: '😐', note: 'Normal class day' },
      { id: '2', date: '2026-07-02', mood: 'Anxious', emoji: '😰', note: 'Worried about Networks mid-term' },
      { id: '3', date: '2026-07-03', mood: 'Happy', emoji: '😊', note: 'Completed DBMS assignment' }
    ];
  });

  // Current Mood chosen today
  const [selectedMood, setSelectedMood] = useState<'Anxious' | 'Sad' | 'Neutral' | 'Happy' | 'Excited' | null>(null);
  const [moodNoteInput, setMoodNoteInput] = useState('');

  // Study plans (customizable interactive planner)
  const [studyPlans, setStudyPlans] = useState<StudyPlanItem[]>(() => {
    const saved = localStorage.getItem(`mindful_study_${studentEmail}`);
    if (saved) return JSON.parse(saved);
    return [
      { id: 's1', subject: 'Computer Networks', topic: 'TCP/IP Flow Control & Congestion', duration: 45, date: '2026-07-04', completed: false },
      { id: 's2', subject: 'Database Management', topic: 'B+ Tree Indexing & Joins', duration: 30, date: '2026-07-04', completed: true },
      { id: 's3', subject: 'Theory of Computation', topic: 'Context-Free Grammars (CFGs)', duration: 60, date: '2026-07-05', completed: false }
    ];
  });

  const [newPlanSubject, setNewPlanSubject] = useState('');
  const [newPlanTopic, setNewPlanTopic] = useState('');
  const [newPlanDuration, setNewPlanDuration] = useState(30);

  // Journal notes (RAG-supporting academic journal)
  const [journals, setJournals] = useState<MindfulJournal[]>(() => {
    const saved = localStorage.getItem(`mindful_journal_${studentEmail}`);
    if (saved) return JSON.parse(saved);
    return [
      { id: 'j1', title: 'Reflections on Study Burnout', content: 'Lately I feel a bit overwhelmed in my third block of evening classes. Need to pace out my breaks using the Pomodoro timer more consistently.', date: '2026-07-03', moodAssociated: 'Neutral' }
    ];
  });

  const [journalTitle, setJournalTitle] = useState('');
  const [journalContent, setJournalContent] = useState('');

  // --- Interactive Tools State (Breathing & Timer) ---
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathingPhase, setBreathingPhase] = useState<'In' | 'Hold' | 'Out'>('In');
  const [breathingTimer, setBreathingTimer] = useState(4); // 4-4-4 seconds
  const [breathingCycleCount, setBreathingCycleCount] = useState(0);

  // Focus Timer state (Pomodoro 25/5)
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerType, setTimerType] = useState<'focus' | 'break'>('focus');

  // Affirmations library
  const affirmations = [
    "Your grades do not define your human worth. You are doing your genuine best.",
    "Stress is a passing storm; your resilience is permanent and deep-rooted.",
    "One conceptual brick at a time is how grand towers of learning are constructed.",
    "Breathe. Focus is a muscle that strengthens with patience, not force.",
    "You have solved tough academic blocks before. You will solve this one too."
  ];
  const [activeAffirmation, setActiveAffirmation] = useState(affirmations[0]);

  // Messages Scroll Ref
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem(`mindful_threads_${studentEmail}`, JSON.stringify(threads));
  }, [threads, studentEmail]);

  useEffect(() => {
    localStorage.setItem(`mindful_moods_${studentEmail}`, JSON.stringify(moodLogs));
  }, [moodLogs, studentEmail]);

  useEffect(() => {
    localStorage.setItem(`mindful_study_${studentEmail}`, JSON.stringify(studyPlans));
  }, [studyPlans, studentEmail]);

  useEffect(() => {
    localStorage.setItem(`mindful_journal_${studentEmail}`, JSON.stringify(journals));
  }, [journals, studentEmail]);

  // Scroll to bottom of active chat messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threads, activeThreadId, chatLoading]);

  // Breathing loop simulation
  useEffect(() => {
    let interval: any = null;
    if (isBreathing) {
      interval = setInterval(() => {
        setBreathingTimer(prev => {
          if (prev <= 1) {
            if (breathingPhase === 'In') {
              setBreathingPhase('Hold');
              return 4;
            } else if (breathingPhase === 'Hold') {
              setBreathingPhase('Out');
              return 4;
            } else {
              setBreathingPhase('In');
              setBreathingCycleCount(c => c + 1);
              return 4;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setBreathingTimer(4);
      setBreathingPhase('In');
    }
    return () => clearInterval(interval);
  }, [isBreathing, breathingPhase]);

  // Pomodoro countdown timer logic
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        if (timerSeconds === 0) {
          if (timerMinutes === 0) {
            // Timer complete!
            if (timerType === 'focus') {
              setTimerType('break');
              setTimerMinutes(5);
              alert("Focus Session Complete! 🎉 Time for a well-deserved 5-minute break.");
            } else {
              setTimerType('focus');
              setTimerMinutes(25);
              alert("Break Finished! 🧠 Ready to zone back in for your study block?");
            }
            setIsTimerRunning(false);
          } else {
            setTimerMinutes(timerMinutes - 1);
            setTimerSeconds(59);
          }
        } else {
          setTimerSeconds(timerSeconds - 1);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerMinutes, timerSeconds, timerType]);

  // Generate a new chat thread
  const handleNewChat = () => {
    const newId = `thread-${Date.now()}`;
    const newThread: ChatThread = {
      id: newId,
      title: 'New Conversational Assistant',
      lastUpdated: new Date().toLocaleDateString(),
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'assistant',
          text: `Hi ${studentName}! I am here to help you study smart and stay stress-free. Let me know what academic doubt or mental roadblock you would like to clear.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    };
    setThreads([newThread, ...threads]);
    setActiveThreadId(newId);
    setSubView('chat');
  };

  // Delete a chat thread
  const handleDeleteThread = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (threads.length <= 1) {
      alert("You need to keep at least one conversation thread.");
      return;
    }
    const filtered = threads.filter(t => t.id !== id);
    setThreads(filtered);
    if (activeThreadId === id) {
      setActiveThreadId(filtered[0].id);
    }
  };

  // Handle message sending
  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim() || chatLoading) return;

    if (!customText) setInputText('');

    const activeThread = threads.find(t => t.id === activeThreadId) || threads[0];
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...activeThread.messages, userMsg];
    
    // Quick local titles update based on first user query
    let newTitle = activeThread.title;
    if (activeThread.title === 'Welcome Conversation' || activeThread.title === 'New Conversational Assistant') {
      newTitle = textToSend.length > 28 ? textToSend.slice(0, 26) + "..." : textToSend;
    }

    setThreads(prev => prev.map(t => {
      if (t.id === activeThread.id) {
        return {
          ...t,
          title: newTitle,
          messages: updatedMessages,
          lastUpdated: new Date().toLocaleDateString()
        };
      }
      return t;
    }));

    setChatLoading(true);
    setSubView('chat');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `${textToSend} (Respond in a friendly, conversational academic + mindfulness coaching manner. Suggest practical time-boxing, coping steps, or accurate EAU technical notes where applicable.)`,
          history: updatedMessages.slice(-5).map(m => ({ sender: m.sender, text: m.text })),
          studentEmail
        })
      });

      if (!response.ok) {
        throw new Error("Failed to reach assistant server.");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedActions: [
          "Explain in simpler terms",
          "Give me a 3-question quiz on this",
          "Draft a 25-minute Pomodoro plan for this"
        ]
      };

      setThreads(prev => prev.map(t => {
        if (t.id === activeThread.id) {
          return {
            ...t,
            messages: [...updatedMessages, assistantMsg]
          };
        }
        return t;
      }));

    } catch (err: any) {
      console.warn("API Error, using empathetic well-being fallback answer.", err);
      // Fallback response with CBT guidelines
      const fallbackMsg: ChatMessage = {
        id: `assistant-fallback-${Date.now()}`,
        sender: 'assistant',
        text: `I understand that exam cycles and dense technical concepts can trigger strong anxiety spikes. I'm currently operating on EAU local safety protocol. Let's do this:

1. **Step Back**: Take a slow 4-second breath right now.
2. **Chunking**: Break this study doubt into three small conceptual fragments.
3. **Pomodoro blocks**: Focus on just the first fragment for 20 minutes with absolute presence.

*Would you like me to generate a mock practice quiz or structured study block to ease this preparation?*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedActions: ["Generate structured study block", "Take a breathing break", "Attempt a mini mock quiz"]
      };

      setThreads(prev => prev.map(t => {
        if (t.id === activeThread.id) {
          return {
            ...t,
            messages: [...updatedMessages, fallbackMsg]
          };
        }
        return t;
      }));
    } finally {
      setChatLoading(false);
    }
  };

  // Submit Mood logs
  const handleMoodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMood) return;

    const emojis = {
      Anxious: '😰',
      Sad: '😢',
      Neutral: '😐',
      Happy: '😊',
      Excited: '🤩'
    };

    const newLog: MoodLog = {
      id: `mood-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      mood: selectedMood,
      emoji: emojis[selectedMood],
      note: moodNoteInput.trim() || 'Felt fine, studying at EAU.'
    };

    setMoodLogs([newLog, ...moodLogs]);
    setMoodNoteInput('');
    setSelectedMood(null);
    alert("Mood recorded! Keeping your emotional statistics updated. Check out the 'Progress Statistics' tab!");
  };

  // Add Study Plan
  const handleAddStudyPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanSubject.trim() || !newPlanTopic.trim()) return;

    const newPlan: StudyPlanItem = {
      id: `plan-${Date.now()}`,
      subject: newPlanSubject,
      topic: newPlanTopic,
      duration: newPlanDuration,
      date: new Date().toISOString().split('T')[0],
      completed: false
    };

    setStudyPlans([newPlan, ...studyPlans]);
    setNewPlanSubject('');
    setNewPlanTopic('');
    setNewPlanDuration(30);
  };

  // Toggle Plan completion
  const handleTogglePlan = (id: string) => {
    setStudyPlans(studyPlans.map(p => p.id === id ? { ...p, completed: !p.completed } : p));
  };

  // Add Journal Notes
  const handleAddJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalTitle.trim() || !journalContent.trim()) return;

    const newJournal: MindfulJournal = {
      id: `journal-${Date.now()}`,
      title: journalTitle,
      content: journalContent,
      date: new Date().toLocaleDateString(),
      moodAssociated: 'Neutral'
    };

    setJournals([newJournal, ...journals]);
    setJournalTitle('');
    setJournalContent('');
  };

  // Delete Journal
  const handleDeleteJournal = (id: string) => {
    setJournals(journals.filter(j => j.id !== id));
  };

  // Trigger Action Prompts instantly
  const triggerQuickPrompt = (promptType: string) => {
    let text = "";
    if (promptType === 'explain') {
      text = "Can you explain the difference between TCP congestion control and flow control in a simple, relaxing format?";
    } else if (promptType === 'doubt') {
      text = "Help me solve this database normalization doubt: Why is 3NF preferred over BCNF in standard production database schemas?";
    } else if (promptType === 'quiz') {
      text = "Generate an interactive 3-question MCQ quiz on computer networking protocols.";
    } else if (promptType === 'summarize') {
      text = "Can you summarize key methods to reduce study anxiety and retain formula sheets?";
    } else if (promptType === 'study_plan') {
      text = "Draft a 5-day academic study plan for my upcoming Computer Networks mid-term exam.";
    } else if (promptType === 'calm') {
      text = "Give me a relaxing breathing walkthrough and positive affirmation to help lower my exam stress.";
    }

    if (text) {
      handleSendMessage(text);
    }
  };

  // Calculate task statistics
  const completedTasks = studyPlans.filter(p => p.completed).length;
  const totalTasks = studyPlans.length;
  const taskCompletionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div 
      id="mindful-companion-root" 
      className={`min-h-[82vh] rounded-3xl overflow-hidden border border-[#172544] flex flex-col lg:flex-row transition-colors duration-300 ${
        themeMode === 'dark' ? 'bg-[#060c1c] text-slate-100' : 'bg-slate-50 text-slate-800 border-slate-200'
      }`}
    >
      
      {/* ========================================================================= */}
      {/* SIDEBAR NAVIGATION (Matching ChatGPT-style Layout in mock) */}
      {/* ========================================================================= */}
      <div className={`lg:w-72 shrink-0 p-4 flex flex-col justify-between border-r transition-all duration-300 ${
        themeMode === 'dark' ? 'bg-[#091225] border-[#131d35]' : 'bg-slate-100 border-slate-200'
      }`}>
        <div className="space-y-6">
          
          {/* Logo Brand Header */}
          <div className="flex items-center gap-3 px-1.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/10">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="text-sm font-black tracking-tight flex items-center gap-1">
                MindfulMate <span className="text-indigo-400 font-extrabold text-xs bg-indigo-500/10 px-1.5 py-0.5 rounded-md">AI</span>
              </h4>
              <p className="text-[10px] text-slate-400 font-medium">Your companion for mind & exams</p>
            </div>
          </div>

          {/* Action Trigger - New Chat */}
          <button
            onClick={handleNewChat}
            className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-indigo-600 hover:bg-indigo-500 text-white transition flex items-center justify-center gap-2 shadow-md cursor-pointer hover:shadow-indigo-500/10"
          >
            <Plus className="w-4 h-4" />
            New Chat Session
          </button>

          {/* Navigation Links (Matching Mockups) */}
          <div className="space-y-1 pt-1">
            {[
              { id: 'home', label: 'Companion Dashboard', icon: <Heart className="w-4 h-4 text-emerald-400" /> },
              { id: 'chat', label: 'Active Chat Workspace', icon: <MessageSquare className="w-4 h-4 text-indigo-400" /> },
              { id: 'progress', label: 'Progress Statistics', icon: <Activity className="w-4 h-4 text-pink-400" /> },
              { id: 'calendar', label: 'Study Goal Planner', icon: <Calendar className="w-4 h-4 text-amber-400" /> },
              { id: 'notes', label: 'Mental Focus Journal', icon: <FileText className="w-4 h-4 text-teal-400" /> },
              { id: 'reminders', label: 'Stress Busters Feed', icon: <ListTodo className="w-4 h-4 text-cyan-400" /> }
            ].map((link) => (
              <button
                key={link.id}
                onClick={() => setSubView(link.id as any)}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center gap-3 transition cursor-pointer ${
                  subView === link.id 
                    ? themeMode === 'dark' ? 'bg-[#15203a] text-white' : 'bg-slate-200 text-slate-900' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-500/5'
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
              </button>
            ))}
          </div>

          {/* Chat History Block (Matching Mockups) */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <span className="text-[10px] text-slate-500 uppercase font-black tracking-wider px-2 block">Chat History</span>
            <div className="space-y-1 max-h-40 overflow-y-auto pr-1 scrollbar-none">
              {threads.map((t) => (
                <div
                  key={t.id}
                  onClick={() => {
                    setActiveThreadId(t.id);
                    setSubView('chat');
                  }}
                  className={`group p-2 rounded-xl text-[11px] font-semibold flex items-center justify-between cursor-pointer transition ${
                    activeThreadId === t.id 
                      ? themeMode === 'dark' ? 'bg-[#15203a] text-slate-200' : 'bg-slate-200 text-slate-900'
                      : 'text-slate-400 hover:text-white hover:bg-slate-500/5'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{t.title}</span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteThread(t.id, e)}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Sidebar: Statistics & Goal Progress */}
        <div className="space-y-4 pt-4 border-t border-slate-800">
          
          <div className="p-3 bg-indigo-950/20 rounded-2xl border border-indigo-500/10 space-y-2.5">
            <div className="flex justify-between items-center text-[10px] font-bold text-slate-300">
              <span className="flex items-center gap-1 uppercase tracking-wider">
                <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                Daily Study Goal
              </span>
              <span>{taskCompletionPercentage}%</span>
            </div>
            
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-400 h-full transition-all duration-500"
                style={{ width: `${taskCompletionPercentage}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400">
              {completedTasks} of {totalTasks} syllabus tasks completed today
            </p>
          </div>

          {/* Theme mode indicator */}
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
            <span className="capitalize">Theme Mode</span>
            <div className="px-2.5 py-1 bg-[#15203a] text-indigo-400 border border-indigo-500/20 text-[10px] rounded-lg font-black tracking-wider uppercase">
              Dark Premium
            </div>
          </div>

        </div>

      </div>

      {/* ========================================================================= */}
      {/* MAIN VIEWPORT PANELS */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-h-[500px]">
        
        {/* Top Control Header Bar */}
        <header className={`p-4 border-b flex items-center justify-between shrink-0 ${
          themeMode === 'dark' ? 'bg-[#080f22] border-[#131d35]' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Screen :</span>
            <span className="text-xs font-black text-indigo-400 uppercase tracking-wider">{subView}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Advisor Connected
            </div>
          </div>
        </header>

        {/* STAGE CONTAINER */}
        <div className="flex-1 p-4 md:p-6 overflow-y-auto">
          
          {/* 1. COMPANION DASHBOARD OVERVIEW */}
          {subView === 'home' && (
            <div className="space-y-6">
              
              {/* Top Banner */}
              <div className="bg-gradient-to-r from-indigo-950 via-purple-950 to-indigo-950 border border-indigo-500/10 p-6 md:p-8 rounded-3xl text-white relative overflow-hidden shadow-lg">
                <div className="relative z-10 max-w-xl space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    Double Action Module
                  </div>
                  <h3 className="text-xl md:text-2xl font-black tracking-tight leading-snug">
                    Study Sharp, Breathe Slow.
                  </h3>
                  <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                    Hello **{studentName}**! I'm your AI companion. I provide immediate cognitive study relief, Pomodoro task management, and deep concept tutorials in one unified panel.
                  </p>
                </div>
                {/* Visual background decor */}
                <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none translate-x-12 -translate-y-12" />
              </div>

              {/* THREE COLUMN GRID: Stress Management Tools, Academic Help Prompts, Interactive Widgets */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                
                {/* LEFT: Interactive Breathing & Pomodoro Widgets */}
                <div className="xl:col-span-4 space-y-6">
                  
                  {/* Dynamic Mood Check-in */}
                  <div className={`p-5 rounded-3xl border shadow-sm ${
                    themeMode === 'dark' ? 'bg-[#0d1527] border-[#172544]' : 'bg-white border-slate-200'
                  }`}>
                    <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                      <Smile className="w-4 h-4 text-pink-400" />
                      Mood Tracker check-in
                    </h5>

                    <form onSubmit={handleMoodSubmit} className="space-y-4">
                      <div className="flex justify-between items-center gap-1">
                        {(['Anxious', 'Sad', 'Neutral', 'Happy', 'Excited'] as const).map((m) => {
                          const ems = { Anxious: '😰', Sad: '😢', Neutral: '😐', Happy: '😊', Excited: '🤩' };
                          const colors = {
                            Anxious: 'border-amber-400 bg-amber-400/10 text-amber-400',
                            Sad: 'border-blue-400 bg-blue-400/10 text-blue-400',
                            Neutral: 'border-slate-400 bg-slate-400/10 text-slate-300',
                            Happy: 'border-emerald-400 bg-emerald-400/10 text-emerald-400',
                            Excited: 'border-pink-400 bg-pink-400/10 text-pink-400'
                          };
                          const isActive = selectedMood === m;

                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setSelectedMood(m)}
                              className={`w-11 h-11 rounded-xl text-lg flex items-center justify-center border transition-all duration-200 hover:scale-110 cursor-pointer ${
                                isActive ? colors[m] : 'border-slate-800 bg-slate-900/40 text-slate-500'
                              }`}
                              title={m}
                            >
                              {ems[m]}
                            </button>
                          );
                        })}
                      </div>

                      {selectedMood && (
                        <div className="space-y-2.5 animate-fade-in">
                          <input
                            type="text"
                            value={moodNoteInput}
                            onChange={(e) => setMoodNoteInput(e.target.value)}
                            placeholder="Add brief context (e.g. 'Stressed about CS23 midterm')"
                            className="w-full px-3 py-2.5 text-xs bg-[#111928] border border-[#1f2a37] rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white placeholder-slate-600"
                          />
                          <button
                            type="submit"
                            className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                          >
                            Save Log History
                          </button>
                        </div>
                      )}
                    </form>
                  </div>

                  {/* Breathing Exercise Ring */}
                  <div className={`p-5 rounded-3xl border shadow-sm text-center relative overflow-hidden ${
                    themeMode === 'dark' ? 'bg-[#0d1527] border-[#172544]' : 'bg-white border-slate-200'
                  }`}>
                    <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 text-left mb-3 flex items-center gap-2">
                      <Heart className="w-4 h-4 text-red-400" />
                      Guided Breathing Break (4-4-4)
                    </h5>

                    <div className="py-6 flex flex-col items-center justify-center gap-4">
                      {/* Breathing Expanding Ring Visualizer */}
                      <div className="relative flex items-center justify-center">
                        <div 
                          className={`w-28 h-28 rounded-full flex flex-col items-center justify-center border-4 border-indigo-500/20 bg-indigo-500/5 transition-all duration-1000 ${
                            isBreathing && breathingPhase === 'In' ? 'scale-125 bg-indigo-500/15 border-indigo-400/50' : 
                            isBreathing && breathingPhase === 'Out' ? 'scale-90 bg-slate-900/10' : 'scale-100'
                          }`}
                        >
                          <span className="text-xs font-black text-indigo-400 uppercase tracking-widest">{breathingPhase}</span>
                          {isBreathing && <span className="text-2xl font-black mt-1 text-white">{breathingTimer}s</span>}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-slate-300">
                          {isBreathing ? "Follow the expanding circle. Deep, slow, rhythmic..." : "Press Play to start stress reduction cycle"}
                        </p>
                        {isBreathing && (
                          <span className="text-[10px] text-slate-500 font-bold block">
                            Completed Cycles: {breathingCycleCount}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => setIsBreathing(!isBreathing)}
                        className={`px-6 py-2 rounded-xl text-xs font-bold text-white transition cursor-pointer flex items-center gap-1.5 ${
                          isBreathing ? 'bg-amber-600 hover:bg-amber-500' : 'bg-indigo-600 hover:bg-indigo-500'
                        }`}
                      >
                        {isBreathing ? (
                          <>
                            <Pause className="w-3.5 h-3.5" /> Stop Session
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" /> Start Breathing Guide
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                </div>

                {/* MIDDLE: Focus Timer & Course Prompts */}
                <div className="xl:col-span-5 space-y-6">
                  
                  {/* Interactive Pomodoro Focus Timer */}
                  <div className={`p-5 rounded-3xl border shadow-sm relative overflow-hidden ${
                    themeMode === 'dark' ? 'bg-[#0d1527] border-[#172544]' : 'bg-white border-slate-200'
                  }`}>
                    <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
                        Pomodoro Study Focus Block
                      </span>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                        timerType === 'focus' ? 'bg-indigo-500/25 text-indigo-400' : 'bg-emerald-500/25 text-emerald-400'
                      }`}>
                        {timerType === 'focus' ? 'Focus Block' : 'Relax Break'}
                      </span>
                    </h5>

                    <div className="flex flex-col items-center justify-center py-6 gap-4">
                      <div className="text-5xl font-black text-white font-mono tracking-wider">
                        {String(timerMinutes).padStart(2, '0')}:{String(timerSeconds).padStart(2, '0')}
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => setIsTimerRunning(!isTimerRunning)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition flex items-center gap-1.5 cursor-pointer ${
                            isTimerRunning ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'
                          }`}
                        >
                          {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          {isTimerRunning ? 'Pause Session' : 'Start Focus'}
                        </button>

                        <button
                          onClick={() => {
                            setIsTimerRunning(false);
                            setTimerMinutes(timerType === 'focus' ? 25 : 5);
                            setTimerSeconds(0);
                          }}
                          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition cursor-pointer"
                          title="Reset Clock"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-[11px] text-slate-400 text-center max-w-xs leading-normal">
                        Boost attention span by working deeply with zero tabs open, followed by a 5 min breathing recovery.
                      </p>
                    </div>
                  </div>

                  {/* Recommended Academic Tools Quick triggers */}
                  <div className={`p-5 rounded-3xl border shadow-sm ${
                    themeMode === 'dark' ? 'bg-[#0d1527] border-[#172544]' : 'bg-white border-slate-200'
                  }`}>
                    <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-400" />
                      Academic Tutoring Triggers
                    </h5>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {[
                        { id: 'explain', title: 'Explain a Topic', desc: 'Break down complex course notes', icon: <BookOpen className="w-4 h-4 text-blue-400" /> },
                        { id: 'doubt', title: 'Solve a Doubt', desc: 'Ask tough questions or algorithms', icon: <AlertCircle className="w-4 h-4 text-red-400" /> },
                        { id: 'quiz', title: 'Generate Practice Quiz', desc: 'Self test before exams', icon: <CheckSquare className="w-4 h-4 text-emerald-400" /> },
                        { id: 'study_plan', title: 'Create Study Plan', desc: 'Schedule time efficiently', icon: <Calendar className="w-4 h-4 text-amber-400" /> }
                      ].map((tool) => (
                        <button
                          key={tool.id}
                          onClick={() => triggerQuickPrompt(tool.id)}
                          className="p-3 bg-slate-900/40 hover:bg-slate-800 border border-slate-800/60 rounded-2xl text-left transition hover:scale-[1.01] hover:border-slate-700 cursor-pointer space-y-1"
                        >
                          <div className="flex items-center gap-2">
                            {tool.icon}
                            <span className="text-xs font-bold text-white leading-none">{tool.title}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-normal">{tool.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* RIGHT: Affirmation, Goals Overview */}
                <div className="xl:col-span-3 space-y-6">
                  
                  {/* Positive Affirmations Generator */}
                  <div className="p-5 rounded-3xl bg-gradient-to-br from-indigo-950/45 to-purple-950/45 border border-indigo-500/10 shadow-sm relative overflow-hidden space-y-4">
                    <h5 className="text-xs font-extrabold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
                      <Heart className="w-4 h-4 text-pink-400 animate-pulse" />
                      Empathetic Affirmation
                    </h5>

                    <p className="text-xs text-slate-200 italic font-medium leading-relaxed">
                      "{activeAffirmation}"
                    </p>

                    <button
                      onClick={() => {
                        const randomIdx = Math.floor(Math.random() * affirmations.length);
                        setActiveAffirmation(affirmations[randomIdx]);
                      }}
                      className="text-[11px] text-indigo-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      Draw Another Affirmation <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Daily Inspirational Quote Card */}
                  <div className={`p-5 rounded-3xl border shadow-sm relative overflow-hidden ${
                    themeMode === 'dark' ? 'bg-[#0d1527] border-[#172544]' : 'bg-white border-slate-200'
                  }`}>
                    <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">Quote of the Day</h5>
                    <p className="text-xs font-black text-white italic leading-relaxed">
                      "Small steps every day lead to big changes. Keep going, you've got this! 💪"
                    </p>
                    <p className="text-[10px] text-slate-400 mt-2 text-right">— MindfulMate Advisor</p>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* 2. CHAT WORKSPACE (ChatGPT style) */}
          {subView === 'chat' && (
            <div className={`rounded-3xl border flex flex-col h-[70vh] relative ${
              themeMode === 'dark' ? 'bg-[#0a1122] border-[#131d35]' : 'bg-white border-slate-200'
            }`}>
              
              {/* Messages viewport */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {threads.find(t => t.id === activeThreadId)?.messages.map((m) => {
                  const isAssistant = m.sender === 'assistant';

                  return (
                    <div 
                      key={m.id} 
                      className={`flex gap-3.5 max-w-3xl ${isAssistant ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
                    >
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-xs font-extrabold ${
                        isAssistant ? 'bg-indigo-600 text-white' : 'bg-emerald-600 text-white'
                      }`}>
                        {isAssistant ? <Brain className="w-4 h-4" /> : <User className="w-4 h-4" />}
                      </div>

                      {/* Content bubble */}
                      <div className="space-y-3">
                        <div className={`p-4 rounded-3xl text-xs leading-relaxed shadow-xs ${
                          isAssistant 
                            ? themeMode === 'dark' ? 'bg-[#101a30] text-slate-200' : 'bg-slate-100 text-slate-800'
                            : 'bg-indigo-600 text-white'
                        }`}>
                          <p className="whitespace-pre-line">{m.text}</p>
                        </div>

                        {/* Suggested actions block */}
                        {isAssistant && m.suggestedActions && m.suggestedActions.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {m.suggestedActions.map((act, i) => (
                              <button
                                key={i}
                                onClick={() => handleSendMessage(act)}
                                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition hover:scale-[1.01] cursor-pointer ${
                                  themeMode === 'dark' ? 'bg-slate-900 border border-slate-800 text-indigo-400 hover:bg-slate-800' : 'bg-white border border-slate-200 text-indigo-600 hover:bg-slate-50'
                                }`}
                              >
                                {act}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {chatLoading && (
                  <div className="flex gap-3.5 max-w-3xl mr-auto animate-pulse">
                    <div className="w-8 h-8 rounded-xl bg-indigo-900 flex items-center justify-center text-white">
                      <Brain className="w-4 h-4" />
                    </div>
                    <div className="p-4 bg-slate-900 rounded-3xl text-xs text-slate-400 font-bold flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                      MindfulMate is formulating reasoning path...
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Suggestions floating row at the bottom */}
              <div className="px-4 py-2 flex items-center gap-1.5 overflow-x-auto border-t border-slate-800 scrollbar-none shrink-0">
                <span className="text-[9px] text-slate-500 uppercase font-black shrink-0 tracking-wider">Quick Prompts:</span>
                <button onClick={() => triggerQuickPrompt('explain')} className="px-2.5 py-1 bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg text-[10px] font-semibold transition shrink-0 border border-slate-800">Explain TCP Control</button>
                <button onClick={() => triggerQuickPrompt('doubt')} className="px-2.5 py-1 bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg text-[10px] font-semibold transition shrink-0 border border-slate-800">Why prefer 3NF?</button>
                <button onClick={() => triggerQuickPrompt('quiz')} className="px-2.5 py-1 bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg text-[10px] font-semibold transition shrink-0 border border-slate-800">Generate MCQ Test</button>
                <button onClick={() => triggerQuickPrompt('summarize')} className="px-2.5 py-1 bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg text-[10px] font-semibold transition shrink-0 border border-slate-800">Anxiety relief steps</button>
              </div>

              {/* Input container */}
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                className={`p-4 border-t flex items-center gap-2 shrink-0 ${
                  themeMode === 'dark' ? 'bg-[#080f22] border-[#131d35]' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask MindfulMate AI (e.g. explain TCP congestion or help with stress)..."
                  className="flex-1 px-4 py-3 text-xs bg-[#111928] border border-[#1f2a37] rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white placeholder-slate-500"
                />
                <button
                  type="submit"
                  disabled={chatLoading}
                  className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition cursor-pointer disabled:bg-slate-800"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

            </div>
          )}

          {/* 3. PROGRESS STATISTICS */}
          {subView === 'progress' && (
            <div className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`p-5 rounded-3xl border shadow-sm ${
                  themeMode === 'dark' ? 'bg-[#0d1527] border-[#172544]' : 'bg-white border-slate-200'
                }`}>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Mood logs saved</div>
                  <div className="text-3xl font-black text-indigo-400 mt-1">{moodLogs.length} logs</div>
                  <p className="text-[10px] text-slate-500 mt-2">Helping map trends and study focus cycles.</p>
                </div>

                <div className={`p-5 rounded-3xl border shadow-sm ${
                  themeMode === 'dark' ? 'bg-[#0d1527] border-[#172544]' : 'bg-white border-slate-200'
                }`}>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Study sessions recorded</div>
                  <div className="text-3xl font-black text-emerald-400 mt-1">{studyPlans.length} plans</div>
                  <p className="text-[10px] text-slate-500 mt-2">Active syllabus topic items listed.</p>
                </div>

                <div className={`p-5 rounded-3xl border shadow-sm ${
                  themeMode === 'dark' ? 'bg-[#0d1527] border-[#172544]' : 'bg-white border-slate-200'
                }`}>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Journal reflections writeup</div>
                  <div className="text-3xl font-black text-pink-400 mt-1">{journals.length} items</div>
                  <p className="text-[10px] text-slate-500 mt-2">Private self well-being log records.</p>
                </div>
              </div>

              {/* Mood History list */}
              <div className={`p-5 rounded-3xl border shadow-sm ${
                themeMode === 'dark' ? 'bg-[#0d1527] border-[#172544]' : 'bg-white border-slate-200'
              }`}>
                <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider mb-4">Mood History logs</h4>
                <div className="space-y-3">
                  {moodLogs.map((log) => (
                    <div key={log.id} className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 flex justify-between items-center">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-base">{log.emoji}</span>
                          <span className="text-xs font-bold text-white">{log.mood}</span>
                          <span className="text-[10px] text-slate-500 font-mono">{log.date}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 leading-normal">"{log.note}"</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* 4. STUDY GOAL PLANNER */}
          {subView === 'calendar' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Form to add plan */}
              <div className={`lg:col-span-1 p-5 rounded-3xl border shadow-sm h-fit ${
                themeMode === 'dark' ? 'bg-[#0d1527] border-[#172544]' : 'bg-white border-slate-200'
              }`}>
                <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider mb-4">Add Study Block Goal</h4>
                <form onSubmit={handleAddStudyPlan} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 uppercase font-bold">Course / Subject</label>
                    <input
                      type="text"
                      value={newPlanSubject}
                      onChange={(e) => setNewPlanSubject(e.target.value)}
                      placeholder="e.g. Computer Networks"
                      className="w-full px-3 py-2.5 text-xs bg-[#111928] border border-[#1f2a37] rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white placeholder-slate-600"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 uppercase font-bold">Topic Description</label>
                    <input
                      type="text"
                      value={newPlanTopic}
                      onChange={(e) => setNewPlanTopic(e.target.value)}
                      placeholder="e.g. TCP Slow Start Handshake"
                      className="w-full px-3 py-2.5 text-xs bg-[#111928] border border-[#1f2a37] rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white placeholder-slate-600"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 uppercase font-bold">Planned Duration (mins)</label>
                    <select
                      value={newPlanDuration}
                      onChange={(e) => setNewPlanDuration(parseInt(e.target.value))}
                      className="w-full px-3 py-2.5 text-xs bg-[#111928] border border-[#1f2a37] rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white"
                    >
                      <option value={15}>15 mins</option>
                      <option value={30}>30 mins</option>
                      <option value={45}>45 mins</option>
                      <option value={60}>60 mins</option>
                      <option value={90}>90 mins</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition cursor-pointer"
                  >
                    Add Syllabus Goal
                  </button>
                </form>
              </div>

              {/* Study blocks list */}
              <div className={`lg:col-span-2 p-5 rounded-3xl border shadow-sm ${
                themeMode === 'dark' ? 'bg-[#0d1527] border-[#172544]' : 'bg-white border-slate-200'
              }`}>
                <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider mb-4">Study Block Goals Queue</h4>
                <div className="space-y-3">
                  {studyPlans.map((plan) => (
                    <div 
                      key={plan.id}
                      onClick={() => handleTogglePlan(plan.id)}
                      className={`p-4 rounded-xl border transition cursor-pointer flex justify-between items-center ${
                        plan.completed 
                          ? 'bg-slate-900/40 border-slate-800 line-through text-slate-500' 
                          : 'bg-slate-900/85 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${plan.completed ? 'bg-slate-500' : 'bg-indigo-400'}`}></span>
                          <span className="text-xs font-bold text-white">{plan.subject}</span>
                          <span className="text-[10px] text-slate-500">{plan.duration} mins</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">{plan.topic}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {plan.completed ? (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 text-[9px] font-bold uppercase">Done</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 text-[9px] font-bold uppercase">Active</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* 5. MENTAL FOCUS JOURNAL */}
          {subView === 'notes' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Add Note Form */}
              <div className={`lg:col-span-1 p-5 rounded-3xl border shadow-sm h-fit ${
                themeMode === 'dark' ? 'bg-[#0d1527] border-[#172544]' : 'bg-white border-slate-200'
              }`}>
                <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider mb-4">Write Journal reflection</h4>
                <form onSubmit={handleAddJournal} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 uppercase font-bold">Reflection Title</label>
                    <input
                      type="text"
                      value={journalTitle}
                      onChange={(e) => setJournalTitle(e.target.value)}
                      placeholder="e.g. Dealing with Database Normalization stress"
                      className="w-full px-3 py-2.5 text-xs bg-[#111928] border border-[#1f2a37] rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white placeholder-slate-600"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 uppercase font-bold">Write content snippet</label>
                    <textarea
                      value={journalContent}
                      onChange={(e) => setJournalContent(e.target.value)}
                      placeholder="Share your thoughts. Writing down feelings decreases cortisol..."
                      rows={5}
                      className="w-full px-3 py-2.5 text-xs bg-[#111928] border border-[#1f2a37] rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white placeholder-slate-600 resize-none"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition cursor-pointer"
                  >
                    Save Reflection Entry
                  </button>
                </form>
              </div>

              {/* Journal Grid */}
              <div className="lg:col-span-2 space-y-4">
                <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider">Your Journal Entries</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {journals.map((journal) => (
                    <div key={journal.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800/80 space-y-3 flex flex-col justify-between shadow-xs">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <h5 className="text-xs font-black text-white leading-normal">{journal.title}</h5>
                          <span className="text-[9px] text-slate-500 font-mono font-bold shrink-0">{journal.date}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          {journal.content}
                        </p>
                      </div>

                      <button
                        onClick={() => handleDeleteJournal(journal.id)}
                        className="text-[10px] font-bold text-red-400 hover:text-red-300 transition flex items-center gap-1 cursor-pointer pt-2 mt-2 border-t border-slate-800/80 w-fit"
                      >
                        <Trash2 className="w-3 h-3" /> Remove reflection
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* 6. STRESS BUSTERS FEED */}
          {subView === 'reminders' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-emerald-950/40 via-indigo-950/40 to-slate-950/40 p-6 rounded-3xl border border-emerald-500/10 space-y-2">
                <h4 className="font-black text-sm text-emerald-400 flex items-center gap-2">
                  <CheckSquare className="w-4 h-4" /> Recommended Stress Reduction Feed
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  These EAU certified academic mental health micro-tasks are proven to reset cortisol spikes. Select items to practice them!
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { title: "Box Breathing reset", action: "Perform 4 cycles of box breathing right now. Clear your mental canvas completely.", time: "2 mins", benefit: "Relieves sympathetic nervous system overload" },
                  { title: "Water intake checkpoint", action: "Drink a tall glass of cool water. Hydration is connected directly with brain memory retention.", time: "1 min", benefit: "Improves cognitive alertness" },
                  { title: "Syllabus chunking task", action: "Write down the next three tiny steps for your DBMS or CN syllabus on a scratchpad.", time: "3 mins", benefit: "Reduces tasks executive paralysis" },
                  { title: "Somatic stretch check", action: "Stand up, roll your shoulders backward three times, and shake out your wrists.", time: "1 min", benefit: "Releases tense sitting posture blocks" }
                ].map((buster, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-900 border border-slate-800/80 space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-md text-[9px] font-bold uppercase">{buster.time}</span>
                        <span className="text-[10px] text-emerald-400 font-bold">{buster.benefit}</span>
                      </div>
                      <h5 className="text-xs font-black text-white leading-normal">{buster.title}</h5>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{buster.action}</p>
                    </div>

                    <button
                      onClick={() => {
                        alert(`Nicely done! Practicing "${buster.title}" will improve your conceptual focus! Keep pacing yourself.`);
                      }}
                      className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition cursor-pointer mt-2"
                    >
                      Completed Practice Check
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
