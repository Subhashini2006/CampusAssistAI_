import React, { useState } from 'react';
import { Upload, Trash2, FileText, CheckCircle, Sparkles, AlertCircle } from 'lucide-react';

interface Note {
  id: string;
  name: string;
  content: string;
  timestamp: string;
}

interface NoteUploaderProps {
  uploadedNotes: Note[];
  onUploadNote: (name: string, content: string) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
}

export default function NoteUploader({ uploadedNotes, onUploadNote, onDeleteNote }: NoteUploaderProps) {
  const [noteName, setNoteName] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteName.trim() || !noteContent.trim() || loading) return;

    setLoading(true);
    try {
      await onUploadNote(noteName.trim(), noteContent.trim());
      setNoteName("");
      setNoteContent("");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setNoteName(file.name);
        setNoteContent(text || "");
      };
      reader.readAsText(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setNoteName(file.name);
        setNoteContent(text || "");
      };
      reader.readAsText(file);
    }
  };

  return (
    <div id="note-uploader-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-slate-100">
      
      {/* Dynamic Uploader Drag/Drop Section */}
      <div className="lg:col-span-2 bg-[#0d1527] border border-[#172544] rounded-3xl p-6 shadow-xl space-y-5">
        <div>
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Upload className="w-4 h-4 text-emerald-400" />
            Upload Custom Academic Notes (RAG)
          </h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed font-semibold">
            Drag and drop study guides, assignments, or textbook snippets (.txt, .pdf, or paste below) to instantly embed them into your CampusAssist AI grounding scope.
          </p>
        </div>

        {/* Drag Drop Area */}
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-6 text-center transition flex flex-col items-center justify-center min-h-[140px] cursor-pointer ${
            dragActive 
              ? 'border-emerald-500 bg-emerald-950/15' 
              : 'border-[#172544] hover:border-indigo-500/60 bg-[#080f1e]'
          }`}
        >
          <input 
            type="file" 
            id="file-upload-input" 
            className="hidden" 
            accept=".txt,.pdf"
            onChange={handleFileSelect}
          />
          <label htmlFor="file-upload-input" className="cursor-pointer space-y-2 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-black text-indigo-400 hover:underline">Click to browse</span>
              <span className="text-xs text-slate-400"> or drag & drop files here</span>
            </div>
            <div className="text-[10px] text-slate-500">Supports text documents (.txt, .pdf)</div>
          </label>
        </div>

        {/* Custom Paste input */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Document Title</label>
            <input
              type="text"
              value={noteName}
              onChange={(e) => setNoteName(e.target.value)}
              placeholder="e.g. DBMS Normalization Practice notes.txt"
              className="w-full p-3 text-xs bg-[#111928] border border-[#1f2a37] text-white rounded-xl focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Document Content</label>
            <textarea
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Paste syllabus chunks, notes, or chapter paragraphs here..."
              className="w-full p-3 text-xs bg-[#111928] border border-[#1f2a37] text-white rounded-xl focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition min-h-[120px] placeholder-slate-500"
              required
            />
          </div>

          {success && (
            <div className="bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 p-3 rounded-xl flex items-center gap-2 text-xs font-bold">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Document loaded successfully! You can now query it in the Advisor Chatbot.</span>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading || !noteName.trim() || !noteContent.trim()}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-black text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Embed Study Notes
            </button>
          </div>
        </form>
      </div>

      {/* List of active uploaded notes */}
      <div className="bg-[#0d1527] border border-[#172544] rounded-3xl p-6 shadow-xl space-y-4 h-fit">
        <div>
          <h4 className="text-sm font-extrabold text-white">Your Indexed Study Files</h4>
          <p className="text-xs text-slate-400 mt-1 font-bold">Uploaded material available in your chat session context.</p>
        </div>

        <div className="space-y-2.5 max-h-[300px] overflow-y-auto">
          {uploadedNotes.length > 0 ? (
            uploadedNotes.map((note) => (
              <div key={note.id} className="p-3 border border-[#172544] rounded-xl bg-[#080f1e]/40 flex items-center justify-between gap-3 hover:bg-[#080f1e]/80 transition">
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 bg-indigo-950 text-indigo-400 rounded-lg shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-200 text-xs line-clamp-1">{note.name}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Uploaded at {note.timestamp}</div>
                  </div>
                </div>

                <button
                  onClick={() => onDeleteNote(note.id)}
                  className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-red-950/30 transition cursor-pointer"
                  title="Remove document from index"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-slate-400 text-xs font-bold space-y-1 bg-[#080f1e] rounded-2xl border border-dashed border-[#172544]">
              <AlertCircle className="w-5 h-5 mx-auto text-slate-500" />
              <div>No custom files indexed.</div>
              <div className="text-[10px] text-slate-500">Upload notes on the left.</div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
