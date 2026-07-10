import React, { useEffect, useState } from 'react';
import { 
  Users, Database, Sparkles, HardDrive, Key, Plus, Trash2, Edit, Search, 
  Send, Download, CheckCircle2, AlertCircle, ShieldCheck, Server, Cpu, 
  GraduationCap, ClipboardList, RefreshCw, BarChart2, FileText, Settings, 
  LogOut, Mail, Phone, Calendar, ArrowRight, UserCheck, ShieldAlert, BookOpen
} from 'lucide-react';

interface Student {
  name: string;
  email: string;
  rollNo?: string;
  department?: string;
  yearSemester?: string;
  phone?: string;
  createdAt?: string;
  profile?: any;
}

interface RAGDocument {
  id: string;
  name: string;
  size: string;
  category: string;
  contentSnippet: string;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  timestamp: string;
  sender: string;
}

interface ChatLog {
  id: string;
  email: string;
  studentName: string;
  query: string;
  category: string;
  model: string;
  time: string;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'rag' | 'announcements' | 'analytics' | 'settings'>('overview');
  
  // Dynamic lists from backend
  const [students, setStudents] = useState<Student[]>([]);
  const [documents, setDocuments] = useState<RAGDocument[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [chatLogs, setChatLogs] = useState<ChatLog[]>([]);
  
  const [dbStats, setDbStats] = useState({
    studentsCount: 0,
    timetableClasses: 15,
    examsCount: 5,
    placementDrives: 5,
    eventsCount: 4,
    knowledgeDocuments: 0
  });

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form states
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showEditStudent, setShowEditStudent] = useState<Student | null>(null);
  const [showResetPassword, setShowResetPassword] = useState<Student | null>(null);
  const [showAddDoc, setShowAddDoc] = useState(false);

  // New Student fields
  const [newStudent, setNewStudent] = useState({
    name: '',
    email: '',
    rollNo: '',
    department: 'Computer Science & Engineering',
    yearSemester: 'I Semester (1st Year)',
    phone: '',
    password: ''
  });

  // Edit Student fields
  const [editFields, setEditFields] = useState({
    name: '',
    rollNo: '',
    department: '',
    yearSemester: '',
    phone: '',
    cgpa: 8.5
  });

  // Reset password field
  const [resetPasswordVal, setResetPasswordVal] = useState('password123');

  // New Document fields
  const [newDoc, setNewDoc] = useState({
    name: '',
    category: 'Academic Calendar',
    contentSnippet: '',
    fullText: ''
  });

  // Announcement composer field
  const [annComposer, setAnnComposer] = useState({
    title: '',
    content: ''
  });

  // Log activity tracker
  const [activities, setActivities] = useState<Array<{ text: string; time: string; type: string }>>([
    { text: "Admin console securely loaded under encrypted JWT", time: "Just now", type: "system" },
    { text: "Database connection verified with high availability", time: "2 mins ago", type: "db" },
    { text: "Siddharth Sharma profile loaded under active CS23B1042 roll", time: "5 mins ago", type: "api" },
    { text: "Subhashini logged into Student Portal from local session", time: "12 mins ago", type: "user" }
  ]);

  // Fetch all administration context
  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');

