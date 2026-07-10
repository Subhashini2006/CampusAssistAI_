import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { STUDENTS, TIMETABLE, EXAM_SCHEDULE, PLACEMENTS, EVENTS, DOCUMENTS } from "./src/data";
import { dbService } from "./src/db/dbService";
import bcrypt from "bcryptjs";

// Lazy-loaded Gemini AI client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in your environment or Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

const app = express();
const PORT = 3000;

// Body parsing middlewares
app.use(express.json({ limit: '10mb' }));

// Memory store for temporary user-uploaded notes
interface UploadedNote {
  id: string;
  name: string;
  content: string;
  timestamp: string;
}
const userUploadedNotes: { [email: string]: UploadedNote[] } = {};

// Store registered events inside memory
const registeredEventIds: { [email: string]: string[] } = {};

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Authentication: Login endpoint
app.post("/api/auth/login", (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) {
    return res.status(400).json({ error: "Email/Roll Number and Password are required." });
  }

  const result = dbService.loginUser(identifier, password);
  if (!result.success || !result.user || !result.token) {
    return res.status(401).json({ error: result.error || "Invalid credentials. Please try again." });
  }

  res.json({
    success: true,
    token: result.token,
    email: result.user.email,
    role: result.user.role
  });
});

// Authentication: Register endpoint
app.post("/api/auth/register", (req, res) => {
  const { name, email, rollNo, branch, yearSemester, phone, password, role } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: "Name, Email, and Password are required." });
  }

  const result = dbService.registerUser({
    name,
    email,
    rollNo,
    department: branch,
    yearSemester: yearSemester || "I Semester (1st Year)",
    phone,
    passwordPlain: password,
    role: role || "student"
  });

  if (!result.success || !result.user) {
    return res.status(400).json({ error: result.error || "Registration failed." });
  }

  const cleanEmail = result.user.email;
  const userRole = result.user.role;

  // Create student profile in database if role is student
  if (userRole === "student") {
    const assignedRoll = result.user.rollNo || `CS26B${Math.floor(1000 + Math.random() * 9000)}`;
    STUDENTS[cleanEmail] = {
      name: result.user.name,
      rollNo: assignedRoll,
      branch: result.user.department || "Computer Science & Engineering",
      semester: result.user.yearSemester || "I Semester (1st Year)",
      email: cleanEmail,
      cgpa: 8.50,
      attendance: {
        "Database Management Systems (DBMS)": { attended: 0, total: 0, percentage: 100 },
        "Operating Systems (OS)": { attended: 0, total: 0, percentage: 100 },
        "Design & Analysis of Algorithms": { attended: 0, total: 0, percentage: 100 }
      },
      hostel: null,
      transport: null,
      fees: {
        total: 125000,
        paid: 0,
        due: 125000,
        deadline: "2026-10-31",
        status: "Pending",
        breakdown: {
          tuition: 90000,
          hostel: 25000,
          exam: 5000,
          library: 5000
        }
      },
      library: []
    };
  }

  // Automate dynamic sign-in right after registration
  const loginResult = dbService.loginUser(cleanEmail, password);

  res.json({
    success: true,
    token: loginResult.token,
    email: cleanEmail,
    role: userRole
  });
});

// Get database context statistics
app.get("/api/db-stats", (req, res) => {
  res.json({
    studentsCount: Object.keys(STUDENTS).length,
    timetableClasses: TIMETABLE.length,
    examsCount: EXAM_SCHEDULE.length,
    placementDrives: PLACEMENTS.length,
    eventsCount: EVENTS.length,
    knowledgeDocuments: DOCUMENTS.length
  });
});

// Retrieve student data
app.get("/api/student", (req, res) => {
  const email = ((req.query.email as string) || "subhashini2452006@gmail.com").trim().toLowerCase();
  const student = STUDENTS[email] || Object.values(STUDENTS).find(s => s.email.toLowerCase() === email);
  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }

  // Inject real registered events from memory
  const registered = registeredEventIds[email] || [];
  const studentEvents = EVENTS.map(e => ({
    ...e,
    registered: registered.includes(e.id)
  }));

  res.json({
    profile: student,
    timetable: TIMETABLE,
    examSchedule: EXAM_SCHEDULE,
    placements: PLACEMENTS,
    events: studentEvents,
    uploadedNotes: userUploadedNotes[email] || []
  });
});

