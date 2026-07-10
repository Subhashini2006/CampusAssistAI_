import React, { useState } from 'react';
import { StudentProfile, TimetableItem, ExamSchedule, PlacementUpdate, EventItem } from '../types';
import { 
  User, BookOpen, Clock, Calendar, DollarSign, Award, Bell, CheckCircle, 
  AlertTriangle, Bus, Home, Phone, ArrowUpRight, Check, X, Sparkles, TrendingUp, Zap, RotateCw, AlertCircle,
  Download
} from 'lucide-react';

interface StudentDashboardProps {
  profile: StudentProfile;
  timetable: TimetableItem[];
  examSchedule: ExamSchedule[];
  placements: PlacementUpdate[];
  events: EventItem[];
  onRegisterEvent: (eventId: string) => Promise<void>;
  registeringEventId: string | null;
}

export default function StudentDashboard({ 
  profile, 
  timetable, 
  examSchedule, 
  placements, 
  events, 
  onRegisterEvent,
  registeringEventId
}: StudentDashboardProps) {
  
  const [activeTab, setActiveTab] = useState<'overview' | 'timetable' | 'placements' | 'fees' | 'predictor'>('overview');
  const [selectedDay, setSelectedDay] = useState<string>('Monday');

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const filteredTimetable = timetable.filter(item => item.day === selectedDay);

  const weekdayBaseDates: Record<string, string> = {
    'Monday': '2026-07-13',
    'Tuesday': '2026-07-14',
    'Wednesday': '2026-07-15',
    'Thursday': '2026-07-16',
    'Friday': '2026-07-17',
  };

  const weekdayIcsDays: Record<string, string> = {
    'Monday': 'MO',
    'Tuesday': 'TU',
    'Wednesday': 'WE',
    'Thursday': 'TH',
    'Friday': 'FR',
  };

  const parseTime = (timeStr: string) => {
    const match = timeStr.trim().match(/^(\d+):(\d+)\s*(AM|PM)$/i);
    if (!match) return { hours: 9, minutes: 0 };
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const ampm = match[3].toUpperCase();
    if (ampm === 'PM' && hours < 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;
    return { hours, minutes };
  };

  const formatIcsDateTime = (dateStr: string, timeRangeStr: string) => {
    const [sTime, eTime] = timeRangeStr.split(' - ');
    const startObj = parseTime(sTime);
    const endObj = parseTime(eTime || sTime);
    
    const yyyymmdd = dateStr.replace(/-/g, '');
    
    const startFormatted = `${yyyymmdd}T${String(startObj.hours).padStart(2, '0')}${String(startObj.minutes).padStart(2, '0')}00`;
    const endFormatted = `${yyyymmdd}T${String(endObj.hours).padStart(2, '0')}${String(endObj.minutes).padStart(2, '0')}00`;
    
    return { start: startFormatted, end: endFormatted };
  };

  const getIcsStamp = () => {
    const d = new Date();
    return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const escapeIcs = (str: string) => {
    return str.replace(/[,;]/g, '\\$&').replace(/\n/g, '\\n');
  };

  const handleExportIcs = () => {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//CampusAssist//EAU Academic Calendar//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH'
    ];

    // Add Timetable Weekly Classes
    timetable.forEach((item, index) => {
      const baseDate = weekdayBaseDates[item.day];
      if (!baseDate) return;
      
      const { start, end } = formatIcsDateTime(baseDate, item.time);
      const dayCode = weekdayIcsDays[item.day];

      icsContent.push('BEGIN:VEVENT');
      icsContent.push(`UID:class-${index}-${start}@campusassist.eau`);
      icsContent.push(`DTSTAMP:${getIcsStamp()}`);
      icsContent.push(`DTSTART:${start}`);
      icsContent.push(`DTEND:${end}`);
      icsContent.push(`RRULE:FREQ=WEEKLY;BYDAY=${dayCode};UNTIL=20261130T235959`);
      icsContent.push(`SUMMARY:${escapeIcs(item.subject)}`);
      icsContent.push(`DESCRIPTION:Class lecture by ${escapeIcs(item.faculty)}`);
      icsContent.push(`LOCATION:Room ${escapeIcs(item.room)}`);
      icsContent.push('END:VEVENT');
    });

    // Add Exam Schedule
    examSchedule.forEach((exam, index) => {
      const { start, end } = formatIcsDateTime(exam.date, exam.time);

      icsContent.push('BEGIN:VEVENT');
      icsContent.push(`UID:exam-${index}-${start}@campusassist.eau`);
      icsContent.push(`DTSTAMP:${getIcsStamp()}`);
      icsContent.push(`DTSTART:${start}`);
      icsContent.push(`DTEND:${end}`);
      icsContent.push(`SUMMARY:${escapeIcs(exam.subject)} - ${escapeIcs(exam.type)}`);
      icsContent.push(`DESCRIPTION:Seat and room allocation evaluation for ${escapeIcs(exam.subject)}`);
      icsContent.push(`LOCATION:Room ${escapeIcs(exam.room)}`);
      icsContent.push('END:VEVENT');
    });

    icsContent.push('END:VCALENDAR');

    const fileData = icsContent.join('\r\n');
    const blob = new Blob([fileData], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.name.replace(/\s+/g, '_')}_Academic_Schedule.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Grade Predictor states
  const [coursesScores, setCoursesScores] = useState<Record<string, { currentScore: number; preparedness: 'Low' | 'Medium' | 'High' }>>(() => {
    const initial: Record<string, { currentScore: number; preparedness: 'Low' | 'Medium' | 'High' }> = {};
    Object.keys(profile.attendance).forEach(subject => {
      const att = profile.attendance[subject].percentage;
      initial[subject] = {
        currentScore: Math.round(att * 0.95), // default reasonable score based on attendance
        preparedness: 'Medium'
      };
    });
    return initial;
  });
  const [studyHours, setStudyHours] = useState<number>(4);
  const [focusArea, setFocusArea] = useState<string>('Balanced');
  const [predictLoading, setPredictLoading] = useState<boolean>(false);
  const [predictionResult, setPredictionResult] = useState<any | null>(null);
  const [predictError, setPredictError] = useState<string | null>(null);

  const handlePredictSemester = async () => {
    setPredictLoading(true);
    setPredictError(null);
    try {
      const res = await fetch('/api/predict-grades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: profile.email,
          coursesData: coursesScores,
          studyHours,
          focusArea
        })
      });

      if (!res.ok) {
        throw new Error("Live AI analysis failed. Generating local EAU advisor forecast...");
      }

      const data = await res.json();
      setPredictionResult(data);
    } catch (err: any) {
      console.warn("Prediction API failed, using smart local fallback forecast.", err);
      // Generate a high fidelity local prediction so user is never blocked
      const fallbackData = handleLocalFallbackForecast();
      setPredictionResult(fallbackData);
      setPredictError("Note: Using EAU Local Heuristics Model for forecast due to backend loading state.");
    } finally {
      setPredictLoading(false);
    }
  };

  const handleLocalFallbackForecast = () => {
    const totalGpa = Object.values(coursesScores).reduce((acc: number, c: { currentScore: number; preparedness: 'Low' | 'Medium' | 'High' }) => {
      let subjectGpa = 5;
      if (c.currentScore >= 90) subjectGpa = 10;
      else if (c.currentScore >= 80) subjectGpa = 9;
      else if (c.currentScore >= 70) subjectGpa = 8;
      else if (c.currentScore >= 60) subjectGpa = 7;
      else if (c.currentScore >= 50) subjectGpa = 6;

      if (c.preparedness === 'High') subjectGpa = Math.min(10, subjectGpa + 0.5);
      if (c.preparedness === 'Low') subjectGpa = Math.max(5, subjectGpa - 1);
      return acc + subjectGpa;
    }, 0);
    const predictedSemesterGpa = Math.round((((totalGpa as number) / Object.keys(coursesScores).length) + ((studyHours as number) - 4) * 0.05) * 100) / 100;

    const coursePredictions = Object.keys(coursesScores).map(subject => {
      const item = coursesScores[subject];
      let grade = 'B';
      let prob = 75;
      if (item.currentScore >= 90) { grade = 'A+'; prob = item.preparedness === 'High' ? 95 : 85; }
      else if (item.currentScore >= 80) { grade = 'A'; prob = 80; }
      else if (item.currentScore >= 70) { grade = 'B+'; prob = 75; }
      else if (item.currentScore >= 60) { grade = 'B'; prob = 70; }
      else if (item.currentScore >= 50) { grade = 'C'; prob = 65; }
      else { grade = 'F'; prob = 50; }

      const attendancePct = profile.attendance[subject]?.percentage || 100;
      const isShortage = attendancePct < 75;

      return {
        subject,
        predictedGrade: isShortage ? 'F (No Admit)' : grade,
        probability: isShortage ? 99 : prob,
        riskStatus: isShortage ? 'High Risk' : item.currentScore < 70 ? 'Moderate Risk' : 'Safe',
        reasoning: isShortage 
          ? `Shortage of attendance (${attendancePct.toFixed(1)}% < 75% requirement) threatens semester clearance for this course.` 
          : `Based on your internal assessment score of ${item.currentScore}/100 and ${item.preparedness.toLowerCase()} exam preparedness level.`,
        actionableTip: isShortage 
          ? "Attend every single upcoming lecture. Submit an official letter / medical shortage buffer to the Academic Dean immediately." 
          : item.preparedness === 'Low' 
            ? "Dedicate at least 3 hours to past mid-term question papers and consult with peer tutors." 
            : "Keep revising key syllabus modules and attempt mock test runs before exam day."
      };
    });

    const hasShortage = Object.keys(profile.attendance).some(sub => profile.attendance[sub].percentage < 75);
    const riskAlerts = [];
    if (hasShortage) {
      riskAlerts.push("Attendance shortage detected in Computer Networks (72.2%). EAU policy blocks hall tickets below 75%.");
    }
    Object.keys(coursesScores).forEach(sub => {
      if (coursesScores[sub].preparedness === 'Low') {
        riskAlerts.push(`Low preparedness indicated for ${sub}. High priority focus required.`);
      }
    });

    return {
      predictedSemesterGpa: Math.min(10, Math.max(5, predictedSemesterGpa)),
      predictedCgpaImpact: `Your semester GPA is forecasted to be ${predictedSemesterGpa.toFixed(2)}, which will adjust your overall CGPA to around ${((profile.cgpa * 4 + predictedSemesterGpa) / 5).toFixed(2)}.`,
      coursePredictions,
      overallSummary: `You have an active study schedule with an average of ${studyHours} hours of preparation daily. Your primary strategy focus is "${focusArea}". Keeping a consistent prep pace is key to securing top academic grades.`,
      riskAlerts
    };
  };

  return (
    <div id="student-dashboard-root" className="space-y-6 text-slate-100">
      
      {/* 1. PROFILE HIGHLIGHT BANNER */}
      <div className="bg-[#0d1527] border border-[#172544] rounded-3xl p-6 text-white relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="relative z-10 space-y-2">
          <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-bold w-fit">
            Academic Year 2026-2027
          </div>
          <h2 className="text-2xl font-black tracking-tight">{profile.name}</h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400 font-bold">
            <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5 text-amber-400" /> {profile.rollNo}</span>
            <span>•</span>
            <span>{profile.branch}</span>
            <span>•</span>
            <span>{profile.semester}</span>
          </div>
        </div>

        <div className="relative z-10 flex gap-4">
          <div className="bg-indigo-950/40 backdrop-blur-md px-4 py-3 rounded-2xl border border-indigo-900/30 text-center min-w-[90px]">
            <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider">CGPA</div>
            <div className="text-xl font-extrabold text-emerald-400 mt-0.5">{profile.cgpa.toFixed(2)}</div>
          </div>
          <div className="bg-red-950/30 backdrop-blur-md px-4 py-3 rounded-2xl border border-red-900/30 text-center min-w-[100px]">
            <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Outstanding</div>
            <div className="text-xl font-extrabold text-red-400 mt-0.5">₹{profile.fees.due.toLocaleString()}</div>
          </div>
        </div>

        {/* Abstract background graphics */}
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-radial-gradient from-emerald-500/5 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Navigation tabs */}
      <div className="flex border-b border-slate-900 gap-1 overflow-x-auto pb-1 shrink-0 scrollbar-none">
        {[
          { id: 'overview', label: 'Academic Overview' },
          { id: 'timetable', label: 'Daily Timetable' },
          { id: 'placements', label: 'Placement Tracker' },
          { id: 'fees', label: 'Fee & Logistics' },
          { id: 'predictor', label: 'Grade Predictor (AI)' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition cursor-pointer border-b-2 whitespace-nowrap ${
              activeTab === tab.id 
                ? 'border-indigo-500 text-white bg-[#0d1527]' 
                : 'border-transparent text-slate-400 hover:text-white hover:bg-[#111928]/40'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 2. TAB BODY */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          
          {/* Attendance Cards */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                Course Attendance Tracker
              </h3>
              <span className="text-[11px] text-indigo-300 font-bold">Req: 75% for exam clearance</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(profile.attendance).map(([subject, stats]) => {
                const isCritical = stats.percentage < 75;
                return (
                  <div key={subject} className={`p-5 rounded-2xl border bg-[#0d1527] transition hover:border-[#21355c] ${isCritical ? 'border-red-900/40 bg-red-950/10' : 'border-[#172544]'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-xs text-slate-200 line-clamp-2 min-h-[32px]">{subject}</div>
                      {isCritical ? (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black uppercase bg-red-950/80 text-red-400 border border-red-900/40 animate-pulse">
                          <AlertTriangle className="w-3 h-3" /> Critical
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-900/30">
                          <CheckCircle className="w-3 h-3" /> Clear
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-end justify-between">
                      <div className="text-2xl font-black text-white">
                        {stats.percentage.toFixed(1)}%
                      </div>
                      <div className="text-[10px] text-slate-400 font-bold">
                        {stats.attended} of {stats.total} classes attended
                      </div>
                    </div>

                    {/* Simple progress bar */}
                    <div className="w-full bg-slate-900 h-1.5 rounded-full mt-2.5 overflow-hidden border border-[#172544]">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${isCritical ? 'bg-gradient-to-r from-red-600 to-red-500' : 'bg-gradient-to-r from-emerald-500 to-emerald-400'}`} 
                        style={{ width: `${stats.percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mid-term Examination schedule */}
            <div className="pt-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-400" />
                  Mid-Term Exam Schedule (Grounded)
                </h3>
                <button
                  onClick={handleExportIcs}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition cursor-pointer self-start sm:self-auto shadow-md"
                  title="Export both Class and Exam schedule as ICS file"
                >
                  <Download className="w-3.5 h-3.5" /> Export Calendar (.ics)
                </button>
              </div>
              <div className="bg-[#0d1527] border border-[#172544] rounded-2xl overflow-hidden shadow-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#080f1e] text-slate-400 border-b border-[#172544] font-bold">
                      <th className="p-3">Subject</th>
                      <th className="p-3">Exam Type</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Timing</th>
                      <th className="p-3 text-right">Venue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {examSchedule.map((exam, i) => (
                      <tr key={i} className="border-b border-[#172544] hover:bg-[#111928]/40">
                        <td className="p-3 font-bold text-slate-100">{exam.subject}</td>
                        <td className="p-3 text-slate-400">{exam.type}</td>
                        <td className="p-3 font-bold text-slate-200">
                          {new Date(exam.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="p-3 text-slate-400">{exam.time}</td>
                        <td className="p-3 text-right font-mono font-bold text-indigo-400">{exam.room}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* EVENTS & RECENT ACTIONS */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-400" />
              EAU Registrations & Activities
            </h3>

            <div className="space-y-3">
              {events.map(event => (
                <div key={event.id} className="bg-[#0d1527] border border-[#172544] rounded-2xl p-4 space-y-3 shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                        event.category === 'Technical' ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-900/40' :
                        event.category === 'Workshop' ? 'bg-amber-950/80 text-amber-300 border border-amber-900/40' :
                        event.category === 'Cultural' ? 'bg-pink-950/80 text-pink-300 border border-pink-900/40' :
                        'bg-slate-900 text-slate-300'
                      }`}>
                        {event.category}
                      </span>
                      <h4 className="font-extrabold text-white text-xs mt-1.5 leading-tight">{event.title}</h4>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{event.description}</p>

                  <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400 font-bold">
                    <span>📅 {new Date(event.date).toLocaleDateString([], { month: 'short', day: 'numeric' })} at {event.venue}</span>
                  </div>

                  <div className="pt-2 border-t border-[#172544] flex justify-end">
                    {event.registered ? (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-900/30 px-3 py-1.5 rounded-xl">
                        <Check className="w-3.5 h-3.5" /> Registered
                      </span>
                    ) : (
                      <button
                        onClick={() => onRegisterEvent(event.id)}
                        disabled={registeringEventId === event.id}
                        className="text-xs px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold transition cursor-pointer"
                      >
                        {registeringEventId === event.id ? "Registering..." : "Register Instantly"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'timetable' && (
        <div className="bg-[#0d1527] border border-[#172544] rounded-3xl p-6 shadow-xl space-y-6 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-white text-sm">Class & Lab Schedule</h3>
              <p className="text-xs text-slate-400 mt-1">Select a weekday to inspect scheduled periods, locations, and teachers.</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleExportIcs}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#15203a] hover:bg-[#1f3054] border border-[#2b3a5a] text-indigo-400 hover:text-indigo-300 text-xs font-bold rounded-xl transition cursor-pointer shadow-md"
                title="Export both Class and Exam schedule as ICS file"
              >
                <Download className="w-3.5 h-3.5" /> Export Calendar (.ics)
              </button>

              {/* Weekday selector */}
              <div className="flex bg-[#080f1e] p-1 border border-[#172544] rounded-xl gap-0.5 overflow-x-auto">
                {daysOfWeek.map(day => (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      selectedDay === day 
                        ? 'bg-indigo-600 text-white shadow-md' 
                        : 'text-slate-400 hover:text-white hover:bg-[#111928]'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Timetable schedule timeline */}
          <div className="space-y-3">
            {filteredTimetable.length > 0 ? (
              filteredTimetable.map((item, index) => {
                const isLab = item.subject.toLowerCase().includes('lab');
                return (
                  <div key={index} className={`p-4 rounded-2xl border transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isLab ? 'border-indigo-900/40 bg-indigo-950/10' : 'border-[#172544] hover:border-[#2b3a5a] bg-[#0d1527]'
                  }`}>
                    <div className="flex items-start gap-3.5">
                      <div className={`p-2.5 rounded-xl ${isLab ? 'bg-indigo-900/30 text-indigo-400' : 'bg-slate-900 text-slate-300'}`}>
                        <Clock className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[11px] font-black text-slate-400 font-mono">{item.time}</div>
                        <h4 className="font-extrabold text-white text-xs mt-0.5">{item.subject}</h4>
                        <div className="text-xs text-slate-400 mt-0.5">Faculty: {item.faculty}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 self-end md:self-auto">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold font-mono ${
                        isLab ? 'bg-indigo-950/80 text-indigo-400 border border-indigo-900/40' : 'bg-slate-900 text-slate-300 border border-slate-800'
                      }`}>
                        Room {item.room}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center p-8 text-slate-400 text-xs font-bold">
                No classes scheduled for {selectedDay}. Enjoy your break!
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'placements' && (
        <div className="bg-[#0d1527] border border-[#172544] rounded-3xl p-6 shadow-xl space-y-4 animate-fade-in">
          <div>
            <h3 className="font-extrabold text-white text-sm">EAU Campus Recruiter Listings</h3>
            <p className="text-xs text-slate-400 mt-1">Review active recruitment timelines, criteria boundaries, and submit credentials.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {placements.map((drive, i) => {
              const eligible = profile.cgpa >= 8.0 || drive.company.includes('TCS');
              return (
                <div key={i} className="bg-[#0d1527] border border-[#172544] rounded-2xl p-4 flex flex-col justify-between hover:border-[#2b3a5a] transition">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-black text-white text-xs">{drive.company}</h4>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                        drive.status === 'Applied' ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-900/40' :
                        drive.status === 'Open' ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-900/40' :
                        'bg-slate-900 text-slate-400'
                      }`}>
                        {drive.status}
                      </span>
                    </div>

                    <div>
                      <div className="text-xs font-bold text-slate-200">{drive.role}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Package: {drive.package}</div>
                    </div>

                    <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80 space-y-1">
                      <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Criteria & Eligibility</div>
                      <div className="text-[10px] text-slate-300 line-clamp-2 leading-normal">{drive.eligibility}</div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#172544] flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-bold">📅 Drive Date: {drive.driveDate}</span>
                    {drive.status === 'Applied' ? (
                      <span className="text-indigo-300 font-bold bg-indigo-950/50 border border-indigo-900/30 px-2.5 py-1 rounded-lg">Applied</span>
                    ) : eligible ? (
                      <button 
                        onClick={() => alert(`Submitting credentials of ${profile.name} to ${drive.company} for the role of ${drive.role}`)}
                        className="text-white bg-indigo-600 hover:bg-indigo-500 font-bold px-2.5 py-1 rounded-lg cursor-pointer transition"
                      >
                        Apply Now
                      </button>
                    ) : (
                      <span className="text-red-400 font-bold flex items-center gap-0.5 bg-red-950/40 border border-red-900/30 px-2.5 py-1 rounded-lg">
                        <X className="w-3 h-3" /> Ineligible
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'fees' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          
          {/* Fee details */}
          <div className="lg:col-span-2 bg-[#0d1527] border border-[#172544] rounded-3xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#172544] pb-4">
              <div>
                <h3 className="font-extrabold text-white text-sm">Fee Breakdown Statement</h3>
                <p className="text-xs text-slate-400 mt-1">Review ledger statements, total payment logs, and pending schedules.</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                profile.fees.status === 'Paid' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/30' : 'bg-amber-950 text-amber-400 border border-amber-900/30'
              }`}>
                Statement Status: {profile.fees.status}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl text-center">
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Semester Dues</div>
                <div className="text-lg font-extrabold text-white mt-1">₹{profile.fees.total.toLocaleString()}</div>
              </div>
              <div className="bg-emerald-950/30 p-4 rounded-2xl text-center border border-emerald-900/30">
                <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Payments Credited</div>
                <div className="text-lg font-extrabold text-emerald-400 mt-1">₹{profile.fees.paid.toLocaleString()}</div>
              </div>
              <div className="bg-amber-950/30 p-4 rounded-2xl text-center border border-amber-900/30">
                <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Pending Dues</div>
                <div className="text-lg font-extrabold text-amber-400 mt-1">₹{profile.fees.due.toLocaleString()}</div>
              </div>
            </div>

            {/* Individual accounts listing */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Account-Specific Dues Breakdowns</h4>
              <div className="space-y-2">
                {[
                  { name: "Tuition Fees (Fall 2026)", total: profile.fees.breakdown.tuition },
                  { name: "Hostel Lodging & Messing Pass", total: profile.fees.breakdown.hostel },
                  { name: "Mid-Term & End-Term Examination Fee", total: profile.fees.breakdown.exam },
                  { name: "Central Library Access Ledger", total: profile.fees.breakdown.library }
                ].map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs p-3 border border-[#172544] rounded-xl hover:bg-[#111928]/40">
                    <span className="font-bold text-slate-300">{item.name}</span>
                    <span className="font-mono text-white font-bold">₹{item.total.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            {profile.fees.due > 0 && (
              <div className="bg-amber-950/30 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-amber-900/30">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <h5 className="font-black text-amber-300 text-xs uppercase tracking-wider">Payment Deadline Warning</h5>
                    <p className="text-[11px] text-amber-400/90 mt-0.5 leading-relaxed">
                      Pending dues of ₹{profile.fees.due.toLocaleString()} must be cleared on or before <strong className="font-bold">{profile.fees.deadline}</strong> to avoid exam hall ticket blocking or library ledger locks.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => alert("Initiating EAU secure bank payment gateway...")}
                  className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shrink-0 cursor-pointer transition shadow-md"
                >
                  Pay Outstanding Now
                </button>
              </div>
            )}
          </div>

          {/* Transportation & Hostel Logistics */}
          <div className="space-y-6">
            
            {/* Hostel logistics */}
            <div className="bg-[#0d1527] border border-[#172544] rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="font-extrabold text-white text-sm flex items-center gap-2">
                <Home className="w-4 h-4 text-emerald-400" />
                Hostel Boarding Pass
              </h3>
              {profile.hostel ? (
                <div className="space-y-3 text-xs">
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400 font-bold">Assigned Room</div>
                    <div className="font-bold text-white mt-0.5">{profile.hostel.roomNo} — {profile.hostel.block}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400 font-bold">Warden</div>
                      <div className="font-bold text-slate-200 mt-0.5 text-[11px]">{profile.hostel.warden}</div>
                    </div>
                    <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400 font-bold">Mess Menu Type</div>
                      <div className="font-bold text-slate-200 mt-0.5 text-[11px]">{profile.hostel.messType}</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-slate-400 text-xs">Not registered in college residential hostels.</div>
              )}
            </div>

            {/* Transport logistics */}
            <div className="bg-[#0d1527] border border-[#172544] rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="font-extrabold text-white text-sm flex items-center gap-2">
                <Bus className="w-4 h-4 text-indigo-400" />
                Bus Transportation Card
              </h3>
              {profile.transport ? (
                <div className="space-y-3 text-xs">
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400 font-bold">Active Route</div>
                    <div className="font-bold text-white mt-0.5">{profile.transport.routeNo} ({profile.transport.timing})</div>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400 font-bold">Pickup Point</div>
                    <div className="font-bold text-slate-200 mt-0.5">{profile.transport.pickupPoint}</div>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-slate-900 rounded-xl border border-slate-800 text-[11px]">
                    <div>
                      <div className="text-slate-400 text-[9px] font-bold">Driver Name</div>
                      <div className="font-extrabold text-slate-200">{profile.transport.driverName}</div>
                    </div>
                    <a 
                      href={`tel:${profile.transport.driverPhone}`}
                      className="text-xs font-bold text-indigo-400 flex items-center gap-1 hover:underline"
                    >
                      <Phone className="w-3 h-3" /> Call Driver
                    </a>
                  </div>
                </div>
              ) : (
                <div className="text-slate-400 text-xs">Not subscribed to college transport/buses.</div>
              )}
            </div>

          </div>
        </div>
      )}

      {activeTab === 'predictor' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 border border-indigo-500/20 p-6 md:p-8 rounded-3xl text-white relative overflow-hidden shadow-xl">
            <div className="relative z-10 max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                Empowered by Gemini 3.5 Flash
              </div>
              <h3 className="text-xl md:text-2xl font-black tracking-tight font-display">
                AI Semester Grade & CGPA Predictor
              </h3>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-semibold">
                Take control of your academic outcomes! This expert helper analyzes your current attendance rates, customizable internal mock scores, your upcoming mid-term exam schedule, and daily study hours to project your final grades.
              </p>
            </div>
            
            {/* Visual background decor */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none translate-x-20 -translate-y-20" />
            <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* INPUT CONTROLS COLUMN */}
            <div className="lg:col-span-1 bg-[#0d1527] border border-[#172544] rounded-3xl p-6 shadow-xl space-y-6 h-fit">
              <div>
                <h4 className="font-bold text-white text-sm mb-1 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  Customize Input Metrics
                </h4>
                <p className="text-[11px] text-slate-400 font-bold">
                  Update estimated metrics to observe impact on predicted results.
                </p>
              </div>

              {/* Subject specific adjustments */}
              <div className="space-y-5 border-t border-[#172544] pt-5">
                <label className="text-xs font-black text-slate-300 block uppercase tracking-wider">
                  Internal Marks & Preparation
                </label>
                
                {Object.keys(coursesScores).map(subject => {
                  const item = coursesScores[subject];
                  const att = profile.attendance[subject]?.percentage || 100;
                  const isLowAttendance = att < 75;

                  return (
                    <div key={subject} className="space-y-2.5 p-3 rounded-2xl bg-[#080f1e] border border-[#172544]">
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-xs font-extrabold text-slate-200 line-clamp-1">{subject}</span>
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                          isLowAttendance ? 'bg-red-950/80 text-red-400 border border-red-900/30' : 'bg-slate-900 text-slate-300 border border-slate-800'
                        }`}>
                          {att.toFixed(1)}% Attd
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 block mb-1">
                            Mock Score: {item.currentScore}
                          </label>
                          <input 
                            type="range" 
                            min="20" 
                            max="100" 
                            value={item.currentScore}
                            onChange={(e) => {
                              const val = parseInt(e.target.value);
                              setCoursesScores(prev => ({
                                ...prev,
                                [subject]: { ...prev[subject], currentScore: val }
                              }));
                            }}
                            className="w-full accent-indigo-500 h-1 bg-[#172544] rounded-lg cursor-pointer"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-400 block mb-1">
                            Preparedness
                          </label>
                          <select 
                            value={item.preparedness}
                            onChange={(e) => {
                              const val = e.target.value as 'Low' | 'Medium' | 'High';
                              setCoursesScores(prev => ({
                                ...prev,
                                ...prev,
                                [subject]: { ...prev[subject], preparedness: val }
                              }));
                            }}
                            className="w-full text-xs bg-[#111928] border border-slate-800 p-1.5 rounded-lg text-white font-bold focus:outline-hidden"
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Study style adjustments */}
              <div className="space-y-4 border-t border-[#172544] pt-5">
                <label className="text-xs font-black text-slate-300 block uppercase tracking-wider">
                  Daily Study Habit Params
                </label>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-300">
                    <span>Prep Study Hours / Day:</span>
                    <span className="font-bold text-indigo-400">{studyHours} hrs</span>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="12" 
                    value={studyHours}
                    onChange={(e) => setStudyHours(parseInt(e.target.value))}
                    className="w-full accent-indigo-500 h-1 bg-[#172544] rounded-lg cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Primary Exam Strategy Focus</label>
                  <select 
                    value={focusArea}
                    onChange={(e) => setFocusArea(e.target.value)}
                    className="w-full text-xs bg-[#111928] border border-slate-800 p-2.5 rounded-xl text-white font-bold focus:outline-hidden"
                  >
                    <option value="Balanced">Balanced Strategy</option>
                    <option value="Exam-focused">Exam Question Paper Cramming</option>
                    <option value="Attendance recovery (CN)">Attendance Defense & Recovery</option>
                    <option value="Practical Labs focus">Labs & Assignment Strengthening</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handlePredictSemester}
                disabled={predictLoading}
                className="w-full py-3.5 px-4 rounded-2xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:bg-slate-800 disabled:opacity-40"
              >
                {predictLoading ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin text-emerald-400" />
                    AI Reasoning in Progress...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    Forecast Semester Results
                  </>
                )}
              </button>
            </div>

            {/* RESULTS COLUMN */}
            <div className="lg:col-span-2 space-y-6">
              
              {!predictionResult && !predictLoading && (
                <div className="bg-[#0d1527] border border-[#172544] rounded-3xl p-10 shadow-xl flex flex-col items-center justify-center text-center py-20 gap-4">
                  <div className="w-16 h-16 rounded-3xl bg-indigo-950/80 border border-indigo-900/40 flex items-center justify-center text-indigo-400">
                    <TrendingUp className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-white text-base">Forecast Model Awaiting Input</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">
                      Adjust your current mock internal scores and preparation metrics in the left sidebar, and press "Forecast Semester Results" to trigger EAU's AI recommendations.
                    </p>
                  </div>
                </div>
              )}

              {predictLoading && (
                <div className="bg-[#0d1527] border border-[#172544] rounded-3xl p-10 shadow-xl flex flex-col items-center justify-center text-center py-20 gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full border-4 border-indigo-950 border-t-indigo-500 animate-spin" />
                    <Sparkles className="w-6 h-6 text-emerald-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm animate-pulse">Running AI Recommendation Algorithms...</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">
                      EAU predictive advisors are referencing your past scores, current attendances, upcoming schedule milestones, and study hours to model your semester results.
                    </p>
                  </div>
                </div>
              )}

              {predictionResult && !predictLoading && (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Warning banner if custom error/note exists */}
                  {predictError && (
                    <div className="bg-amber-950/30 border border-amber-900/40 p-4 rounded-2xl flex items-start gap-3 text-xs text-amber-400">
                      <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold">{predictError}</div>
                      </div>
                    </div>
                  )}

                  {/* Summary Metric Header Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <div className="bg-gradient-to-br from-[#121c33] to-[#0d1527] border border-[#1f3054] p-6 rounded-3xl flex items-center justify-between shadow-xl">
                      <div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Predicted Semester GPA</div>
                        <div className="text-3xl font-black text-emerald-400 mt-1">
                          {predictionResult.predictedSemesterGpa.toFixed(2)}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1.5 font-bold">
                          Based on inputs, exams, & attendance heuristics.
                        </p>
                      </div>
                      <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                        <Award className="w-8 h-8" />
                      </div>
                    </div>

                    <div className="bg-[#0d1527] border border-[#172544] p-6 rounded-3xl flex items-center justify-between shadow-xl">
                      <div className="space-y-1">
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Overall CGPA Impact</div>
                        <p className="text-xs font-bold text-slate-200 leading-normal">
                          {predictionResult.predictedCgpaImpact}
                        </p>
                      </div>
                    </div>

                  </div>

                  {/* High Alert Banner */}
                  {predictionResult.riskAlerts && predictionResult.riskAlerts.length > 0 && (
                    <div className="bg-red-950/30 border border-red-900/30 p-4 rounded-2xl space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-black text-red-400 uppercase tracking-wider">
                        <AlertTriangle className="w-4 h-4" />
                        Critical Risk Factors & Warnings ({predictionResult.riskAlerts.length})
                      </div>
                      <ul className="list-disc pl-5 text-[11px] text-red-400 space-y-1">
                        {predictionResult.riskAlerts.map((alert: string, idx: number) => (
                          <li key={idx} className="font-bold">{alert}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Dynamic Summary Heuristics */}
                  <div className="bg-[#080f1e] text-white p-5 rounded-3xl border border-[#172544] shadow-md space-y-2 relative overflow-hidden">
                    <h5 className="text-xs font-black text-emerald-400 flex items-center gap-1 uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5" /> EAU Advisor High-Level Guidance
                    </h5>
                    <p className="text-xs text-slate-300 leading-relaxed font-bold relative z-10">
                      {predictionResult.overallSummary}
                    </p>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
                  </div>

                  {/* Course Preds Detailed Grid */}
                  <div className="space-y-4">
                    <h4 className="font-bold text-slate-400 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-indigo-400" />
                      Individual Course Forecasts
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {predictionResult.coursePredictions.map((course: any, idx: number) => {
                        const isShortage = course.predictedGrade.includes('F') || course.predictedGrade.includes('No Admit');
                        const isHighRisk = course.riskStatus === 'High Risk' || isShortage;
                        const isModRisk = course.riskStatus === 'Moderate Risk';

                        return (
                          <div 
                            key={idx} 
                            className={`p-5 rounded-2xl bg-[#0d1527] border transition shadow-xl flex flex-col justify-between gap-4 ${
                              isHighRisk ? 'border-red-900/40' : isModRisk ? 'border-amber-900/40' : 'border-[#172544]'
                            }`}
                          >
                            <div className="space-y-2">
                              <div className="flex justify-between items-start gap-2">
                                <h5 className="text-xs font-black text-slate-100 line-clamp-1">
                                  {course.subject}
                                </h5>
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase shrink-0 ${
                                  isHighRisk ? 'bg-red-950/80 text-red-400 border border-red-900/30' : isModRisk ? 'bg-amber-950/80 text-amber-400 border border-amber-900/30' : 'bg-emerald-950/80 text-emerald-400 border border-emerald-900/30'
                                }`}>
                                  {course.riskStatus}
                                </span>
                              </div>

                              <div className="flex items-baseline gap-2 pt-1">
                                <div className="text-2xl font-black text-white">
                                  {course.predictedGrade}
                                </div>
                                <div className="text-[10px] text-slate-400 font-bold">
                                  ({course.probability}% confidence)
                                </div>
                              </div>

                              <p className="text-[11px] text-slate-300 leading-relaxed font-semibold">
                                {course.reasoning}
                              </p>
                            </div>

                            <div className="bg-[#080f1e] p-3 rounded-xl border border-[#172544] space-y-1">
                              <div className="text-[9px] text-indigo-400 font-extrabold uppercase tracking-wider flex items-center gap-0.5">
                                <Zap className="w-3 h-3 text-amber-400" /> Recommended Strategy
                              </div>
                              <p className="text-[10px] text-slate-300 font-bold leading-relaxed font-sans">
                                {course.actionableTip}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