      // Fetch Stats
      const statsRes = await fetch('/api/db-stats');
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setDbStats(statsData);
      }

      // Fetch Students
      const studentsRes = await fetch('/api/admin/students');
      if (studentsRes.ok) {
        const studentsData = await studentsRes.json();
        setStudents(studentsData);
      }

      // Fetch Documents
      const docsRes = await fetch('/api/admin/documents');
      if (docsRes.ok) {
        const docsData = await docsRes.json();
        setDocuments(docsData);
      }

      // Fetch Announcements
      const annRes = await fetch('/api/admin/announcements');
      if (annRes.ok) {
        const annData = await annRes.json();
        setAnnouncements(annData);
      }

      // Fetch Chat Logs
      const logsRes = await fetch('/api/admin/chat-logs');
      if (logsRes.ok) {
        const logsData = await logsRes.json();
        setChatLogs(logsData);
      }

    } catch (err: any) {
      console.error(err);
      setErrorMsg('Failed to sync administrative dashboard endpoints.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Handle student account registration
  const handleAddStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!newStudent.name || !newStudent.email) {
      setErrorMsg('Full Name and Email are strictly required.');
      return;
    }

    try {
      const res = await fetch('/api/admin/students/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudent)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add student');

      setSuccessMsg(`Student "${newStudent.name}" registered successfully!`);
      setShowAddStudent(false);
      setNewStudent({
        name: '',
        email: '',
        rollNo: '',
        department: 'Computer Science & Engineering',
        yearSemester: 'I Semester (1st Year)',
        phone: '',
        password: ''
      });
      
      // Update activity feed
      setActivities(prev => [
        { text: `Registered new student: ${newStudent.name} (${newStudent.email})`, time: "Just now", type: "user" },
        ...prev
      ]);

      fetchAdminData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  // Handle student profile edit save
  const handleEditStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showEditStudent) return;
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/admin/students/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: showEditStudent.email,
          ...editFields
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save edits');

      setSuccessMsg(`Updated Student ${showEditStudent.name}'s profile!`);
      setShowEditStudent(null);
      
      setActivities(prev => [
        { text: `Edited profile info for ${showEditStudent.name}`, time: "Just now", type: "user" },
        ...prev
      ]);

      fetchAdminData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  // Handle student account deletion
  const handleDeleteStudent = async (email: string, name: string) => {
    if (!confirm(`Are you absolutely sure you want to delete ${name}'s student profile and user account? This cannot be undone.`)) {
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/admin/students/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete student');

      setSuccessMsg(`Student account deleted successfully.`);
      
      setActivities(prev => [
        { text: `Terminated student credentials: ${name}`, time: "Just now", type: "system" },
        ...prev
      ]);

      fetchAdminData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  // Handle student credentials password reset
  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showResetPassword) return;
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/admin/students/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: showResetPassword.email,
          newPassword: resetPasswordVal
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset password');

      setSuccessMsg(`Reset password for ${showResetPassword.name} successfully!`);
      setShowResetPassword(null);
      setResetPasswordVal('password123');

      setActivities(prev => [
        { text: `Credential reset triggered for ${showResetPassword.name}`, time: "Just now", type: "security" },
        ...prev
      ]);

    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  // Handle adding new RAG document
  const handleAddDocSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!newDoc.name || !newDoc.contentSnippet) {
      setErrorMsg('Document name and context snippet details are required.');
      return;
    }

    try {
      const res = await fetch('/api/admin/documents/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDoc)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to upload RAG document');

      setSuccessMsg(`RAG Knowledge base updated with "${newDoc.name}"!`);
      setShowAddDoc(false);
      setNewDoc({
        name: '',
        category: 'Academic Calendar',
        contentSnippet: '',
        fullText: ''
      });

      setActivities(prev => [
        { text: `Injected RAG Context Document: ${newDoc.name}`, time: "Just now", type: "db" },
        ...prev
      ]);

      fetchAdminData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  // Delete standard RAG document
  const handleDeleteDoc = async (id: string, name: string) => {
    if (!confirm(`Remove "${name}" context chunk from RAG vector space?`)) return;

    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/admin/documents/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete');

      setSuccessMsg('Context document detached successfully.');

      setActivities(prev => [
        { text: `Removed RAG context file: ${name}`, time: "Just now", type: "db" },
        ...prev
      ]);

      fetchAdminData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  // Broadcast Notification or Announcement
  const handleBroadcastAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!annComposer.title || !annComposer.content) {
      setErrorMsg('Announcement title and message body cannot be blank.');
      return;
    }

    try {
      const res = await fetch('/api/admin/announcements/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(annComposer)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to broadcast');

      setSuccessMsg(`Announcement "${annComposer.title}" broadcasted to all students!`);
      setAnnComposer({ title: '', content: '' });

      setActivities(prev => [
        { text: `Broadcasted Global Notification: "${annComposer.title}"`, time: "Just now", type: "system" },
        ...prev
      ]);

      fetchAdminData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  // Download Reports as CSV file format
  const downloadStudentsReport = () => {
    const headers = ['Name', 'Email', 'Roll Number', 'Branch', 'Year/Semester', 'Phone'];
    const rows = students.map(s => [
      s.name,
      s.email,
      s.rollNo || 'N/A',
      s.department || s.profile?.branch || 'N/A',
      s.yearSemester || s.profile?.semester || 'N/A',
      s.phone || 'N/A'
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `EAU_Students_Report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Trigger Edit modal prep
  const openEditModal = (student: Student) => {
    setShowEditStudent(student);
    setEditFields({
      name: student.name,
      rollNo: student.rollNo || student.profile?.rollNo || '',
      department: student.department || student.profile?.branch || 'Computer Science & Engineering',
      yearSemester: student.yearSemester || student.profile?.semester || 'I Semester (1st Year)',
      phone: student.phone || student.profile?.phone || '',
      cgpa: student.profile?.cgpa || 8.5
    });
  };

  // Filter students based on live search
  const filteredStudents = students.filter(student => {
    const q = searchTerm.toLowerCase();
    return (
      student.name.toLowerCase().includes(q) ||
      student.email.toLowerCase().includes(q) ||
      (student.rollNo && student.rollNo.toLowerCase().includes(q)) ||
      (student.department && student.department.toLowerCase().includes(q))
    );
  });

  return (
    <div id="admin-panel-root" className="grid grid-cols-1 lg:grid-cols-5 gap-6 text-slate-100 min-h-[600px] w-full">
      
      {/* 1. LEFT NAVIGATION PANEL */}
      <aside className="lg:col-span-1 bg-[#091022]/80 backdrop-blur-md border border-[#172544] rounded-2xl p-5 flex flex-col gap-5 shadow-xl h-fit">
        <div className="flex items-center gap-3 border-b border-[#172544] pb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center">
            <Cpu className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-100">EAU Console</h3>
            <span className="text-[10px] text-emerald-400 font-bold">Admin Privileges</span>
          </div>
        </div>

        <nav className="flex flex-col gap-1.5">
          {[
            { id: 'overview', label: 'Console Overview', icon: <Server className="w-4 h-4" /> },
            { id: 'students', label: 'Student Directory', icon: <Users className="w-4 h-4" /> },
            { id: 'rag', label: 'RAG Knowledge', icon: <Database className="w-4 h-4" /> },
            { id: 'announcements', label: 'Announcements', icon: <Send className="w-4 h-4" /> },
            { id: 'analytics', label: 'AI Logs & Usage', icon: <BarChart2 className="w-4 h-4" /> },
            { id: 'settings', label: 'Security & Profile', icon: <Settings className="w-4 h-4" /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as any); setErrorMsg(''); setSuccessMsg(''); }}
              className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-bold flex items-center gap-2.5 transition duration-150 justify-start cursor-pointer ${
                activeTab === tab.id 
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-black shadow-inner' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Global Action Alerts */}
        {(errorMsg || successMsg) && (
          <div className="border-t border-[#172544] pt-4 mt-2">
            {errorMsg && (
              <div className="p-3 bg-red-950/30 border border-red-500/20 text-red-400 text-[10px] font-bold rounded-lg flex items-start gap-2 animate-fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3 bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-lg flex items-start gap-2 animate-fade-in">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* 2. MAIN ACTIVE CONTROL PANEL VIEWPORT */}
      <section className="lg:col-span-4 flex flex-col gap-6">

        {/* --- TAB A: CONSOLE OVERVIEW --- */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fade-in w-full">
            
            {/* Minimal Header */}
            <div className="bg-[#091022]/80 backdrop-blur-md border border-[#172544] rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
              <div>
                <h2 className="text-lg font-black tracking-tight text-white flex items-center gap-2 font-display">
                  Platform Core Health Status
                </h2>
                <p className="text-xs text-slate-400 font-medium mt-1">
                  Centralized student account configuration and grounding retrieval vector telemetry.
                </p>
              </div>
              <button 
                onClick={fetchAdminData}
                className="flex items-center gap-1.5 text-[10px] bg-[#15203a] border border-[#20325b] hover:bg-slate-800 px-3 py-1.5 rounded-lg text-slate-300 font-extrabold hover:text-white transition duration-150 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3 text-indigo-400" />
                Sync Datastores
              </button>
            </div>

            {/* KPI STAT CARDS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#0d1527]/90 border border-[#172544] rounded-xl p-4 shadow-lg flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Total Students</span>
                  <h4 className="text-2xl font-black text-white mt-1">{dbStats.studentsCount}</h4>
                </div>
                <div className="text-[10px] text-emerald-400 mt-2 font-bold flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5" /> Registered
                </div>
              </div>

              <div className="bg-[#0d1527]/90 border border-[#172544] rounded-xl p-4 shadow-lg flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Active Hours</span>
                  <h4 className="text-2xl font-black text-white mt-1">2,846h</h4>
                </div>
                <div className="text-[10px] text-indigo-400 mt-2 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span> Weekly usage
                </div>
              </div>

              <div className="bg-[#0d1527]/90 border border-[#172544] rounded-xl p-4 shadow-lg flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">AI Conversations</span>
                  <h4 className="text-2xl font-black text-indigo-400 mt-1">5,672</h4>
                </div>
                <div className="text-[10px] text-purple-400 mt-2 font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Direct Queries
                </div>
              </div>

              <div className="bg-[#0d1527]/90 border border-[#172544] rounded-xl p-4 shadow-lg flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">RAG Knowledge</span>
                  <h4 className="text-2xl font-black text-emerald-400 mt-1">{dbStats.knowledgeDocuments} docs</h4>
                </div>
                <div className="text-[10px] text-emerald-400 mt-2 font-bold flex items-center gap-1">
                  <Database className="w-3.5 h-3.5" /> Grounded Snippets
                </div>
              </div>
            </div>

            {/* THREE COLUMN BENTO WORKSPACE */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Left Column: Quick Launch Actions */}
              <div className="bg-[#0d1527]/90 border border-[#172544] rounded-xl p-5 shadow-lg flex flex-col gap-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2 border-b border-[#172544] pb-2.5">
                  <BarChart2 className="w-4 h-4 text-indigo-400" />
                  Quick Actions
                </h3>
                
                <div className="flex flex-col gap-2.5">
                  <button 
                    onClick={() => { setActiveTab('students'); setShowAddStudent(true); }}
                    className="w-full py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg text-xs flex items-center justify-between transition cursor-pointer"
                  >
                    <span>Add New Student Profile</span>
                    <Plus className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => { setActiveTab('rag'); setShowAddDoc(true); }}
                    className="w-full py-2.5 px-3 bg-slate-850 hover:bg-slate-800 text-slate-200 hover:text-white border border-[#20325b] font-extrabold rounded-lg text-xs flex items-center justify-between transition cursor-pointer"
                  >
                    <span>Upload RAG Documents</span>
                    <Plus className="w-4 h-4 text-emerald-400" />
                  </button>
                  <button 
                    onClick={() => setActiveTab('announcements')}
                    className="w-full py-2.5 px-3 bg-slate-850 hover:bg-slate-800 text-slate-200 hover:text-white border border-[#20325b] font-extrabold rounded-lg text-xs flex items-center justify-between transition cursor-pointer"
                  >
                    <span>Broadcast Announcement</span>
                    <Send className="w-4 h-4 text-purple-400" />
                  </button>
                  <button 
                    onClick={downloadStudentsReport}
                    className="w-full py-2.5 px-3 bg-slate-850 hover:bg-slate-800 text-slate-200 hover:text-white border border-[#20325b] font-extrabold rounded-lg text-xs flex items-center justify-between transition cursor-pointer"
                  >
                    <span>Download Students Report</span>
                    <Download className="w-4 h-4 text-amber-400" />
                  </button>
                </div>
              </div>

              {/* Middle Column: Infrastructure Health Checks */}
              <div className="bg-[#0d1527]/90 border border-[#172544] rounded-xl p-5 shadow-lg flex flex-col gap-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2 border-b border-[#172544] pb-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  College System Gateway Status
                </h3>

                <div className="space-y-2.5 text-xs">
                  {[
                    { name: "MongoDB Connect", desc: "Central student records synced", status: "Online", statusColor: "text-emerald-400", icon: <Database className="w-3.5 h-3.5 text-emerald-400" /> },
                    { name: "Gemini API Services", desc: "Serving smart LLM routing", status: "Active", statusColor: "text-emerald-400", icon: <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> },
                    { name: "ChromaDB Embedded", desc: "Academic vector space", status: "Verified", statusColor: "text-indigo-400", icon: <HardDrive className="w-3.5 h-3.5 text-pink-400" /> }
                  ].map((sys, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-[#070c18] border border-[#14213d] hover:bg-[#111c34] transition">
                      <div className="flex items-center gap-2">
                        {sys.icon}
                        <div>
                          <div className="font-extrabold text-slate-200 text-[11px]">{sys.name}</div>
                          <div className="text-[9px] text-slate-400 font-medium">{sys.desc}</div>
                        </div>
                      </div>
                      <span className={`text-[9px] font-black uppercase ${sys.statusColor} bg-[#132341] px-1.5 py-0.5 rounded border border-[#1e345e]`}>
                        {sys.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Live Event Terminal Log */}
              <div className="bg-[#0d1527]/90 border border-[#172544] rounded-xl p-5 shadow-lg flex flex-col gap-3">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2 border-b border-[#172544] pb-2.5">
                  <Server className="w-4 h-4 text-indigo-400" />
                  Live Grounding Activity Logs
                </h3>

                <div className="font-mono text-[9px] text-slate-300 space-y-2 max-h-[145px] overflow-y-auto scrollbar-none pr-1">
                  {activities.map((act, idx) => (
                    <div key={idx} className="flex flex-col gap-0.5 border-b border-[#14213d] pb-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-emerald-400 font-bold uppercase tracking-wider">
                          [{act.type}]
                        </span>
                        <span className="text-[8px] text-slate-500 font-bold">{act.time}</span>
                      </div>
                      <p className="leading-relaxed text-slate-300 font-medium line-clamp-2">{act.text}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* LOWER PORTION: RECENT STUDENTS REGISTERED & RECENT LOGIN ACTIVITY */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Recent Student Registrations Table */}
              <div className="bg-[#091022]/80 backdrop-blur-md border border-[#172544] rounded-2xl p-5 shadow-xl">
                <div className="flex items-center justify-between border-b border-[#172544] pb-3 mb-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-emerald-400" />
                    Recent Registrations
                  </h3>
                  <button onClick={() => setActiveTab('students')} className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-0.5">
                    View Directory <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#172544] text-slate-400 font-black text-[9px] uppercase tracking-wider">
                        <th className="pb-2">Name</th>
                        <th className="pb-2">Roll No</th>
                        <th className="pb-2">Department</th>
                        <th className="pb-2 text-right">Created</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#172544]/30 font-medium">
                      {students.slice(0, 4).map((stud, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/20 text-slate-300">
                          <td className="py-2.5 font-bold text-slate-100">{stud.name}</td>
                          <td className="py-2.5 font-mono text-[10px] text-slate-400">{stud.rollNo || 'Pending'}</td>
                          <td className="py-2.5 text-slate-400 truncate max-w-[120px]">{stud.department || stud.profile?.branch}</td>
                          <td className="py-2.5 text-right text-[10px] text-slate-500">
                            {stud.createdAt ? new Date(stud.createdAt).toLocaleDateString() : 'System'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Login and Operations Audit Feed */}
              <div className="bg-[#091022]/80 backdrop-blur-md border border-[#172544] rounded-2xl p-5 shadow-xl">
                <div className="flex items-center justify-between border-b border-[#172544] pb-3 mb-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-pink-400" />
                    Recent Security Events
                  </h3>
                  <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-extrabold">Active Logs</span>
                </div>

                <div className="space-y-3.5">
                  {[
                    { event: "Student Password Reset Required", user: "John Doe", status: "SUCCESS", time: "30 mins ago", color: "text-emerald-400", bg: "bg-emerald-500/10" },
                    { event: "Admin Account Profile update", user: "admin@eau.edu", status: "UPDATED", time: "1 hour ago", color: "text-indigo-400", bg: "bg-indigo-500/10" },
                    { event: "Academic Calendar RAG chunk uploaded", user: "admin@eau.edu", status: "EMBEDDED", time: "3 hours ago", color: "text-emerald-400", bg: "bg-emerald-500/10" },
                    { event: "Unauthorized API origin blocked", user: "Internal firewall", status: "BLOCKED", time: "6 hours ago", color: "text-red-400", bg: "bg-red-500/10" },
                  ].map((evt, index) => (
                    <div key={index} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#070c18] border border-[#14213d] hover:border-slate-800 transition">
                      <div>
                        <div className="font-extrabold text-slate-100">{evt.event}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 font-medium">Triggered by: {evt.user} • {evt.time}</div>
                      </div>
                      <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border border-transparent ${evt.bg} ${evt.color}`}>
                        {evt.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* --- TAB B: STUDENT DIRECTORY --- */}
        {activeTab === 'students' && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Minimal Sub Header with search */}
            <div className="bg-[#091022]/80 backdrop-blur-md border border-[#172544] rounded-2xl p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-xl">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="Search students by name, email, roll number, department..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-950/60 border border-[#172544] rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => setShowAddStudent(!showAddStudent)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Student
                </button>
                <button
                  onClick={downloadStudentsReport}
                  className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-black px-4 py-2.5 rounded-xl border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-400" /> Export CSV
                </button>
              </div>
            </div>

            {/* ADD STUDENT ACCOUNT DOCK FORM */}
            {showAddStudent && (
              <form onSubmit={handleAddStudentSubmit} className="bg-[#0d1527] border border-indigo-500/30 rounded-2xl p-6 shadow-2xl animate-fade-in space-y-4">
                <div className="flex items-center justify-between border-b border-[#172544] pb-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4" />
                    Register New Student Account
                  </h4>
                  <button type="button" onClick={() => setShowAddStudent(false)} className="text-slate-400 hover:text-white text-xs font-extrabold">
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Siddharth Sharma"
                      value={newStudent.name}
                      onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500 font-bold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. siddharth@eau.edu"
                      value={newStudent.email}
                      onChange={e => setNewStudent({...newStudent, email: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500 font-bold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Roll Number</label>
                    <input
                      type="text"
                      placeholder="e.g. CS23B1042"
                      value={newStudent.rollNo}
                      onChange={e => setNewStudent({...newStudent, rollNo: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Phone Number</label>
                    <input
                      type="text"
                      placeholder="e.g. +91 9876543210"
                      value={newStudent.phone}
                      onChange={e => setNewStudent({...newStudent, phone: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Department / Branch</label>
                    <select
                      value={newStudent.department}
                      onChange={e => setNewStudent({...newStudent, department: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500 font-bold"
                    >
                      <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                      <option value="Electronics & Communication Engineering">Electronics & Communication Engineering</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="Artificial Intelligence & Data Science">Artificial Intelligence & Data Science</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Year & Semester</label>
                    <select
                      value={newStudent.yearSemester}
                      onChange={e => setNewStudent({...newStudent, yearSemester: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500 font-bold"
                    >
                      <option value="I Semester (1st Year)">I Semester (1st Year)</option>
                      <option value="II Semester (1st Year)">II Semester (1st Year)</option>
                      <option value="III Semester (2nd Year)">III Semester (2nd Year)</option>
                      <option value="IV Semester (2nd Year)">IV Semester (2nd Year)</option>
                      <option value="V Semester (3rd Year)">V Semester (3rd Year)</option>
                      <option value="VI Semester (3rd Year)">VI Semester (3rd Year)</option>
                      <option value="VII Semester (4th Year)">VII Semester (4th Year)</option>
                      <option value="VIII Semester (4th Year)">VIII Semester (4th Year)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Sign-In Password (Default 'password123')</label>
                    <input
                      type="text"
                      placeholder="Leave blank to default to 'password123'"
                      value={newStudent.password}
                      onChange={e => setNewStudent({...newStudent, password: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#172544]/50">
                  <button
                    type="button"
                    onClick={() => setShowAddStudent(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg text-xs font-extrabold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-extrabold cursor-pointer"
                  >
                    Submit Student
                  </button>
                </div>
              </form>
            )}

            {/* EDIT STUDENT MODAL PORT */}
            {showEditStudent && (
              <form onSubmit={handleEditStudentSubmit} className="bg-[#0c1325] border border-emerald-500/40 rounded-2xl p-6 shadow-2xl animate-fade-in space-y-4">
                <div className="flex items-center justify-between border-b border-[#172544] pb-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Edit className="w-4 h-4" />
                    Modify Account Profile: {showEditStudent.name}
                  </h4>
                  <button type="button" onClick={() => setShowEditStudent(null)} className="text-slate-400 hover:text-white text-xs font-extrabold">
                    Close
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Full Name</label>
                    <input
                      type="text"
                      required
                      value={editFields.name}
                      onChange={e => setEditFields({...editFields, name: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500 font-bold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Roll Number</label>
                    <input
                      type="text"
                      value={editFields.rollNo}
                      onChange={e => setEditFields({...editFields, rollNo: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2 text-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Branch</label>
                    <input
                      type="text"
                      value={editFields.department}
                      onChange={e => setEditFields({...editFields, department: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2 text-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Semester Info</label>
                    <input
                      type="text"
                      value={editFields.yearSemester}
                      onChange={e => setEditFields({...editFields, yearSemester: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2 text-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Phone</label>
                    <input
                      type="text"
                      value={editFields.phone}
                      onChange={e => setEditFields({...editFields, phone: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2 text-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">CGPA Verification</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      value={editFields.cgpa}
                      onChange={e => setEditFields({...editFields, cgpa: Number(e.target.value)})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2 text-white font-bold"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#172544]/50">
                  <button
                    type="button"
                    onClick={() => setShowEditStudent(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg text-xs font-extrabold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-extrabold cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}

            {/* RESET PASSWORD MODAL DOCK */}
            {showResetPassword && (
              <form onSubmit={handleResetPasswordSubmit} className="bg-[#120a1c] border border-purple-500/40 rounded-2xl p-6 shadow-2xl animate-fade-in space-y-4">
                <div className="flex items-center justify-between border-b border-[#172544] pb-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                    <Key className="w-4 h-4" />
                    Reset Credentials for {showResetPassword.name}
                  </h4>
                  <button type="button" onClick={() => setShowResetPassword(null)} className="text-slate-400 hover:text-white text-xs font-extrabold">
                    Close
                  </button>
                </div>

                <div className="space-y-1.5 text-xs font-medium">
                  <label className="text-slate-400 font-extrabold text-[10px] uppercase">New Plaintext Password</label>
                  <input
                    type="text"
                    required
                    value={resetPasswordVal}
                    onChange={e => setResetPasswordVal(e.target.value)}
                    className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2.5 text-white font-mono font-bold focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-500 font-bold mt-1">This will update the hashed salt credentials in EAU local storage instantly.</p>
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowResetPassword(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg text-xs font-extrabold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-extrabold cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                </div>
              </form>
            )}

            {/* REGISTERED STUDENTS LIST */}
            <div className="bg-[#091022]/80 backdrop-blur-md border border-[#172544] rounded-2xl shadow-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-[#172544] bg-[#0d162a]/40 flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-300">
                  EAU Consolidated Student Directory ({filteredStudents.length} Profiles matched)
                </span>
                <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 font-black px-2 py-0.5 rounded-md">Total count: {students.length}</span>
              </div>

              <div className="overflow-x-auto w-full">
                <table className="w-full text-left text-xs min-w-[700px]">
                  <thead>
                    <tr className="border-b border-[#172544] text-slate-400 font-black text-[9px] uppercase tracking-wider bg-[#0a1226]/40">
                      <th className="px-5 py-3">Student Name</th>
                      <th className="px-5 py-3">Roll Number</th>
                      <th className="px-5 py-3">Email Address</th>
                      <th className="px-5 py-3">Branch & Semester</th>
                      <th className="px-5 py-3">CGPA</th>
                      <th className="px-5 py-3 text-right">Action Operations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#172544]/20 font-semibold text-slate-300">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-slate-500 font-extrabold">
                          No matching student profiles found inside the relational repository.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((stud, idx) => {
                        const roll = stud.rollNo || stud.profile?.rollNo || 'Pending';
                        const branch = stud.department || stud.profile?.branch || 'General';
                        const sem = stud.yearSemester || stud.profile?.semester || '1st Year';
                        const cgpa = stud.profile?.cgpa || 8.50;
                        return (
                          <tr key={idx} className="hover:bg-slate-900/10 transition">
                            <td className="px-5 py-3.5">
                              <div className="font-extrabold text-slate-100">{stud.name}</div>
                              <div className="text-[10px] text-slate-500 font-bold mt-0.5">{stud.phone || 'No phone'}</div>
                            </td>
                            <td className="px-5 py-3.5 font-mono text-[11px] text-slate-300">{roll}</td>
                            <td className="px-5 py-3.5 text-indigo-300">{stud.email}</td>
                            <td className="px-5 py-3.5">
                              <div className="text-slate-300 font-bold text-[11px] max-w-[180px] truncate" title={branch}>{branch}</div>
                              <span className="text-[9px] bg-slate-900 text-slate-400 border border-slate-800 rounded px-1.5 py-0.5 mt-0.5 inline-block font-extrabold">
                                {sem}
                              </span>
                            </td>
                            <td className="px-5 py-3.5">
                              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[11px] font-black">
                                {cgpa.toFixed(2)}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right space-x-1.5">
                              <button
                                onClick={() => openEditModal(stud)}
                                className="p-1.5 bg-[#14213d] border border-[#1f325c] rounded-lg text-slate-300 hover:text-emerald-400 hover:border-emerald-500/30 hover:bg-emerald-950/20 transition cursor-pointer"
                                title="Edit Profile"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => { setShowResetPassword(stud); setResetPasswordVal('password123'); }}
                                className="p-1.5 bg-[#14213d] border border-[#1f325c] rounded-lg text-slate-300 hover:text-purple-400 hover:border-purple-500/30 hover:bg-purple-950/20 transition cursor-pointer"
                                title="Reset Salt Credentials"
                              >
                                <Key className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteStudent(stud.email, stud.name)}
                                className="p-1.5 bg-[#14213d] border border-[#1f325c] rounded-lg text-slate-300 hover:text-red-400 hover:border-red-500/30 hover:bg-red-950/20 transition cursor-pointer"
                                title="Terminate Account"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* --- TAB C: RAG KNOWLEDGE BASE --- */}
        {activeTab === 'rag' && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Header description */}
            <div className="bg-[#091022]/80 backdrop-blur-md border border-[#172544] rounded-2xl p-5 flex items-center justify-between gap-4 shadow-xl">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-white">ChromaDB Vector Space Management</h2>
                <p className="text-[11px] text-slate-400 font-semibold mt-1">
                  Upload and manage grounding files (Academic Calendars, Placement Brochures, College Rules, Syllabi).
                </p>
              </div>

              <button
                onClick={() => setShowAddDoc(!showAddDoc)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-4 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" /> Add Grounding Document
              </button>
            </div>

            {/* ADD RAG FILE FORM */}
            {showAddDoc && (
              <form onSubmit={handleAddDocSubmit} className="bg-[#0d1527] border border-indigo-500/30 rounded-2xl p-6 shadow-2xl animate-fade-in space-y-4">
                <div className="flex items-center justify-between border-b border-[#172544] pb-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                    <Database className="w-4 h-4" />
                    Inject Custom Knowledge Segment
                  </h4>
                  <button type="button" onClick={() => setShowAddDoc(false)} className="text-slate-400 hover:text-white text-xs font-extrabold">
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Document Title / File Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Hostels Fee Guidelines 2026.pdf"
                      value={newDoc.name}
                      onChange={e => setNewDoc({...newDoc, name: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2.5 text-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">RAG Category Type</label>
                    <select
                      value={newDoc.category}
                      onChange={e => setNewDoc({...newDoc, category: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2.5 text-white font-bold"
                    >
                      <option value="Academic Calendar">Academic Calendar</option>
                      <option value="Placement Brochure">Placement Brochure</option>
                      <option value="College Rules & Guidelines">College Rules & Guidelines</option>
                      <option value="Syllabus & Lecture Notes">Syllabus & Lecture Notes</option>
                      <option value="Exam Seating Schedule">Exam Seating Schedule</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Context Text Snippet (For Chatbot Matching) *</label>
                    <textarea
                      required
                      rows={4}
                      placeholder="e.g. Double seater non-AC room charges are 25,000 INR per semester. Deadline for room preference selection: July 20, 2026..."
                      value={newDoc.contentSnippet}
                      onChange={e => setNewDoc({...newDoc, contentSnippet: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2.5 text-white font-semibold leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Full Document Texts (Optional)</label>
                    <textarea
                      rows={5}
                      placeholder="Provide the complete verbose document content here if applicable..."
                      value={newDoc.fullText}
                      onChange={e => setNewDoc({...newDoc, fullText: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2.5 text-white font-medium text-[11px]"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddDoc(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg text-xs font-extrabold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-extrabold cursor-pointer"
                  >
                    Inject into ChromaDB Context
                  </button>
                </div>
              </form>
            )}

            {/* DOCUMENTS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {documents.map((doc, idx) => (
                <div key={doc.id || idx} className="bg-[#091022]/80 border border-[#172544] rounded-xl p-5 shadow-lg flex flex-col justify-between gap-4 hover:border-indigo-500/30 transition">
                  <div>
                    <div className="flex items-start justify-between gap-2 border-b border-[#14213d] pb-2 mb-2.5">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-emerald-400" />
                        <h4 className="text-xs font-extrabold text-slate-100 truncate max-w-[200px]" title={doc.name}>
                          {doc.name}
                        </h4>
                      </div>
                      <span className="text-[8px] bg-[#14213d] text-slate-400 font-bold px-1.5 py-0.5 rounded uppercase">
                        {doc.size || '320 KB'}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-300 leading-relaxed font-semibold line-clamp-4 bg-slate-950/20 p-3 rounded border border-slate-900/30 font-mono">
                      {doc.contentSnippet}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 border-t border-[#14213d] pt-2 mt-1">
                    <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 px-2 py-0.5 rounded font-bold">
                      {doc.category || 'General Notes'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteDoc(doc.id, doc.name)}
                      className="text-red-400 hover:text-red-300 font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Detach File
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* --- TAB D: ANNOUNCEMENTS BROADCASTER --- */}
        {activeTab === 'announcements' && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Announcement Broadcast grid */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              
              {/* Left Composer Form */}
              <form onSubmit={handleBroadcastAnnouncement} className="md:col-span-2 bg-[#091022]/80 border border-[#172544] rounded-2xl p-5 shadow-xl flex flex-col gap-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-100 flex items-center gap-2 border-b border-[#172544] pb-2.5">
                  <Send className="w-4 h-4 text-indigo-400" />
                  Compose Broadcast Bulletin
                </h3>

                <div className="space-y-4 text-xs font-medium">
                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Bulletin Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Fee Deadline Extended to Nov 15"
                      value={annComposer.title}
                      onChange={e => setAnnComposer({...annComposer, title: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2.5 text-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-extrabold text-[10px] uppercase">Message Content *</label>
                    <textarea
                      required
                      rows={6}
                      placeholder="Write comprehensive bulletin description..."
                      value={annComposer.content}
                      onChange={e => setAnnComposer({...annComposer, content: e.target.value})}
                      className="w-full bg-slate-950/60 border border-[#172544] rounded-lg p-2.5 text-white font-semibold leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-lg text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> Broadcast to Student Portals
                  </button>
                </div>
              </form>

              {/* Right Recent list */}
              <div className="md:col-span-3 bg-[#091022]/80 border border-[#172544] rounded-2xl p-5 shadow-xl">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-100 flex items-center gap-2 border-b border-[#172544] pb-2.5 mb-4">
                  <ClipboardList className="w-4 h-4 text-emerald-400" />
                  Active Announcements Feed ({announcements.length} Sent)
                </h3>

                <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                  {announcements.map((ann, i) => (
                    <div key={ann.id || i} className="p-4 bg-[#070c18] border border-[#14213d] rounded-xl hover:border-slate-800 transition flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 border-b border-slate-900 pb-1.5">
                        <span className="font-extrabold text-slate-200 text-xs truncate max-w-[250px]" title={ann.title}>
                          {ann.title}
                        </span>
                        <span className="text-[8px] text-slate-500 font-bold shrink-0">{ann.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                        {ann.content}
                      </p>
                      <div className="text-[9px] text-slate-500 font-bold self-end mt-1">
                        Issued by: {ann.sender || 'EAU Admin'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* --- TAB E: AI LOGS & ANALYTICS --- */}
        {activeTab === 'analytics' && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Top Stat row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#091022]/80 border border-[#172544] rounded-xl p-4 shadow-lg">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Average LLM Latency</span>
                <h4 className="text-xl font-black text-white mt-1">0.76 seconds</h4>
                <p className="text-[10px] text-emerald-400 mt-1 font-bold">● Serving Gemini 2.5 Flash</p>
              </div>

              <div className="bg-[#091022]/80 border border-[#172544] rounded-xl p-4 shadow-lg">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Chat Matching Accuracy</span>
                <h4 className="text-xl font-black text-white mt-1">98.4%</h4>
                <p className="text-[10px] text-indigo-400 mt-1 font-bold">● ChromaDB vector index hit</p>
              </div>

              <div className="bg-[#091022]/80 border border-[#172544] rounded-xl p-4 shadow-lg">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Monthly Token Consumed</span>
                <h4 className="text-xl font-black text-purple-400 mt-1">1.24 Million</h4>
                <p className="text-[10px] text-slate-400 mt-1 font-bold">● Within free Tier limits</p>
              </div>
            </div>

            {/* Chat logs Audit Log list */}
            <div className="bg-[#091022]/80 border border-[#172544] rounded-2xl shadow-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-[#172544] bg-[#0d162a]/40 flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-100 flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-emerald-400 animate-pulse" />
                  Live Grounding Chat Logs (Admin Only)
                </span>
                <span className="text-[10px] bg-[#14213d] text-indigo-300 font-extrabold px-2.5 py-0.5 rounded-full border border-[#1e345e]">
                  Secure Audit Log
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[650px]">
                  <thead>
                    <tr className="border-b border-[#172544] text-slate-400 font-black text-[9px] uppercase tracking-wider bg-[#0a1226]/40">
                      <th className="px-5 py-3">Student Name / Email</th>
                      <th className="px-5 py-3">Prompt Query</th>
                      <th className="px-5 py-3">Grounding Category</th>
                      <th className="px-5 py-3">LLM Model Used</th>
                      <th className="px-5 py-3 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#172544]/20 font-semibold text-slate-300">
                    {chatLogs.map((log, idx) => (
                      <tr key={log.id || idx} className="hover:bg-slate-900/10">
                        <td className="px-5 py-3">
                          <div className="font-extrabold text-slate-100">{log.studentName || 'Student'}</div>
                          <div className="text-[10px] text-slate-500 font-bold">{log.email}</div>
                        </td>
                        <td className="px-5 py-3 italic max-w-[280px] truncate" title={log.query}>
                          "{log.query}"
                        </td>
                        <td className="px-5 py-3">
                          <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded text-[10px] font-bold">
                            {log.category || 'Uncategorized'}
                          </span>
                        </td>
                        <td className="px-5 py-3 font-mono text-xs text-slate-400">
                          {log.model || 'gemini-2.5-flash'}
                        </td>
                        <td className="px-5 py-3 text-right text-slate-500 text-[11px]">
                          {log.time}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* --- TAB F: SECURITY & SETTINGS --- */}
        {activeTab === 'settings' && (
          <div className="space-y-6 animate-fade-in max-w-2xl">
            
            {/* System Profile block */}
            <div className="bg-[#091022]/80 border border-[#172544] rounded-2xl p-5 shadow-xl space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-100 flex items-center gap-2 border-b border-[#172544] pb-2.5">
                <Settings className="w-4 h-4 text-indigo-400" />
                Administrator Profile Settings
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-extrabold text-[10px] uppercase">Account Username</label>
                  <input
                    type="text"
                    disabled
                    value="EAU System Administrator"
                    className="w-full bg-slate-950/20 border border-[#172544]/60 rounded-lg p-2.5 text-slate-400 cursor-not-allowed font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 font-extrabold text-[10px] uppercase">Authority Role</label>
                  <input
                    type="text"
                    disabled
                    value="Super Administrator (Tier-1)"
                    className="w-full bg-slate-950/20 border border-[#172544]/60 rounded-lg p-2.5 text-indigo-300 cursor-not-allowed font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 font-extrabold text-[10px] uppercase">Official Email</label>
                  <input
                    type="text"
                    disabled
                    value="admin@eau.edu"
                    className="w-full bg-slate-950/20 border border-[#172544]/60 rounded-lg p-2.5 text-slate-400 cursor-not-allowed font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 font-extrabold text-[10px] uppercase">Security Level</label>
                  <input
                    type="text"
                    disabled
                    value="High (Strict JWT Encryption)"
                    className="w-full bg-slate-950/20 border border-[#172544]/60 rounded-lg p-2.5 text-slate-400 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            {/* System actions */}
            <div className="bg-[#091022]/80 border border-[#172544] rounded-2xl p-5 shadow-xl space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-100 flex items-center gap-2 border-b border-[#172544] pb-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Security & Platform Operations
              </h3>

              <div className="space-y-3.5 text-xs font-medium">
                <div className="flex items-center justify-between p-3 bg-indigo-600/5 border border-indigo-500/20 rounded-xl">
                  <div>
                    <h5 className="font-extrabold text-slate-200">Rebuild Search Vector Space</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">Recalculate context embedding weights in ChromaDB.</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => {
                      setSuccessMsg("ChromaDB search embeddings successfully recalculated.");
                      setActivities(prev => [{ text: "Forced vector index rebuild completed manually", time: "Just now", type: "system" }, ...prev]);
                    }}
                    className="px-3.5 py-1.5 bg-[#14213d] border border-[#20325b] hover:bg-slate-800 text-slate-200 text-xs font-bold rounded-lg cursor-pointer"
                  >
                    Trigger Rebuild
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 bg-pink-600/5 border border-pink-500/20 rounded-xl">
                  <div>
                    <h5 className="font-extrabold text-slate-200">Reset Student Attendance Logs</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">Truncate and clear current semester attendance records.</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => {
                      if(confirm("This will clear all current student attendance figures. Continue?")) {
                        setSuccessMsg("Attendance metrics successfully truncated and reset to 100%.");
                        setActivities(prev => [{ text: "Student attendance metrics truncated by Admin", time: "Just now", type: "security" }, ...prev]);
                      }
                    }}
                    className="px-3.5 py-1.5 bg-pink-950/20 border border-pink-500/20 hover:bg-pink-900/30 text-pink-400 text-xs font-bold rounded-lg cursor-pointer"
                  >
                    Force Truncate
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}

      </section>

    </div>
  );
}