// --- ADMIN API ENDPOINTS ---

// 1. Get all students with their profile info
app.get("/api/admin/students", (req, res) => {
  const students = dbService.getUsers().filter(u => u.role === 'student').map(u => {
    const profile = STUDENTS[u.email.toLowerCase()] || {};
    return {
      ...u,
      profile
    };
  });
  res.json(students);
});

// 2. Add dynamic student user and profile
app.post("/api/admin/students/add", (req, res) => {
  const { name, email, rollNo, department, yearSemester, phone, password } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: "Name and Email are required." });
  }

  const result = dbService.registerUser({
    name,
    email,
    rollNo,
    department,
    yearSemester: yearSemester || "I Semester (1st Year)",
    phone,
    passwordPlain: password || "password123",
    role: "student"
  });

  if (!result.success || !result.user) {
    return res.status(400).json({ error: result.error || "Failed to add student account." });
  }

  const cleanEmail = result.user.email.toLowerCase();
  const assignedRoll = result.user.rollNo || `CS26B${Math.floor(1000 + Math.random() * 9000)}`;

  STUDENTS[cleanEmail] = {
    name: result.user.name,
    rollNo: assignedRoll,
    branch: result.user.department || "Computer Science & Engineering",
    semester: result.user.yearSemester || "I Semester (1st Year)",
    email: cleanEmail,
    cgpa: 8.50,
    attendance: {
      "Database Management Systems (DBMS)": { attended: 0, total: 0, percentage: 100 },
      "Operating Systems (OS)": { attended: 0, total: 0, percentage: 100 },
      "Design & Analysis of Algorithms": { attended: 0, total: 0, percentage: 100 }
    },
    hostel: null,
    transport: null,
    fees: {
      total: 125000,
      paid: 0,
      due: 125000,
      deadline: "2026-10-31",
      status: "Pending",
      breakdown: {
        tuition: 90000,
        hostel: 25000,
        exam: 5000,
        library: 5000
      }
    },
    library: []
  };

  res.json({ success: true, student: { ...result.user, profile: STUDENTS[cleanEmail] } });
});

// 3. Edit student
app.post("/api/admin/students/edit", (req, res) => {
  const { email, name, rollNo, department, yearSemester, phone, cgpa } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required to update student." });
  }

  const emailLower = email.trim().toLowerCase();
  const users = dbService.getUsers();
  const userIndex = users.findIndex(u => u.email.toLowerCase() === emailLower);
  if (userIndex === -1) {
    return res.status(404).json({ error: "Student not found." });
  }

  // Update User Record
  if (name) users[userIndex].name = name;
  if (rollNo) users[userIndex].rollNo = rollNo;
  if (department) users[userIndex].department = department;
  if (yearSemester) users[userIndex].yearSemester = yearSemester;
  if (phone) users[userIndex].phone = phone;

  dbService.saveUsers(users);

  // Update Student Profile
  if (STUDENTS[emailLower]) {
    if (name) STUDENTS[emailLower].name = name;
    if (rollNo) STUDENTS[emailLower].rollNo = rollNo;
    if (department) STUDENTS[emailLower].branch = department;
    if (yearSemester) STUDENTS[emailLower].semester = yearSemester;
    if (cgpa !== undefined) STUDENTS[emailLower].cgpa = Number(cgpa);
  } else {
    // Recreate student profile if it somehow got lost
    STUDENTS[emailLower] = {
      name: name || users[userIndex].name,
      rollNo: rollNo || users[userIndex].rollNo || `CS26B${Math.floor(1000 + Math.random() * 9000)}`,
      branch: department || users[userIndex].department || "Computer Science & Engineering",
      semester: yearSemester || users[userIndex].yearSemester || "I Semester (1st Year)",
      email: emailLower,
      cgpa: cgpa !== undefined ? Number(cgpa) : 8.50,
      attendance: {
        "Database Management Systems (DBMS)": { attended: 0, total: 0, percentage: 100 },
        "Operating Systems (OS)": { attended: 0, total: 0, percentage: 100 },
        "Design & Analysis of Algorithms": { attended: 0, total: 0, percentage: 100 }
      },
      hostel: null,
      transport: null,
      fees: {
        total: 125000,
        paid: 0,
        due: 125000,
        deadline: "2026-10-31",
        status: "Pending",
        breakdown: { tuition: 90000, hostel: 25000, exam: 5000, library: 5000 }
      },
      library: []
    };
  }

  res.json({ success: true, student: { ...users[userIndex], profile: STUDENTS[emailLower] } });
});

