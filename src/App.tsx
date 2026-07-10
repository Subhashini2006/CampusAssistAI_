import React, { useState, useEffect } from 'react';
import { StudentProfile, TimetableItem, ExamSchedule, PlacementUpdate, EventItem } from './types';
import AdvisorChat from './components/AdvisorChat';
import StudentDashboard from './components/StudentDashboard';
import QuizPanel from './components/QuizPanel';
import AdminDashboard from './components/AdminDashboard';
import NoteUploader from './components/NoteUploader';
import LoginPage from './components/LoginPage';
import MindfulMateAI from './components/MindfulMateAI';
import { 
  Sparkles, BookOpen, GraduationCap, ClipboardList, 
  Settings, Users, ShieldAlert, UploadCloud, RefreshCw, Layers, LogOut, Brain,
  Sun, Moon
} from 'lucide-react';
import { useTheme } from './context/ThemeContext';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [currentUser, setCurrentUser] = useState<{ email: string; role: 'student' | 'admin' } | null>(() => {

    const saved = localStorage.getItem('eau_session');
    return saved ? JSON.parse(saved) : null;
  });

  const role = currentUser?.role || 'student';

  const [activeTab, setActiveTab] = useState<'chat' | 'dashboard' | 'quiz' | 'notes' | 'mindful'>('chat');
  
  const studentEmail = currentUser?.email || "subhashini2452006@gmail.com"; 
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [timetable, setTimetable] = useState<TimetableItem[]>([]);
  const [examSchedule, setExamSchedule] = useState<ExamSchedule[]>([]);
  const [placements, setPlacements] = useState<PlacementUpdate[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [uploadedNotes, setUploadedNotes] = useState<{ id: string; name: string; content: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [registeringEventId, setRegisteringEventId] = useState<string | null>(null);

  // Handle successful login
  const handleLoginSuccess = (email: string, userRole: 'student' | 'admin') => {
    const session = { email, role: userRole };
    localStorage.setItem('eau_session', JSON.stringify(session));
    setCurrentUser(session);
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('eau_session');
    setCurrentUser(null);
  };

  // Fetch student profile, database context and files from the server
  const fetchStudentContext = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('eau_token');
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(`/api/student?email=${encodeURIComponent(studentEmail)}`, {
        headers
      });
      if (!res.ok) throw new Error("Student data load failure");
      const data = await res.json();
      
      setProfile(data.profile);
      setTimetable(data.timetable);
      setExamSchedule(data.examSchedule);
      setPlacements(data.placements);
      setEvents(data.events);
      setUploadedNotes(data.uploadedNotes || []);
    } catch (err) {
      console.error("Error fetching context:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      if (role === 'student') {
        fetchStudentContext();
      } else {
        setLoading(false);
      }
    }
  }, [studentEmail, currentUser, role]);

  // Handle student event registration on backend
  const handleRegisterEvent = async (eventId: string) => {
    try {
      setRegisteringEventId(eventId);
      const token = localStorage.getItem('eau_token');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch('/api/event/register', {
        method: 'POST',
        headers,
        body: JSON.stringify({ eventId, email: studentEmail })
      });
      if (res.ok) {
        // Refresh context
        await fetchStudentContext();
      }
    } catch (err) {
      console.error("Error registering event:", err);
    } finally {
      setRegisteringEventId(null);
    }
  };

  // Upload custom notes
  const handleUploadNote = async (name: string, content: string) => {
    const token = localStorage.getItem('eau_token');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await fetch('/api/notes/upload', {
      method: 'POST',
      headers,
      body: JSON.stringify({ name, content, email: studentEmail })
    });
    if (res.ok) {
      await fetchStudentContext();
    }
  };

  // Delete custom notes
  const handleDeleteNote = async (id: string) => {
    const token = localStorage.getItem('eau_token');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await fetch('/api/notes/delete', {
      method: 'POST',
      headers,
      body: JSON.stringify({ id, email: studentEmail })
    });
    if (res.ok) {
      await fetchStudentContext();
    }
  };

  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const isChatTabActive = role === 'student' && activeTab === 'chat';

  return (
    <div className={`min-h-screen bg-[#060c1c] text-slate-100 flex flex-col font-sans relative overflow-x-hidden ${
      isChatTabActive ? 'lg:h-screen lg:overflow-hidden overflow-y-auto' : 'overflow-y-auto'
    }`}>
      
      {/* Decorative Glow Ambient backdrops */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

      {/* PRIMARY NAVIGATION HEADER */}
      <header className="border-b border-slate-900 bg-[#070e22]/90 backdrop-blur-md shrink-0 sticky top-0 z-50 shadow-lg py-3.5 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-md">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight text-white flex items-center gap-1.5 font-display">
                CampusAssist <span className="text-xs bg-indigo-500/20 text-indigo-300 font-bold px-1.5 py-0.5 rounded-md">AI</span>
              </h1>
              <div className="text-[10px] text-slate-400 font-medium">EAU Official Intelligent Virtual Helpdesk</div>
            </div>
          </div>

          {/* USER SESSION INFO, THEME TOGGLE, & LOGOUT */}
          <div className="flex items-center gap-4">
            
            {/* User portal role and email display */}
            <div className="hidden md:flex flex-col items-end border-r border-slate-900 pr-4">
              <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                role === 'student' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                'bg-purple-500/10 text-purple-400 border border-purple-500/20'
              }`}>
                {role === 'student' ? 'Student Portal' : 'Admin Console'}
              </span>
              <span className="text-[10px] text-slate-400 font-bold mt-1 text-right">
                {currentUser?.email}
              </span>
            </div>
            
            {/* Dynamic theme switcher toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center justify-center cursor-pointer shadow-md"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-400" />
              )}
            </button>

            <button
              onClick={handleLogout}
              className="p-2 px-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-red-400 hover:bg-red-950/20 hover:border-red-900/30 transition flex items-center gap-1.5 text-xs font-bold cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4 text-slate-400" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* SUB TAB CONTROLS (Only visible for the Student Role) */}
      {role === 'student' && (
        <nav className="bg-[#070e22]/95 border-b border-slate-900 px-6 py-2 sticky top-[69px] z-40 shrink-0 backdrop-blur-md">
          <div className="max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {[
              { id: 'chat', label: 'Conversational Advisor', icon: <Sparkles className="w-4 h-4 text-emerald-500" /> },
              { id: 'mindful', label: 'MindfulMate Companion', icon: <Brain className="w-4 h-4 text-purple-500 animate-pulse" /> },
              { id: 'dashboard', label: 'Academic & Financial Records', icon: <BookOpen className="w-4 h-4 text-indigo-500" /> },
              { id: 'quiz', label: 'AI Practice Quizzer', icon: <ClipboardList className="w-4 h-4 text-amber-500" /> },
              { id: 'notes', label: 'Index Custom Notes (RAG)', icon: <UploadCloud className="w-4 h-4 text-teal-500" /> }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer border ${
                  activeTab === tab.id 
                    ? 'bg-[#0d1527] border-[#172544] text-white shadow-md font-extrabold' 
                    : 'text-slate-400 border-transparent hover:text-white hover:bg-[#111928]'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* CORE VIEWPORT STAGE */}
      <main className={`flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 relative z-10 min-h-0 ${
        isChatTabActive ? 'lg:overflow-hidden lg:flex lg:flex-col' : ''
      }`}>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
            <div className="text-xs text-slate-400 font-medium">Binds loading EAU active session collections...</div>
          </div>
        ) : (
          <div className={`animate-fade-in ${isChatTabActive ? 'lg:h-full lg:flex lg:flex-col lg:min-h-0' : ''}`}>
            {role === 'student' && (
              <>
                {activeTab === 'chat' && profile && (
                  <AdvisorChat 
                    studentEmail={studentEmail}
                    studentName={profile.name}
                    uploadedNotes={uploadedNotes}
                  />
                )}
                {activeTab === 'mindful' && profile && (
                  <MindfulMateAI 
                    studentEmail={studentEmail}
                    studentName={profile.name}
                  />
                )}
                {activeTab === 'dashboard' && profile && (
                  <StudentDashboard 
                    profile={profile}
                    timetable={timetable}
                    examSchedule={examSchedule}
                    placements={placements}
                    events={events}
                    onRegisterEvent={handleRegisterEvent}
                    registeringEventId={registeringEventId}
                  />
                )}
                {activeTab === 'quiz' && <QuizPanel />}
                {activeTab === 'notes' && (
                  <NoteUploader 
                    uploadedNotes={uploadedNotes}
                    onUploadNote={handleUploadNote}
                    onDeleteNote={handleDeleteNote}
                  />
                )}
              </>
            )}

            {role === 'admin' && <AdminDashboard />}
          </div>
        )}
      </main>

      {/* SUBTLE BRAND FOOTER */}
      <footer className="bg-[#02050c] border-t border-slate-900 py-6 px-6 text-center text-xs text-slate-500 font-medium shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-slate-400">© 2026 Excelsior Academic University • Intelligent College Helpdesk</span>
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>All college grounding databases online & verified</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
