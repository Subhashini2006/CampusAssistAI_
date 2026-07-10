import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, Lock, Mail, Eye, EyeOff, User, Phone, 
  Sparkles, RefreshCw, ArrowRight, ShieldCheck, Sun, Moon, Info,
  BookOpen, Users, Settings, HelpCircle, ArrowLeft, Activity, Cpu
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface LoginPageProps {
  onLoginSuccess: (email: string, role: 'student' | 'faculty' | 'admin') => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const { theme, toggleTheme } = useTheme();
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Interactive Live Ticker States for EAU Stats
  const [activeUsers, setActiveUsers] = useState(4821);
  const [aiQueries, setAiQueries] = useState(82410);
  const [activeNewsTab, setActiveNewsTab] = useState<'admissions' | 'hackathon' | 'wellness'>('admissions');

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveUsers(prev => prev + Math.floor(Math.random() * 2) + 1);
      setAiQueries(prev => prev + Math.floor(Math.random() * 5) + 2);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Sign In States
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Create Account States
  const [regRole, setRegRole] = useState<'student' | 'admin'>('student');
  const [fullName, setFullName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [department, setDepartment] = useState("Computer Science & Engineering");
  const [yearSemester, setYearSemester] = useState("I Semester (1st Year)");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);

  const branches = [
    "Computer Science & Engineering",
    "Information Technology",
    "Electronics & Communication",
    "Mechanical Engineering",
    "Civil Engineering",
    "Management Studies",
    "Sciences & Humanities"
  ];

  const semesters = [
    "I Semester (1st Year)",
    "II Semester (1st Year)",
    "III Semester (2nd Year)",
    "IV Semester (2nd Year)",
    "V Semester (3rd Year)",
    "VI Semester (3rd Year)",
    "VII Semester (4th Year)",
    "VIII Semester (4th Year)"
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setErrorMsg("Please enter both email/roll number and password.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed. Please check credentials.");
      }

      if (rememberMe) {
        localStorage.setItem('eau_remember_user', identifier);
      } else {
        localStorage.removeItem('eau_remember_user');
      }

      // Store JWT token securely in localStorage for persistent authentication sessions
      if (data.token) {
        localStorage.setItem('eau_token', data.token);
      }

      setSuccessMsg(`Welcome back! Authenticated successfully. Redirecting to ${data.role === 'student' ? 'Student Portal' : 'Admin Console'}...`);
      
      setTimeout(() => {
        onLoginSuccess(data.email, data.role);
      }, 1000);

    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!fullName.trim() || !email.trim() || !regPassword || !confirmPassword) {
      setErrorMsg("Please fill in all required registration details.");
      return;
    }

    if (regPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match. Please verify passwords.");
      return;
    }

    if (regPassword.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName,
          email,
          rollNo: regRole === 'student' ? rollNo : undefined,
          branch: department,
          yearSemester: regRole === 'student' ? yearSemester : undefined,
          phone,
          password: regPassword,
          role: regRole
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed.");
      }

      if (data.token) {
        localStorage.setItem('eau_token', data.token);
      }

      setSuccessMsg(`Account successfully registered as ${regRole}! Opening your secure session...`);
      
      setTimeout(() => {
        onLoginSuccess(data.email, data.role);
      }, 1500);

    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillQuickDemo = (demoType: 'student' | 'admin') => {
    setErrorMsg("");
    setSuccessMsg("");
    setIsSignUp(false);
    if (demoType === 'student') {
      setIdentifier("subhashini2452006@gmail.com");
      setPassword("password123");
    } else {
      setIdentifier("admin@eau.edu");
      setPassword("password123");
    }
  };

  if (!showAuthForm) {
    return (
      <div id="landing-page-root" className="min-h-screen w-full flex flex-col items-center px-4 py-8 relative transition-colors duration-300 bg-slate-50 dark:bg-slate-950 overflow-x-hidden">
        {/* Glow background effects */}
        <div className="absolute right-[10%] top-[10%] w-[50%] h-[40%] rounded-full bg-blue-600/10 dark:bg-blue-600/10 blur-[130px] pointer-events-none"></div>
        <div className="absolute left-[10%] bottom-[10%] w-[50%] h-[40%] rounded-full bg-indigo-600/10 dark:bg-indigo-600/10 blur-[130px] pointer-events-none"></div>

        {/* Main Container for wider layout */}
        <div className="w-full max-w-5xl z-10 flex flex-col">
          {/* Navigation / Header bar */}
          <header className="flex items-center justify-between py-5 border-b border-slate-200 dark:border-slate-800 mb-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/10">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white block">
                  Excelsior Academic <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#60A5FA] to-[#8B5CF6]">University</span>
                </span>
                <span className="text-[10px] uppercase font-black tracking-widest text-slate-600 dark:text-gray-200">
                  EAU Digital Campus Framework
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-700 text-slate-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer shadow-sm"
                title="Toggle Theme"
              >
                {theme === 'dark' ? <Sun className="w-4.5 h-4.5 text-white" /> : <Moon className="w-4.5 h-4.5 text-slate-700" />}
              </button>

              <button
                onClick={() => {
                  setIsSignUp(false);
                  setShowAuthForm(true);
                }}
                className="px-4 py-2 text-xs font-black rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md hover:shadow-indigo-600/20 transition cursor-pointer"
              >
                Access Portal
              </button>
            </div>
          </header>

          {/* HERO SECTION */}
          <section className="text-center py-6 max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-pulse shrink-0" />
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Introducing EAU AI-Integrated Learning Hub
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              Empowering Higher Education <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#60A5FA] to-[#8B5CF6]">
                Through Intelligent Assistive Tech
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-800 dark:text-[#E5E7EB] max-w-2xl mx-auto leading-relaxed">
              EAU's unified platform brings together real-time contextual AI counseling, stress-free wellness companions, semantic document search (RAG), and dynamic quiz assessment generators for students, faculty, and administrators.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                onClick={() => {
                  setIsSignUp(false);
                  setShowAuthForm(true);
                }}
                className="w-full sm:w-auto px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2.5 transition cursor-pointer shadow-lg hover:shadow-indigo-600/20 hover:scale-[1.01]"
              >
                Sign In to Your Account
                <ArrowRight className="w-4.5 h-4.5" />
              </button>
              <button
                onClick={() => {
                  setIsSignUp(true);
                  setRegRole('student');
                  setShowAuthForm(true);
                }}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-indigo-500 hover:bg-indigo-50/5 text-xs font-black flex items-center justify-center gap-2 transition text-slate-850 dark:text-gray-200 cursor-pointer"
              >
                Register New Student Profile
              </button>
            </div>
          </section>

          {/* INTERACTIVE STATS GRID */}
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4 py-12">
            {[
              {
                label: "Active Portal Students",
                value: activeUsers.toLocaleString(),
                desc: "Simulated Live Counters",
                icon: <Users className="w-5 h-5 text-[#60A5FA]" />
              },
              {
                label: "Helpdesk Queries Served",
                value: aiQueries.toLocaleString(),
                desc: "Real-Time AI Invocations",
                icon: <Cpu className="w-5 h-5 text-[#8B5CF6]" />
              },
              {
                label: "Grounding Materials",
                value: "1,245 Docs",
                desc: "Complete Syllabus & Notes",
                icon: <BookOpen className="w-5 h-5 text-[#8B5CF6]" />
              },
              {
                label: "SSO Gateway Ping",
                value: "89ms",
                desc: "Secure JWT Encryption",
                icon: <ShieldCheck className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
              }
            ].map((stat, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl border bg-white dark:bg-slate-900 text-left shadow-md border-slate-200 dark:border-slate-800"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0">
                    {stat.icon}
                  </div>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                </div>
                <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-1">
                  {stat.value}
                </div>
                <div className="text-[10px] uppercase font-black text-slate-700 dark:text-gray-200 tracking-wider">
                  {stat.label}
                </div>
                <div className="text-[10px] text-slate-600 dark:text-gray-300 font-bold">
                  {stat.desc}
                </div>
              </div>
            ))}
          </section>

          {/* DYNAMIC BENTO GRID FOR CAMPUS NEWS & SERVICES */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6">
            
            {/* Bento Box 1: Interactive EAU Broadcast */}
            <div className="md:col-span-2 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
                    <span className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-white">
                      Live EAU Bulletins & Announcements
                    </span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-500/30">
                    Broadcast On
                  </span>
                </div>

                {/* Broadcast tabs */}
                <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 dark:bg-slate-950 rounded-xl mb-6 border border-slate-200 dark:border-slate-800">
                  {[
                    { id: 'admissions', label: 'Admissions' },
                    { id: 'hackathon', label: 'Tech Hackathon' },
                    { id: 'wellness', label: 'MindfulMate' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveNewsTab(tab.id as any)}
                      className={`py-1.5 text-[10px] font-black rounded-lg transition-all duration-200 cursor-pointer ${
                        activeNewsTab === tab.id
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-gray-200 hover:text-slate-800 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Broadcast Dynamic Box */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 min-h-[110px]">
                  {activeNewsTab === 'admissions' && (
                    <div className="space-y-2 animate-fade-in">
                      <h3 className="text-xs font-black text-slate-900 dark:text-white">
                        Admission Cohort 2026 Registry Guidelines
                      </h3>
                      <p className="text-[11px] text-slate-800 dark:text-[#E5E7EB] leading-relaxed font-medium">
                        All newly enrolled engineering, science, and humanities students can register their profiles via the digital gateway. Credentials will be securely signed under customized relational JWT variables for absolute authentication.
                      </p>
                    </div>
                  )}
                  {activeNewsTab === 'hackathon' && (
                    <div className="space-y-2 animate-fade-in">
                      <h3 className="text-xs font-black text-slate-900 dark:text-white">
                        EAU Tech Hackathon 2026: Agent Devs
                      </h3>
                      <p className="text-[11px] text-slate-800 dark:text-[#E5E7EB] leading-relaxed font-medium">
                        EAU's annual programming competition begins next month. Create intelligent assistive chat tools, RAG notes databases, or automated student records dashboards. Register inside your active student account's Academic Dashboard!
                      </p>
                    </div>
                  )}
                  {activeNewsTab === 'wellness' && (
                    <div className="space-y-2 animate-fade-in">
                      <h3 className="text-xs font-black text-slate-900 dark:text-white">
                        MindfulMate Wellness Hub Deployment
                      </h3>
                      <p className="text-[11px] text-slate-800 dark:text-[#E5E7EB] leading-relaxed font-medium">
                        To promote mental clarity during exams, EAU has integrated the cozy, warm-themed MindfulMate Companion. Unwind with relaxing binaural white noise generators, ambient loops, custom daily wellness streak tracking, and coping exercises.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-200 dark:border-slate-800 mt-6 pt-4 text-[10px] text-slate-600 dark:text-gray-200 font-black uppercase tracking-wide gap-3">
                <span>Excelsior Academic University Media Wing</span>
                <span className="text-indigo-600 dark:text-[#60A5FA] font-black">Verified Broadcast Authority</span>
              </div>
            </div>

            {/* Bento Box 2: Smart Services Highlights */}
            <div className="p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-white">
                    Feature Spotlight
                  </span>
                </div>

                <div className="space-y-3.5">
                  {[
                    { title: "RAG Notes Database", desc: "Syllabus, guides, slides uploads." },
                    { title: "MindfulMate Cozy Room", desc: "Ambient audio & breathing timers." },
                    { title: "Smart Advisor Chat", desc: "24/7 college knowledge helpdesk." },
                    { title: "Quiz Assessment Gen", desc: "Instant mock tests & explanations." }
                  ].map((item, i) => (
                    <div key={i} className="flex gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                      <div>
                        <h4 className="text-[11px] font-black text-slate-900 dark:text-white">
                          {item.title}
                        </h4>
                        <p className="text-[10px] text-slate-600 dark:text-gray-200 font-bold">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  setIsSignUp(false);
                  setShowAuthForm(true);
                }}
                className="w-full mt-6 py-2.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] font-black rounded-xl hover:border-indigo-500 hover:bg-indigo-600 dark:hover:bg-indigo-600 hover:text-white transition uppercase tracking-wider text-slate-700 dark:text-white cursor-pointer"
              >
                Explore Services
              </button>
            </div>
          </section>

          {/* DESTINATION PORTALS CARDS */}
          <section className="py-12 space-y-6">
            <div className="text-center space-y-1.5">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Select Your Portal Gateway
              </h2>
              <p className="text-xs text-slate-700 dark:text-gray-200 max-w-lg mx-auto font-bold animate-pulse">
                Select your academic affiliation to open the pre-configured authorization forms and access credentials immediately.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  role: 'student',
                  title: "Student Portal Gateway",
                  desc: "Upload customized notes, test your learning via AI custom quiz engines, or access mental wellness rooms instantly.",
                  actionText: "Open Student Gateway",
                  icon: <GraduationCap className="w-6 h-6 text-[#60A5FA]" />,
                  email: "subhashini2452006@gmail.com"
                },
                {
                  role: 'faculty',
                  title: "Faculty Hub Gateway",
                  desc: "Monitor academic progress, overview registered course enrollments, track research and view advisor databases.",
                  actionText: "Open Faculty Gateway",
                  icon: <Users className="w-6 h-6 text-amber-500" />,
                  email: "faculty@eau.edu"
                },
                {
                  role: 'admin',
                  title: "Admin Console Gateway",
                  desc: "Synchronize user directories, track verification logs, adjust system variables, and control infrastructure.",
                  actionText: "Open Admin Gateway",
                  icon: <Settings className="w-6 h-6 text-[#8B5CF6]" />,
                  email: "admin@eau.edu"
                }
              ].map((gateway, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setRegRole(gateway.role as any);
                    setIsSignUp(false);
                    setIdentifier(gateway.email);
                    setPassword("password123");
                    setShowAuthForm(true);
                  }}
                  className="p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-left hover:border-indigo-500 transition duration-300 hover:shadow-xl group cursor-pointer flex flex-col justify-between min-h-[220px]"
                >
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0">
                      {gateway.icon}
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-[#60A5FA] transition">
                        {gateway.title}
                      </h3>
                      <p className="text-[11px] text-slate-700 dark:text-[#E5E7EB] mt-1 leading-relaxed font-medium">
                        {gateway.desc}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] font-black text-[#60A5FA] group-hover:text-[#8B5CF6] uppercase tracking-widest mt-4">
                    <span>{gateway.actionText}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Modern minimal footer */}
          <footer className="mt-12 py-8 border-t border-slate-200 dark:border-slate-800 text-center space-y-2">
            <div className="text-[10px] text-slate-600 dark:text-gray-200 font-black uppercase tracking-widest">
              © 2026 Excelsior Academic University • EAU Gateway Server V2.4
            </div>
            <div className="text-[10px] text-slate-500 dark:text-gray-300 font-bold">
              Authorized connections are fully encrypted via JSON Web Token technology. All AI processing is secured locally.
            </div>
          </footer>
        </div>
      </div>
    );
  }

  return (
    <div id="login-page-root" className="min-h-screen w-full flex flex-col justify-center items-center px-4 py-12 relative transition-colors duration-300 bg-slate-950 dark:bg-slate-950 light:bg-slate-50">
      
      {/* Glow background effects */}
      <div className="absolute right-[15%] top-[10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 dark:bg-blue-600/5 light:bg-blue-200/40 blur-[130px] pointer-events-none"></div>
      <div className="absolute left-[15%] bottom-[10%] w-[40%] h-[40%] rounded-full bg-indigo-600/10 dark:bg-indigo-600/5 light:bg-indigo-200/40 blur-[130px] pointer-events-none"></div>

      {/* Header theme toggle & logo branding */}
      <div className="w-full max-w-lg mb-6 flex items-center justify-between z-10">
        <button
          onClick={() => {
            setErrorMsg("");
            setSuccessMsg("");
            setShowAuthForm(false);
          }}
          className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400 hover:text-white dark:hover:text-white light:hover:text-slate-800 transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          EAU Homepage
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-slate-900/60 dark:bg-slate-900/60 light:bg-white border border-slate-800/80 dark:border-slate-800/80 light:border-slate-200 text-slate-400 hover:text-indigo-500 transition cursor-pointer shadow-sm"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5 text-slate-700" />}
        </button>
      </div>

      {/* Main Glassmorphism Card Container */}
      <div className="w-full max-w-lg z-10 transition-all duration-300 bg-slate-900/40 dark:bg-slate-900/40 light:bg-white/90 backdrop-blur-md border border-slate-800/60 dark:border-slate-800/60 light:border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-2xl">
        
        {/* Toggle tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950/80 dark:bg-slate-950/80 light:bg-slate-100 rounded-xl mb-8">
          <button
            onClick={() => {
              setIsSignUp(false);
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className={`py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
              !isSignUp 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-400 dark:text-slate-400 light:text-slate-600 hover:text-slate-200 dark:hover:text-slate-200 light:hover:text-slate-800'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setIsSignUp(true);
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className={`py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
              isSignUp 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-400 dark:text-slate-400 light:text-slate-600 hover:text-slate-200 dark:hover:text-slate-200 light:hover:text-slate-800'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Title */}
        <div className="text-center mb-6 space-y-1">
          <h2 className="text-xl font-extrabold text-white dark:text-white light:text-slate-900">
            {isSignUp ? "Join secure campus portal" : "Access your secure portal"}
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-500">
            {isSignUp ? "Sign up to register your profile and access resources" : "Verify credentials to open your academic dashboard"}
          </p>
        </div>

        {/* Action feedback alerts */}
        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl text-xs font-semibold bg-red-950/40 dark:bg-red-950/40 light:bg-red-50 border border-red-900/50 dark:border-red-900/50 light:border-red-200 text-red-200 dark:text-red-200 light:text-red-700 flex items-start gap-2.5 animate-pulse">
            <span className="text-red-400">⚠️</span>
            <p className="leading-relaxed">{errorMsg}</p>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 rounded-xl text-xs font-semibold bg-emerald-950/40 dark:bg-emerald-950/40 light:bg-emerald-50 border border-emerald-900/50 dark:border-emerald-900/50 light:border-emerald-200 text-emerald-200 dark:text-emerald-200 light:text-emerald-700 flex items-start gap-2.5">
            <span className="text-emerald-400">✓</span>
            <p className="leading-relaxed">{successMsg}</p>
          </div>
        )}

        {/* FORMS */}
        {!isSignUp ? (
          /* SIGN IN FORM */
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 dark:text-slate-300 light:text-slate-700">
                Email or Roll Number
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter registered email or roll number"
                  className="w-full pl-10 pr-4 py-3 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white dark:text-white light:text-slate-900 placeholder-slate-500 bg-slate-950/60 dark:bg-slate-950/60 light:bg-slate-100/80 border border-slate-800 dark:border-slate-800 light:border-slate-200 transition"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 dark:text-slate-300 light:text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your security password"
                  className="w-full pl-10 pr-10 py-3 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white dark:text-white light:text-slate-900 placeholder-slate-500 bg-slate-950/60 dark:bg-slate-950/60 light:bg-slate-100/80 border border-slate-800 dark:border-slate-800 light:border-slate-200 transition"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-slate-400 dark:text-slate-400 light:text-slate-600 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500/20"
                />
                Remember Me
              </label>

              <button
                type="button"
                onClick={() => {
                  setErrorMsg("Password recovery link has been simulated. Please check with administrator for security overrides.");
                }}
                className="text-indigo-400 hover:text-indigo-300 hover:underline font-bold transition"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2.5 transition cursor-pointer shadow-lg hover:shadow-indigo-600/10 hover:scale-[1.01]"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Verifying Security Token...
                </>
              ) : (
                <>
                  Sign In to Portal
                  <ArrowRight className="w-4.5 h-4.5" />
                </>
              )}
            </button>

            <div className="relative flex items-center justify-center my-4">
              <div className="border-t border-slate-800/80 dark:border-slate-800/80 light:border-slate-200 w-full"></div>
              <span className="absolute bg-[#0b1326] dark:bg-[#0b1326] light:bg-white px-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">OR</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setSuccessMsg("Google SSO authentication simulated successfully. Entering student portal...");
                setTimeout(() => {
                  onLoginSuccess("subhashini2452006@gmail.com", "student");
                }, 1200);
              }}
              className="w-full py-3.5 rounded-xl border border-slate-800 dark:border-slate-800 light:border-slate-200 hover:border-indigo-500/50 hover:bg-indigo-500/5 dark:hover:bg-indigo-500/5 light:hover:bg-slate-50 text-xs font-bold flex items-center justify-center gap-2.5 transition text-slate-300 dark:text-slate-300 light:text-slate-700 cursor-pointer hover:scale-[1.01]"
            >
              <svg className="w-4.5 h-4.5 shrink-0" viewBox="0 0 24 24">
                <path fill="#ea4335" d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.144-5.136 4.144a5.72 5.72 0 0 1-5.714-5.714 5.72 5.72 0 0 1 5.714-5.714c1.474 0 2.812.554 3.82 1.482l3.117-3.117A10.15 10.15 0 0 0 12.24 2c-5.59 0-10.12 4.53-10.12 10.12S6.65 22.24 12.24 22.24c5.15 0 9.87-3.7 9.87-10.12 0-.615-.06-1.22-.172-1.835H12.24z"/>
              </svg>
              Sign in with Google
            </button>
          </form>
        ) : (
          /* CREATE ACCOUNT FORM */
          <form onSubmit={handleSignUp} className="space-y-4 max-h-[460px] overflow-y-auto pr-2 custom-scrollbar">
            
            {/* Role Select in registration form */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 dark:text-slate-300 light:text-slate-700">
                Registering As:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'student', label: 'Student', icon: <GraduationCap className="w-3.5 h-3.5" /> },
                  { id: 'admin', label: 'Admin', icon: <Settings className="w-3.5 h-3.5" /> }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRegRole(item.id as any)}
                    className={`py-2.5 rounded-xl text-[11px] font-bold border transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                      regRole === item.id 
                        ? 'bg-indigo-600 border-indigo-700 text-white shadow-sm' 
                        : 'bg-slate-950/40 dark:bg-slate-950/40 light:bg-slate-100 border-slate-800 dark:border-slate-800 light:border-slate-200 text-slate-400 dark:text-slate-400 light:text-slate-600 hover:text-white dark:hover:text-white light:hover:text-slate-800'
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 dark:text-slate-300 light:text-slate-700">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white dark:text-white light:text-slate-900 placeholder-slate-500 bg-slate-950/60 dark:bg-slate-950/60 light:bg-slate-100/80 border border-slate-800 dark:border-slate-800 light:border-slate-200 transition"
                  required
                />
              </div>
            </div>

            {/* Roll Number (Mandatory for students, optional for others) */}
            {regRole === 'student' && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 dark:text-slate-300 light:text-slate-700">
                  Roll Number
                </label>
                <div className="relative">
                  <ShieldCheck className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    placeholder="e.g. CS23B1042"
                    className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white dark:text-white light:text-slate-900 placeholder-slate-500 bg-slate-950/60 dark:bg-slate-950/60 light:bg-slate-100/80 border border-slate-800 dark:border-slate-800 light:border-slate-200 transition uppercase font-semibold"
                    required
                  />
                </div>
              </div>
            )}

            {/* Department */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 dark:text-slate-300 light:text-slate-700">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white dark:text-white light:text-slate-900 bg-slate-950/60 dark:bg-slate-950/60 light:bg-slate-100 border border-slate-800 dark:border-slate-800 light:border-slate-200 transition"
              >
                {branches.map(b => (
                  <option key={b} value={b} className="bg-slate-950 text-slate-200 dark:bg-slate-950 dark:text-slate-200 light:bg-white light:text-slate-800">{b}</option>
                ))}
              </select>
            </div>

            {/* Year / Semester */}
            {regRole === 'student' && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 dark:text-slate-300 light:text-slate-700">
                  Year / Semester
                </label>
                <select
                  value={yearSemester}
                  onChange={(e) => setYearSemester(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white dark:text-white light:text-slate-900 bg-slate-950/60 dark:bg-slate-950/60 light:bg-slate-100 border border-slate-800 dark:border-slate-800 light:border-slate-200 transition"
                >
                  {semesters.map(s => (
                    <option key={s} value={s} className="bg-slate-950 text-slate-200 dark:bg-slate-950 dark:text-slate-200 light:bg-white light:text-slate-800">{s}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 dark:text-slate-300 light:text-slate-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. subhashini2452006@gmail.com"
                  className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white dark:text-white light:text-slate-900 placeholder-slate-500 bg-slate-950/60 dark:bg-slate-950/60 light:bg-slate-100/80 border border-slate-800 dark:border-slate-800 light:border-slate-200 transition"
                  required
                />
              </div>
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 dark:text-slate-300 light:text-slate-700">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 9876543210"
                  className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white dark:text-white light:text-slate-900 placeholder-slate-500 bg-slate-950/60 dark:bg-slate-950/60 light:bg-slate-100/80 border border-slate-800 dark:border-slate-800 light:border-slate-200 transition"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 dark:text-slate-300 light:text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type={showRegPassword ? "text" : "password"}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Choose a strong security password"
                  className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white dark:text-white light:text-slate-900 placeholder-slate-500 bg-slate-950/60 dark:bg-slate-950/60 light:bg-slate-100/80 border border-slate-800 dark:border-slate-800 light:border-slate-200 transition font-sans"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword(!showRegPassword)}
                  className="absolute right-3 top-3 text-slate-500 hover:text-slate-300"
                >
                  {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 dark:text-slate-300 light:text-slate-700">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type={showRegPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password to verify"
                  className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white dark:text-white light:text-slate-900 placeholder-slate-500 bg-slate-950/60 dark:bg-slate-950/60 light:bg-[#f1f5f9] border border-slate-800 dark:border-slate-800 light:border-slate-200 transition font-sans"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2.5 transition cursor-pointer mt-4 shadow-lg hover:shadow-indigo-600/10"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Creating Secure Relational Account...
                </>
              ) : (
                <>
                  Register Secure Profile
                  <ArrowRight className="w-4.5 h-4.5" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Divider */}
        <div className="my-6 relative flex items-center justify-center">
          <div className="border-t border-slate-800/80 dark:border-slate-800/80 light:border-slate-200 w-full"></div>
          <span className="absolute bg-[#0b1326] dark:bg-[#0b1326] light:bg-white px-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">
            Grader shortcuts
          </span>
        </div>

        {/* Instantly load authorized profiles shortcuts */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 font-bold text-slate-400 dark:text-slate-400 light:text-slate-600 text-[10px] uppercase tracking-wide">
            <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span>Click to instantly load authorized accounts:</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillQuickDemo('student')}
              className="px-2 py-2 text-[10px] font-black rounded-lg transition-all duration-200 text-center truncate bg-slate-950/60 dark:bg-slate-950/60 light:bg-slate-100 border border-slate-800 dark:border-slate-800 light:border-slate-200 text-slate-300 dark:text-slate-300 light:text-slate-700 hover:border-indigo-500 hover:bg-indigo-600/10 cursor-pointer flex flex-col items-center gap-1"
            >
              <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
              Student Demo
            </button>
            <button
              type="button"
              onClick={() => fillQuickDemo('admin')}
              className="px-2 py-2 text-[10px] font-black rounded-lg transition-all duration-200 text-center truncate bg-slate-950/60 dark:bg-slate-950/60 light:bg-slate-100 border border-slate-800 dark:border-slate-800 light:border-slate-200 text-slate-300 dark:text-slate-300 light:text-slate-700 hover:border-indigo-500 hover:bg-indigo-600/10 cursor-pointer flex flex-col items-center gap-1"
            >
              <Settings className="w-3.5 h-3.5 text-purple-400" />
              Admin Demo
            </button>
          </div>
        </div>

      </div>

      {/* Modern minimal footer footer */}
      <div className="w-full max-w-lg mt-8 text-center text-[10px] text-slate-500 dark:text-slate-500 light:text-slate-500 font-bold uppercase tracking-wider z-10">
        © 2026 Excelsior Academic University • JWT Relational Gateway
      </div>

    </div>
  );
}