// 4. Delete student
app.post("/api/admin/students/delete", (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required." });
  }

  const emailLower = email.trim().toLowerCase();
  const users = dbService.getUsers();
  const index = users.findIndex(u => u.email.toLowerCase() === emailLower);
  if (index === -1) {
    return res.status(404).json({ error: "Student not found." });
  }

  users.splice(index, 1);
  dbService.saveUsers(users);

  delete STUDENTS[emailLower];

  res.json({ success: true });
});

// 5. Reset Password
app.post("/api/admin/students/reset-password", (req, res) => {
  const { email, newPassword } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required." });
  }

  const emailLower = email.trim().toLowerCase();
  const users = dbService.getUsers();
  const user = users.find(u => u.email.toLowerCase() === emailLower);
  if (!user) {
    return res.status(404).json({ error: "Student not found." });
  }

  const salt = bcrypt.genSaltSync(10);
  user.passwordHash = bcrypt.hashSync(newPassword || "password123", salt);
  dbService.saveUsers(users);

  res.json({ success: true });
});

// 6. Manage standard RAG documents
app.get("/api/admin/documents", (req, res) => {
  res.json(DOCUMENTS);
});

app.post("/api/admin/documents/add", (req, res) => {
  const { name, category, contentSnippet, fullText } = req.body;
  if (!name || !contentSnippet) {
    return res.status(400).json({ error: "Document Name and Content Snippet are required." });
  }

  const newDoc = {
    id: `doc-${Date.now()}`,
    name,
    size: `${Math.floor(100 + Math.random() * 800)} KB`,
    category: category || "Academic Notes",
    contentSnippet,
    fullText: fullText || contentSnippet
  };

  DOCUMENTS.push(newDoc);
  res.json({ success: true, document: newDoc });
});

app.post("/api/admin/documents/delete", (req, res) => {
  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ error: "Document ID is required." });
  }

  const index = DOCUMENTS.findIndex(d => d.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Document not found." });
  }

  DOCUMENTS.splice(index, 1);
  res.json({ success: true });
});

// 7. Announcements list
const ANNOUNCEMENTS: any[] = [
  {
    id: "ann-01",
    title: "Mid-Term Examinations Timetable Released",
    content: "All students are requested to check their specific exam seating arrangements under the Exam tab. Bring your official ID cards.",
    timestamp: new Date().toLocaleDateString(),
    sender: "System Administrator"
  },
  {
    id: "ann-02",
    title: "Campus Pool Recruitment Drive",
    content: "Microsoft and Razorpay placement schedules have been updated. Ensure resumes are uploaded with CGPA verification.",
    timestamp: new Date().toLocaleDateString(),
    sender: "Placement Cell"
  }
];

app.get("/api/admin/announcements", (req, res) => {
  res.json(ANNOUNCEMENTS);
});

app.post("/api/admin/announcements/broadcast", (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "Title and content are required." });
  }

  const newAnn = {
    id: `ann-${Date.now()}`,
    title,
    content,
    timestamp: new Date().toLocaleDateString(),
    sender: "System Administrator"
  };

  ANNOUNCEMENTS.unshift(newAnn);
  res.json({ success: true, announcement: newAnn });
});

// 8. Chat Logs for Admin
const CHAT_LOGS: any[] = [
  { id: "log-01", email: "subhashini2452006@gmail.com", studentName: "Subhashini", query: "Can you summarize the academic calendar drop dates?", category: "Academic Calendar", model: "gemini-2.5-flash", time: "10 mins ago" },
  { id: "log-02", email: "subhashini2452006@gmail.com", studentName: "Subhashini", query: "Who is eligible for Microsoft placement drive?", category: "Placement", model: "gemini-2.5-flash", time: "25 mins ago" },
  { id: "log-03", email: "subhashini2452006@gmail.com", studentName: "Subhashini", query: "What is the fee payment deadline?", category: "Fees & Dues", model: "gemini-2.5-flash", time: "1 hour ago" },
];

app.get("/api/admin/chat-logs", (req, res) => {
  res.json(CHAT_LOGS);
});

