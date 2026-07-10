import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, DocumentInfo } from '../types';
import { Send, Sparkles, BookOpen, Clock, AlertTriangle, CheckCircle, Database, RefreshCw, Layers, Check } from 'lucide-react';
import { DOCUMENTS } from '../data';

interface AdvisorChatProps {
  studentEmail: string;
  studentName: string;
  uploadedNotes: { id: string; name: string }[];
}

export default function AdvisorChat({ studentEmail, studentName, uploadedNotes }: AdvisorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: `Hello **${studentName}**! 👋 I am **CampusAssist AI**, your official intelligent helpdesk assistant for Excelsior Academic University.

I have direct, real-time access to your academic profile, attendance, course syllabus, fee statements, bus routes, and hostel documents. 

How can I assist you with your academics or administration today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      category: 'General AI Query'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeDocs, setActiveDocs] = useState<string[]>([]); // Default: empty means all docs
  const [showContextPanel, setShowContextPanel] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const toggleDoc = (id: string) => {
    if (activeDocs.includes(id)) {
      setActiveDocs(activeDocs.filter(d => d !== id));
    } else {
      setActiveDocs([...activeDocs, id]);
    }
  };

  const selectAllDocs = () => {
    setActiveDocs([]);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const userText = inputText;
    setInputText('');

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      // Build conversation history (limit to last 6 messages to save context limits)
      const historyToSend = messages
        .filter(m => m.id !== 'welcome-msg')
        .slice(-6)
        .map(m => ({ sender: m.sender, text: m.text }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: historyToSend,
          studentEmail,
          activeDocs: activeDocs
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Server error');
      }

      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: `msg-assistant-${Date.now()}`,
        sender: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        category: data.category,
        contextUsed: data.contextUsed
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: `msg-error-${Date.now()}`,
        sender: 'assistant',
        text: `⚠️ **API Error:** ${err.message || 'I am having trouble connecting to the backend Gemini service right now. Please ensure your GEMINI_API_KEY is configured in Secrets.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        category: 'Error'
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Pre-configured quick suggestions
  const suggestions = [
    { text: "When is my DBMS mid-term exam, and what are the main syllabus chapters?", label: "DBMS Exam & Notes" },
    { text: "What is my attendance percentage for Computer Networks, and am I safe?", label: "Attendance Status" },
    { text: "Explain BCNF (Boyce-Codd Normal Form) and how it differs from 3NF.", label: "Explain BCNF" },
    { text: "Check my pending hostel or tuition fees, and when is the payment deadline?", label: "Fee Dues" },
    { text: "What time does Bus Route 12 leave and where is my pickup point?", label: "Bus Timing" }
  ];

  return (
    <div id="advisor-chat-root" className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-auto lg:h-full lg:min-h-0 lg:overflow-hidden flex-1 w-full">
      
      {/* LEFT COLUMN: RAG Knowledge base controls */}
      <div id="rag-controls" className="lg:col-span-1 bg-[#0d1527] border border-[#172544] rounded-2xl p-5 flex flex-col gap-4 shadow-xl h-auto lg:h-full lg:overflow-hidden min-h-0">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            Grounding Database
          </h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            CampusAssist AI answers strictly based on the database resources toggled below.
          </p>
        </div>

        {/* Dynamic profile card indicator */}
        <div className="bg-[#080f1e] rounded-xl p-3 border border-[#1b2c4e]">
          <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Active Student Context</div>
          <div className="text-sm font-bold text-white mt-1">{studentName}</div>
          <div className="text-xs text-slate-400 mt-0.5">{studentEmail}</div>
          <div className="flex items-center gap-1.5 mt-2 bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 px-2 py-0.5 rounded text-[11px] font-medium w-fit">
            <Check className="w-3 h-3" /> MongoDB Connected
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-3 min-h-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">ChromaDB Embeddings</span>
            <button 
              onClick={selectAllDocs}
              className={`text-xs px-2 py-0.5 rounded transition cursor-pointer ${activeDocs.length === 0 ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-white bg-slate-900'}`}
            >
              All Docs
            </button>
          </div>

          <div className="flex flex-col gap-2 overflow-y-auto max-h-[220px] lg:flex-1 pr-1 scrollbar-none">
            {DOCUMENTS.map(doc => {
              const isSelected = activeDocs.length === 0 || activeDocs.includes(doc.id);
              return (
                <button
                  key={doc.id}
                  onClick={() => toggleDoc(doc.id)}
                  className={`text-left p-2.5 rounded-xl border text-xs transition flex items-start gap-2.5 cursor-pointer ${
                    isSelected 
                      ? 'bg-slate-900 border-indigo-500/50 text-white shadow-md' 
                      : 'bg-[#111928] border-[#1b2c4e] hover:border-slate-700 text-slate-400'
                  }`}
                >
                  <BookOpen className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`} />
                  <div>
                    <div className="font-bold line-clamp-1 text-slate-200">{doc.name}</div>
                    <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>{doc.category}</div>
                  </div>
                </button>
              );
            })}

            {/* User Uploaded Notes inside the RAG filter list */}
            {uploadedNotes.length > 0 && (
              <>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-2">Uploaded Study Material</div>
                {uploadedNotes.map(note => {
                  const isSelected = activeDocs.length === 0 || activeDocs.includes(note.id);
                  return (
                    <button
                      key={note.id}
                      onClick={() => toggleDoc(note.id)}
                      className={`text-left p-2.5 rounded-xl border text-xs transition flex items-start gap-2.5 cursor-pointer ${
                        isSelected 
                          ? 'bg-emerald-950/85 border-emerald-500/50 text-white shadow-md' 
                          : 'bg-[#111928] border-[#1b2c4e] hover:border-slate-700 text-slate-400'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 mt-0.5 text-emerald-400 shrink-0" />
                      <div>
                        <div className="font-bold line-clamp-1 text-slate-200">{note.name}</div>
                        <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-slate-200' : 'text-slate-400'}`}>Uploaded PDF/Text</div>
                      </div>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Chat screen */}
      <div id="chat-screen" className="lg:col-span-3 bg-[#0d1527] border border-[#172544] rounded-2xl flex flex-col overflow-hidden shadow-xl relative min-h-[480px] h-[550px] lg:h-full">
        
        {/* Chat header */}
        <div className="px-5 py-4 border-b border-[#172544] flex items-center justify-between bg-[#0d1527] z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white">
              <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">CampusAssist AI Helpdesk</div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Factual Grounding Active</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowContextPanel(!showContextPanel)}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-[#111928] text-slate-300 flex items-center gap-1.5 transition cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            {showContextPanel ? "Hide Details" : "Inspect Prompt Context"}
          </button>
        </div>

        {/* Dynamic Context Inspection Board (Slid down) */}
        {showContextPanel && (
          <div className="absolute top-[73px] left-0 right-0 bg-slate-950/95 text-slate-300 p-5 z-20 border-b border-[#172544] max-h-[300px] overflow-y-auto font-mono text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3 text-[11px] text-slate-400 uppercase tracking-wider font-bold">
              <span>Active RAG Prompt Payload</span>
              <span className="text-emerald-400">Grounding constraints enforced</span>
            </div>
            <div className="space-y-4">
              <div>
                <span className="text-amber-400 font-bold"># [SYSTEM INSTRUCTION PRESET]</span>
                <p className="text-slate-400 mt-1 leading-relaxed text-[11px]">
                  "Treat the context as the single source of truth. Do not rely on general world knowledge... If the answer is not present in the retrieved context, say so plainly... Never invent policy details."
                </p>
              </div>
              <div>
                <span className="text-purple-400 font-bold"># [STRUCTURED_DATA_PAYLOAD]</span>
                <pre className="text-slate-300 mt-1 bg-slate-900/60 p-2 rounded max-h-[100px] overflow-auto text-[11px]">
{`{
  "student": "${studentName}",
  "rollNo": "CS23B1042",
  "branch": "CSE",
  "attendance_summary": "DBMS: 89.4%, OS: 80.0%, DAA: 94.7%, CN: 72.2%"
}`}
                </pre>
              </div>
              <div>
                <span className="text-teal-400 font-bold"># [DOCUMENT_CONTEXT_CHUNKS]</span>
                <pre className="text-slate-300 mt-1 bg-slate-900/60 p-2 rounded max-h-[100px] overflow-auto text-[11px]">
{activeDocs.length === 0 
  ? `Including chunks from all 4 indexed institutional policy handbooks (${DOCUMENTS.length} files total).`
  : `Including chunks from selected document IDs: ${activeDocs.join(', ')}`}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Message feed */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#080f1e] space-y-4">
          {messages.map((msg) => {
            const isAI = msg.sender === 'assistant';
            return (
              <div 
                key={msg.id} 
                className={`flex gap-3 max-w-[85%] ${isAI ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                {isAI && (
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-md">
                    CA
                  </div>
                )}
                <div className="space-y-1">
                  <div className={`p-4 rounded-2xl text-slate-100 text-xs leading-relaxed shadow-md ${
                    isAI 
                      ? 'bg-[#111c33] border border-[#1f3054] rounded-tl-none' 
                      : 'bg-indigo-600 text-white border border-indigo-500 rounded-tr-none'
                  }`}>
                    {/* Render basic markdown bolding and line breaks */}
                    {msg.text.split('\n').map((para, i) => (
                      <p key={i} className={i > 0 ? 'mt-2' : ''}>
                        {para.split('**').map((chunk, j) => {
                          if (j % 2 === 1) return <strong key={j} className="font-extrabold text-white">{chunk}</strong>;
                          return chunk;
                        })}
                      </p>
                    ))}

                    {/* Metadata tags for grounding sources */}
                    {isAI && msg.contextUsed && (msg.contextUsed.structured?.length || msg.contextUsed.documents?.length) ? (
                      <div className="mt-3 pt-2 border-t border-[#1f3054] flex flex-wrap gap-1.5 items-center">
                        <span className="text-[9px] text-slate-400 font-mono flex items-center gap-1 mr-1">
                          <Database className="w-2.5 h-2.5 text-slate-500" /> Sources:
                        </span>
                        {msg.contextUsed.structured?.map(s => (
                          <span key={s} className="bg-slate-900/60 text-slate-300 border border-slate-800 text-[9px] px-1.5 py-0.5 rounded font-mono font-medium">
                            {s}
                          </span>
                        ))}
                        {msg.contextUsed.documents?.map(d => (
                          <span key={d} className="bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 text-[9px] px-1.5 py-0.5 rounded font-mono font-medium">
                            {d}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className={`text-[10px] text-slate-400 px-1 ${isAI ? 'text-left' : 'text-right'}`}>
                    {msg.timestamp}
                    {isAI && msg.category && (
                      <span className="ml-2 bg-[#1a294d] text-slate-300 border border-[#2b3f70] px-1.5 py-0.2 rounded-full text-[9px]">
                        {msg.category}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 max-w-[80%] mr-auto items-center">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 shrink-0 flex items-center justify-center text-white text-xs font-bold animate-pulse">
                CA
              </div>
              <div className="bg-[#111c33] border border-[#1f3054] p-4 rounded-2xl rounded-tl-none flex items-center gap-2 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                <span className="text-xs text-slate-400 ml-1 font-semibold">Grounding queries in ChromaDB...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested prompts container */}
        <div className="px-5 py-2.5 border-t border-[#172544] bg-[#0d1527] flex gap-2 overflow-x-auto select-none shrink-0 scrollbar-none">
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              onClick={() => setInputText(s.text)}
              className="text-[11px] text-slate-300 bg-[#111928] border border-slate-800 px-3 py-1.5 rounded-full hover:bg-slate-800 hover:text-white transition whitespace-nowrap cursor-pointer"
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Input box */}
        <form onSubmit={handleSend} className="p-4 border-t border-[#172544] bg-[#0d1527] flex gap-2 items-center">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Ask about attendance, timetable, placement policy, BCNF concepts, or fees...`}
            className="flex-1 bg-[#111928] border border-[#1f2a37] text-white placeholder-slate-500 rounded-xl px-4 py-3 text-xs focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:bg-[#111928] transition"
            disabled={loading}
          />
          <button
            type="submit"
            className="p-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition disabled:opacity-40 cursor-pointer"
            disabled={!inputText.trim() || loading}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
}
