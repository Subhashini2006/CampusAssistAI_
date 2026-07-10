export interface StudentProfile {
  name: string;
  rollNo: string;
  branch: string;
  semester: string;
  email: string;
  cgpa: number;
  attendance: {
    [subject: string]: {
      attended: number;
      total: number;
      percentage: number;
    };
  };
  hostel: {
    roomNo: string;
    block: string;
    warden: string;
    messType: string;
  } | null;
  transport: {
    routeNo: string;
    pickupPoint: string;
    timing: string;
    driverName: string;
    driverPhone: string;
  } | null;
  fees: FeeStatus;
  library: LibraryRecord[];
}

export interface TimetableItem {
  day: string;
  time: string;
  subject: string;
  room: string;
  faculty: string;
}

export interface ExamSchedule {
  date: string;
  time: string;
  subject: string;
  type: string;
  room: string;
}

export interface FeeStatus {
  total: number;
  paid: number;
  due: number;
  deadline: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  breakdown: {
    tuition: number;
    hostel: number;
    exam: number;
    library: number;
  };
}

export interface LibraryRecord {
  bookId: string;
  title: string;
  author: string;
  issueDate: string;
  dueDate: string;
  fine: number;
  status: 'Borrowed' | 'Returned' | 'Overdue';
}

export interface PlacementUpdate {
  company: string;
  role: string;
  package: string;
  driveDate: string;
  eligibility: string;
  status: 'Open' | 'Applied' | 'In Progress' | 'Closed';
}

export interface EventItem {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  description: string;
  category: 'Technical' | 'Cultural' | 'Sports' | 'Workshop';
  registered: boolean;
}

export interface DocumentInfo {
  id: string;
  name: string;
  size: string;
  category: string;
  contentSnippet: string;
  fullText: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  category?: string;
  contextUsed?: {
    structured?: string[];
    documents?: string[];
  };
}

export interface QuizQuestion {
  id: string;
  question: string;
  options?: string[];
  type: 'MCQ' | 'Short' | 'TF';
  correctAnswer: string;
  explanation?: string;
}

export interface QuizState {
  questions: QuizQuestion[];
  userAnswers: { [questionId: string]: string };
  submitted: boolean;
  score?: number;
}