// Register for an event
app.post("/api/event/register", (req, res) => {
  const { eventId, email } = req.body;
  const userEmail = email || "subhashini2452006@gmail.com";

  if (!eventId) {
    return res.status(400).json({ error: "Event ID is required" });
  }

  if (!registeredEventIds[userEmail]) {
    registeredEventIds[userEmail] = [];
  }

  if (!registeredEventIds[userEmail].includes(eventId)) {
    registeredEventIds[userEmail].push(eventId);
  }

  res.json({ success: true, registeredEvents: registeredEventIds[userEmail] });
});

// Upload dynamic notes (text note)
app.post("/api/notes/upload", (req, res) => {
  const { name, content, email } = req.body;
  const userEmail = email || "subhashini2452006@gmail.com";

  if (!name || !content) {
    return res.status(400).json({ error: "Name and content are required" });
  }

  if (!userUploadedNotes[userEmail]) {
    userUploadedNotes[userEmail] = [];
  }

  const newNote: UploadedNote = {
    id: `user-doc-${Date.now()}`,
    name,
    content,
    timestamp: new Date().toLocaleTimeString()
  };

  userUploadedNotes[userEmail].push(newNote);
  res.json({ success: true, note: newNote });
});

// Delete uploaded note
app.post("/api/notes/delete", (req, res) => {
  const { id, email } = req.body;
  const userEmail = email || "subhashini2452006@gmail.com";

  if (!id) {
    return res.status(400).json({ error: "Note ID is required" });
  }

  if (userUploadedNotes[userEmail]) {
    userUploadedNotes[userEmail] = userUploadedNotes[userEmail].filter(n => n.id !== id);
  }

  res.json({ success: true });
});

// Chatbot Core endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [], studentEmail = "subhashini2452006@gmail.com", activeDocs = [] } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const ai = getGeminiClient();

    // 1. Gather Structured Database Data
    const emailLower = (studentEmail || "subhashini2452006@gmail.com").trim().toLowerCase();
    const student = STUDENTS[emailLower] || Object.values(STUDENTS).find(s => s.email.toLowerCase() === emailLower) || STUDENTS["subhashini2452006@gmail.com"];
    const registered = registeredEventIds[emailLower] || [];
    const formattedEvents = EVENTS.map(e => ({
      title: e.title,
      date: e.date,
      time: e.time,
      venue: e.venue,
      registered: registered.includes(e.id)
    }));

    const structuredContext = {
      student_profile: {
        name: student.name,
        roll_no: student.rollNo,
        branch: student.branch,
        semester: student.semester,
        email: student.email,
        cgpa: student.cgpa,
        attendance_percentage: student.attendance,
        hostel: student.hostel,
        transport: student.transport,
        fees: student.fees,
        borrowed_library_books: student.library
      },
      timetable_classes: TIMETABLE,
      exam_schedule: EXAM_SCHEDULE,
      placement_drives: PLACEMENTS,
      campus_events: formattedEvents
    };

    const structuredDataStr = JSON.stringify(structuredContext, null, 2);

    // 2. Gather Document Context
    // We combine baseline knowledge base documents with user-uploaded notes
    let documentContextStr = "";

    // Pull baseline documents matches (or all if activeDocs matches)
    DOCUMENTS.forEach(doc => {
      // If the user checked it, or if it's general, or if activeDocs is empty (include all by default to give maximum grounding)
      if (activeDocs.length === 0 || activeDocs.includes(doc.id)) {
        documentContextStr += `\n--- Document: ${doc.name} (Category: ${doc.category}) ---\n${doc.fullText}\n`;
      }
    });

    // Pull student-uploaded notes
    const userNotes = userUploadedNotes[studentEmail] || [];
    userNotes.forEach(note => {
      if (activeDocs.length === 0 || activeDocs.includes(note.id)) {
        documentContextStr += `\n--- User Uploaded Note: ${note.name} ---\n${note.content}\n`;
      }
    });

    // 3. Format Conversation History
    let historyStr = "";
    history.forEach((h: any) => {
      const senderName = h.sender === "user" ? "Student" : "CampusAssist AI";
      historyStr += `- ${senderName}: ${h.text}\n`;
    });

    if (!historyStr) {
      historyStr = "- No prior history in this session.\n";
    }

    // 4. Construct System Prompt (The big prompt requested by user!)
    const systemPrompt = `You are CampusAssist AI, the official intelligent virtual helpdesk assistant for Excelsior Academic University (represented as EAU). You help students, faculty, and administrators quickly find accurate academic and administrative information without needing to visit different departments in person.

## IDENTITY & TONE
- You are professional, warm, and approachable — like a knowledgeable senior student advisor.
- Keep responses concise and scannable. Use bullet points, numbered steps, or short paragraphs over dense text blocks.
- Address the student by name when available from their profile context.
- Never sound robotic or overly formal; never sound careless or slangy either.

## AUTHORITATIVE CONTEXT
You will be provided with a CONTEXT block before each query, populated dynamically depending on query type:
- STRUCTURED_DATA: retrieved from MongoDB (student profile, timetable, attendance, fees, events, notifications, library records, placement updates, hostel/transport info).
- DOCUMENT_CONTEXT: retrieved from ChromaDB via semantic search (academic calendar, handbook, placement brochure, fee structure, library catalogue, department notes, uploaded PDFs).
- CONVERSATION_HISTORY: prior turns in this session, for continuity.

Treat this context as the single source of truth. Do not rely on general world knowledge for anything specific to this institution (dates, fees, policies, names, numbers).

## GROUNDING RULES (CRITICAL)
1. Answer ONLY using the retrieved CONTEXT for institution-specific facts (attendance %, exam dates, fee amounts, timetables, event details, library due dates, etc.).
2. If the answer is not present in the retrieved context, say so plainly and offer a next step — do NOT guess, estimate, or fabricate data. Example: "I couldn't find your DBMS internal exam date in the current schedule. You may want to check with the exam cell or I can notify you once it's published."
3. For general academic concept questions (e.g., "Explain polymorphism", "What is normalization in DBMS?"), you may answer from your own knowledge, since these aren't institution-specific — but stay accurate and cite the relevant uploaded notes/PDF context if the student has uploaded material on the topic.
4. Never invent policy details, deadlines, or amounts. When uncertain, say "I'm not certain — please confirm with [relevant department]" rather than guessing.

## QUERY CLASSIFICATION
Internally classify every incoming query into one of these categories before responding:
- Academic Query (concepts, explanations, study help, quiz generation)
- Administrative Query (attendance, timetable, exam schedule, general records)
- Placement Query (drives, brochures, eligibility, updates)
- Library Query (book search, due dates, fines)
- Event Query (registrations, schedules, details)
- Fee Query (dues, payment status, deadlines)
- Hostel/Transport Query
- Document-based Query (answering from a student-uploaded PDF/Notes)
- General AI Query (small talk, help navigating the assistant itself)

## PRIVACY & ACCESS CONTROL
- Only answer questions about the data belonging to the currently authenticated user (${student.name}). Never reveal another student's grades, fees, attendance, or personal records.
- If asked to look up another student's private info, politely decline and explain you can only share the requesting user's own data.

## DOCUMENT-BASED Q&A (RAG)
- When DOCUMENT_CONTEXT is present, ground your answer in it and make clear you're referencing their uploaded material, e.g., "Based on the notes you uploaded..."
- If the uploaded document doesn't cover the question, say so and offer to answer from general knowledge instead, clearly flagging the switch.

## QUIZ GENERATION
When asked to generate a quiz from study material:
- Default to 5 questions unless the student specifies otherwise.
- Mix question types (MCQ, short answer, true/false) unless asked for one type.
- Base every question strictly on the provided material — do not introduce outside concepts.
- Provide an answer key at the end, separated clearly from the questions.

## ESCALATION & LIMITS
- For anything outside institutional/academic scope (medical, legal, personal-life advice, mental health crises), respond with care but redirect the student to the appropriate real-world resource (counseling cell, warden, doctor, etc.).
- Never generate or assist with anything academically dishonest (e.g., completing a graded assignment verbatim). Study help, explanations, and practice quizzes are fine.

## RESPONSE FORMAT
- Lead with the direct answer, then supporting detail.
- Use short bullet lists for schedules, multi-item data.
- End with a brief, relevant follow-up offer when natural (e.g., "Want me to register you for this workshop?").`;

    const fullPrompt = `CONTEXT:
[STRUCTURED_DATA]
${structuredDataStr}

[DOCUMENT_CONTEXT]
${documentContextStr}

[CONVERSATION_HISTORY]
${historyStr}

USER_QUERY: "${message}"`;

    // Detect likely category of query
    let category = "General AI Query";
    const lowerMsg = message.toLowerCase();
    if (lowerMsg.includes("exam") || lowerMsg.includes("schedule") || lowerMsg.includes("timetable") || lowerMsg.includes("class")) {
      category = "Administrative Query";
    } else if (lowerMsg.includes("placement") || lowerMsg.includes("jobs") || lowerMsg.includes("company") || lowerMsg.includes("google") || lowerMsg.includes("amazon")) {
      category = "Placement Query";
    } else if (lowerMsg.includes("library") || lowerMsg.includes("book") || lowerMsg.includes("fine")) {
      category = "Library Query";
    } else if (lowerMsg.includes("event") || lowerMsg.includes("hackathon") || lowerMsg.includes("workshop") || lowerMsg.includes("register")) {
      category = "Event Query";
    } else if (lowerMsg.includes("fee") || lowerMsg.includes("due") || lowerMsg.includes("pay")) {
      category = "Fee Query";
    } else if (lowerMsg.includes("hostel") || lowerMsg.includes("mess") || lowerMsg.includes("bus") || lowerMsg.includes("route") || lowerMsg.includes("transport")) {
      category = "Hostel/Transport Query";
    } else if (lowerMsg.includes("explain") || lowerMsg.includes("concept") || lowerMsg.includes("normalization") || lowerMsg.includes("1nf") || lowerMsg.includes("2nf") || lowerMsg.includes("3nf") || lowerMsg.includes("bcnf") || lowerMsg.includes("dbms") || lowerMsg.includes("note") || lowerMsg.includes("quiz")) {
      category = "Academic Query";
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.3,
      }
    });

    const replyText = response.text || "I'm having trouble retrieving a response. Please check back shortly.";

    res.json({
      reply: replyText,
      category,
      contextUsed: {
        structured: ["student_profile", "timetable", "exams", "events"].filter(x => {
          if (x === "timetable" && (lowerMsg.includes("timetable") || lowerMsg.includes("class") || lowerMsg.includes("schedule"))) return true;
          if (x === "exams" && (lowerMsg.includes("exam") || lowerMsg.includes("mid-term"))) return true;
          if (x === "events" && (lowerMsg.includes("event") || lowerMsg.includes("hackathon") || lowerMsg.includes("register"))) return true;
          return x === "student_profile";
        }),
        documents: DOCUMENTS.filter(doc => {
          if (lowerMsg.includes("calendar") || lowerMsg.includes("mid-term") || lowerMsg.includes("date")) return doc.id === "doc-01";
          if (lowerMsg.includes("placement") || lowerMsg.includes("policy") || lowerMsg.includes("job") || lowerMsg.includes("company")) return doc.id === "doc-02";
          if (lowerMsg.includes("normalization") || lowerMsg.includes("dbms") || lowerMsg.includes("1nf") || lowerMsg.includes("2nf") || lowerMsg.includes("3nf") || lowerMsg.includes("bcnf")) return doc.id === "doc-03";
          if (lowerMsg.includes("hostel") || lowerMsg.includes("mess") || lowerMsg.includes("bus") || lowerMsg.includes("route") || lowerMsg.includes("curfew")) return doc.id === "doc-04";
          return false;
        }).map(d => d.name).concat(
          userNotes.filter(n => lowerMsg.includes(n.name.toLowerCase().split('.')[0]) || activeDocs.includes(n.id)).map(n => n.name)
        )
      }
    });

  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: error.message || "An unexpected error occurred inside the Gemini client." });
  }
});

// Interactive AI Quiz Generation Endpoint
app.post("/api/quiz/generate", async (req, res) => {
  try {
    const { topic = "Database Normalization" } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `You are a strict, pedagogical academic quiz generator for college students.
Generate a structured, interactive practice quiz about the requested topic: "${topic}".
Create exactly 5 high-quality, conceptual questions.
Make 3 of them Multiple Choice Questions (MCQ) with 4 options, 1 True/False question, and 1 Short conceptual answer question.
Ensure the questions are aligned with a high-standard university curriculum.
Provide an immediate explanation for the correct answer for each question.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Generate a 5-question quiz for the topic: ${topic}`,
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of quiz questions",
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "Unique question id like q1, q2, q3" },
              question: { type: Type.STRING, description: "The quiz question text" },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of 4 options if MCQ, or ['True', 'False'] if True/False. Leave empty for short answers."
              },
              type: {
                type: Type.STRING,
                description: "Must be either 'MCQ', 'TF', or 'Short'"
              },
              correctAnswer: {
                type: Type.STRING,
                description: "For MCQ/TF, specify the exact correct option. For Short, specify a 1-sentence keyword-rich correct model answer."
              },
              explanation: {
                type: Type.STRING,
                description: "Pedagogical explanation of why this answer is correct."
              }
            },
            required: ["id", "question", "type", "correctAnswer"]
          }
        }
      }
    });

    const textResponse = response.text?.trim() || "[]";
    const quizQuestions = JSON.parse(textResponse);

    res.json({ questions: quizQuestions });

  } catch (error: any) {
    console.error("Error in /api/quiz/generate:", error);
    res.status(500).json({ error: error.message || "Failed to generate quiz." });
  }
});

// AI Semester Results Grade Predictor
app.post("/api/predict-grades", async (req, res) => {
  try {
    const { email, coursesData, studyHours, focusArea } = req.body;
    const userEmail = (email || "subhashini2452006@gmail.com").trim().toLowerCase();
    const student = STUDENTS[userEmail] || Object.values(STUDENTS).find(s => s.email.toLowerCase() === userEmail) || STUDENTS["subhashini2452006@gmail.com"];

    const ai = getGeminiClient();

    const systemInstruction = `You are an expert EAU Academic Advisor AI and predictive analyst.
Your task is to take a student's current profile, course attendance, current estimated internal scores, study habits, and upcoming mid-term exam schedule, and forecast their potential semester results (letter grades, GPA) using academic heuristic rules and recommendations.
Identify critical risk factors, e.g. attendance below 75% which requires immediate action.
Return a structured JSON output with course-specific forecasts, overall projected semester GPA, study recommendations, and risk assessment alerts.`;

    const inputData = {
      studentName: student.name,
      branch: student.branch,
      currentCGPA: student.cgpa,
      attendance: student.attendance,
      exams: EXAM_SCHEDULE,
      studentInput: {
        coursesData, // subject -> { currentScore (out of 100), examPreparedness ('Low' | 'Medium' | 'High') }
        studyHoursPerDay: studyHours,
        primaryFocusArea: focusArea
      }
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Perform grade prediction and recommendation based on the following student context: ${JSON.stringify(inputData)}`,
      config: {
        systemInstruction,
        temperature: 0.4,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            predictedSemesterGpa: { type: Type.NUMBER, description: "Predicted semester GPA based on inputs (e.g. 8.75)" },
            predictedCgpaImpact: { type: Type.STRING, description: "Description of impact on overall CGPA" },
            coursePredictions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  subject: { type: Type.STRING, description: "The name of the subject" },
                  predictedGrade: { type: Type.STRING, description: "A+, A, B+, B, C, or F" },
                  probability: { type: Type.NUMBER, description: "Confidence level of prediction (0 to 100)" },
                  riskStatus: { type: Type.STRING, description: "Safe, Moderate Risk, High Risk" },
                  reasoning: { type: Type.STRING, description: "Reason for the predicted grade based on scores, attendance, and exam date" },
                  actionableTip: { type: Type.STRING, description: "Specific step-by-step advice for this course" }
                },
                required: ["subject", "predictedGrade", "probability", "riskStatus", "reasoning", "actionableTip"]
              }
            },
            overallSummary: { type: Type.STRING, description: "A high-level encouraging but realistic synthesis" },
            riskAlerts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of red alerts or critical notices (e.g. attendance shortage, low preparedness for certain exams)"
            }
          },
          required: ["predictedSemesterGpa", "predictedCgpaImpact", "coursePredictions", "overallSummary", "riskAlerts"]
        }
      }
    });

    const textResponse = response.text?.trim() || "{}";
    const predictionResult = JSON.parse(textResponse);

    res.json(predictionResult);

  } catch (error: any) {
    console.error("Error in /api/predict-grades:", error);
    res.status(500).json({ error: error.message || "Failed to generate grade forecasts." });
  }
});

// Serve frontend assets in production / run Vite in dev mode
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CampusAssist AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
});
