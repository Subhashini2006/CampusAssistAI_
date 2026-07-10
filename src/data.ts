import { StudentProfile, TimetableItem, ExamSchedule, PlacementUpdate, EventItem, DocumentInfo } from './types';

export const STUDENTS: { [email: string]: StudentProfile } = {
  "subhashini2452006@gmail.com": { // Map the user's logged-in email to Siddharth Sharma
    name: "Siddharth Sharma",
    rollNo: "CS23B1042",
    branch: "Computer Science & Engineering",
    semester: "V Semester (3rd Year)",
    email: "subhashini2452006@gmail.com",
    cgpa: 8.92,
    attendance: {
      "Database Management Systems (DBMS)": { attended: 34, total: 38, percentage: 89.4 },
      "Operating Systems (OS)": { attended: 32, total: 40, percentage: 80.0 },
      "Design & Analysis of Algorithms": { attended: 36, total: 38, percentage: 94.7 },
      "Computer Networks (CN)": { attended: 26, total: 36, percentage: 72.2 }, // Overdue alert / critical attendance
      "Technical Communication": { attended: 18, total: 20, percentage: 90.0 }
    },
    hostel: {
      roomNo: "B-402",
      block: "Aryabhata Boys Hostel",
      warden: "Dr. K. R. Prasad",
      messType: "North Indian Veg & Non-Veg"
    },
    transport: {
      routeNo: "Bus Route 12",
      pickupPoint: "Koramangala 3rd Block (Near Water Tank)",
      timing: "07:15 AM",
      driverName: "Manjunath Gowda",
      driverPhone: "+91 98450 12345"
    },
    fees: {
      total: 125000,
      paid: 95000,
      due: 30000,
      deadline: "2026-08-15",
      status: "Pending",
      breakdown: {
        tuition: 90000,
        hostel: 25000,
        exam: 5000,
        library: 5000
      }
    },
    library: [
      {
        bookId: "LIB-CSE-501",
        title: "Introduction to Algorithms (CLRS)",
        author: "Thomas H. Cormen",
        issueDate: "2026-06-15",
        dueDate: "2026-07-05",
        fine: 0,
        status: "Borrowed"
      },
      {
        bookId: "LIB-CSE-124",
        title: "Operating System Concepts",
        author: "Silberschatz & Galvin",
        issueDate: "2026-05-10",
        dueDate: "2026-06-10",
        fine: 120,
        status: "Overdue"
      }
    ]
  },
  "ananya.iyer@college.edu": {
    name: "Ananya Iyer",
    rollNo: "EC24B2019",
    branch: "Electronics & Communication Engineering",
    semester: "III Semester (2nd Year)",
    email: "ananya.iyer@college.edu",
    cgpa: 9.41,
    attendance: {
      "Digital Electronics": { attended: 28, total: 30, percentage: 93.3 },
      "Signals and Systems": { attended: 26, total: 32, percentage: 81.3 },
      "Electronic Circuits": { attended: 29, total: 30, percentage: 96.7 },
      "Network Theory": { attended: 22, total: 28, percentage: 78.6 },
      "Environmental Science": { attended: 14, total: 16, percentage: 87.5 }
    },
    hostel: {
      roomNo: "C-112",
      block: "Gargi Girls Hostel",
      warden: "Prof. Sudha Murthy",
      messType: "South Indian Special Veg"
    },
    transport: null, // Hosteler
    fees: {
      total: 130000,
      paid: 130000,
      due: 0,
      deadline: "2026-08-15",
      status: "Paid",
      breakdown: {
        tuition: 90000,
        hostel: 30000,
        exam: 5000,
        library: 5000
      }
    },
    library: [
      {
        bookId: "LIB-ECE-082",
        title: "Digital Design",
        author: "M. Morris Mano",
        issueDate: "2026-06-20",
        dueDate: "2026-07-10",
        fine: 0,
        status: "Borrowed"
      }
    ]
  }
};

export const TIMETABLE: TimetableItem[] = [
  // Siddharth (CSE 3rd Year - Sem 5)
  { day: "Monday", time: "09:00 AM - 10:30 AM", subject: "Database Management Systems (DBMS)", room: "LHC-101", faculty: "Dr. Ramesh Verma" },
  { day: "Monday", time: "11:00 AM - 12:30 PM", subject: "Operating Systems (OS)", room: "LHC-101", faculty: "Dr. Sunita Mehta" },
  { day: "Monday", time: "02:00 PM - 04:00 PM", subject: "DBMS Lab (Batch A)", room: "Lab-3", faculty: "Dr. Ramesh Verma" },

  { day: "Tuesday", time: "09:00 AM - 10:30 AM", subject: "Design & Analysis of Algorithms", room: "LHC-101", faculty: "Dr. Amit Patwardhan" },
  { day: "Tuesday", time: "11:00 AM - 12:30 PM", subject: "Computer Networks (CN)", room: "LHC-101", faculty: "Prof. Anil Kapoor" },
  { day: "Tuesday", time: "02:00 PM - 03:30 PM", subject: "Technical Communication", room: "LHC-103", faculty: "Mrs. Sarah Thomas" },

  { day: "Wednesday", time: "09:00 AM - 10:30 AM", subject: "Database Management Systems (DBMS)", room: "LHC-101", faculty: "Dr. Ramesh Verma" },
  { day: "Wednesday", time: "11:00 AM - 12:30 PM", subject: "Operating Systems (OS)", room: "LHC-101", faculty: "Dr. Sunita Mehta" },
  { day: "Wednesday", time: "02:00 PM - 05:00 PM", subject: "OS Lab (Batch A)", room: "Lab-5", faculty: "Dr. Sunita Mehta" },

  { day: "Thursday", time: "09:00 AM - 10:30 AM", subject: "Design & Analysis of Algorithms", room: "LHC-101", faculty: "Dr. Amit Patwardhan" },
  { day: "Thursday", time: "11:00 AM - 12:30 PM", subject: "Computer Networks (CN)", room: "LHC-101", faculty: "Prof. Anil Kapoor" },

  { day: "Friday", time: "09:00 AM - 10:30 AM", subject: "Database Management Systems (DBMS)", room: "LHC-101", faculty: "Dr. Ramesh Verma" },
  { day: "Friday", time: "11:00 AM - 12:30 PM", subject: "Operating Systems (OS)", room: "LHC-101", faculty: "Dr. Sunita Mehta" },
  { day: "Friday", time: "02:00 PM - 03:30 PM", subject: "Design & Analysis of Algorithms", room: "LHC-101", faculty: "Dr. Amit Patwardhan" }
];

export const EXAM_SCHEDULE: ExamSchedule[] = [
  { date: "2026-07-25", time: "09:30 AM - 12:30 PM", subject: "Database Management Systems (DBMS)", type: "Mid-Term Examination", room: "LHC-101" },
  { date: "2026-07-26", time: "09:30 AM - 12:30 PM", subject: "Operating Systems (OS)", type: "Mid-Term Examination", room: "LHC-101" },
  { date: "2026-07-27", time: "09:30 AM - 12:30 PM", subject: "Design & Analysis of Algorithms", type: "Mid-Term Examination", room: "LHC-102" },
  { date: "2026-07-28", time: "09:30 AM - 12:30 PM", subject: "Computer Networks (CN)", type: "Mid-Term Examination", room: "LHC-102" },
  { date: "2026-07-29", time: "09:30 AM - 11:30 AM", subject: "Technical Communication", type: "Mid-Term Examination", room: "LHC-103" }
];

export const PLACEMENTS: PlacementUpdate[] = [
  { company: "Google", role: "Software Engineering Intern", package: "2.5 Lakhs/Month", driveDate: "2026-08-05", eligibility: "CSE/IT, CGPA >= 8.5, No Active Backlogs", status: "Open" },
  { company: "Amazon", role: "Software Development Engineer (Full Time)", package: "44 LPA", driveDate: "2026-08-10", eligibility: "CSE/ISE/ECE, CGPA >= 8.0", status: "Applied" },
  { company: "Texas Instruments", role: "Hardware Engineer (Full Time)", package: "28 LPA", driveDate: "2026-08-18", eligibility: "ECE/EE, CGPA >= 8.0", status: "Open" },
  { company: "Microsoft", role: "SDE Intern (Summer 2027)", package: "1.5 Lakhs/Month", driveDate: "2026-09-02", eligibility: "Open to All Branches, CGPA >= 7.5", status: "Open" },
  { company: "Tata Consultancy Services (TCS)", role: "Ninja / Digital Developer", package: "3.6 - 7.5 LPA", driveDate: "2026-09-12", eligibility: "All Branches, CGPA >= 6.0", status: "Open" }
];

export const EVENTS: EventItem[] = [
  {
    id: "evt-001",
    title: "HackVerse 2026 — Annual 36-Hour Hackathon",
    date: "2026-07-18",
    time: "09:00 AM onwards",
    venue: "Main Auditorium & CSE Seminar Hall",
    description: "Our flagship national hackathon. Themes include GenAI, Web3, FinTech, and Sustainable Tech. Cash prizes up to 2 Lakhs, free food, and exciting merchandise!",
    category: "Technical",
    registered: false
  },
  {
    id: "evt-002",
    title: "Workshop on Next-Gen Frontend Architectures (React 19 & Next 15)",
    date: "2026-07-12",
    time: "02:00 PM - 05:00 PM",
    venue: "Lab-3, IT Block",
    description: "Hands-on masterclass detailing Server Actions, Suspense patterns, hydration strategies, and Tailwind CSS v4 in React 19.",
    category: "Workshop",
    registered: true
  },
  {
    id: "evt-003",
    title: "Symphony 2026 — Inter-Collegiate Cultural Festival",
    date: "2026-10-04",
    time: "10:00 AM - 10:00 PM",
    venue: "Campus Open Grounds",
    description: "Celebrate music, dance, theater, and arts! Featuring a headline performance by a surprise Bollywood artist. Registrations open soon.",
    category: "Cultural",
    registered: false
  },
  {
    id: "evt-004",
    title: "Annual Sports Meet — Athletic Trials",
    date: "2026-07-20",
    time: "06:30 AM - 11:00 AM",
    venue: "Sports Complex & Track",
    description: "Trials for 100m, 200m, 4x100m relay, long jump, and shot put for selection into the University Athletic Team.",
    category: "Sports",
    registered: false
  }
];

export const DOCUMENTS: DocumentInfo[] = [
  {
    id: "doc-01",
    name: "Academic Calendar Fall 2026.pdf",
    size: "420 KB",
    category: "Academic Calendar",
    contentSnippet: "Important dates for Fall Semester 2026: Semester begins July 10, 2026. Last day to drop/add courses: July 20, 2026. Mid-Term exams: July 25 - July 30, 2026. Dussehra Holidays: October 5 - October 12, 2026. End-Semester exams: November 15 - November 30, 2026.",
    fullText: `EXCELSIOR ACADEMIC UNIVERSITY
OFFICIAL ACADEMIC CALENDAR — FALL SEMESTER 2026

1. REGISTRATION AND ENROLLMENT:
- Course registration portal opens: June 25, 2026
- Fee payment deadline: July 5, 2026
- Commencement of classes (all semesters): July 10, 2026
- Course Add/Drop / Section change deadline: July 20, 2026 (strictly enforced)

2. EXAMINATIONS & EVALUATION:
- Continuous Assessment Test 1 (CAT-1): August 10 - August 14, 2026
- Mid-Term / Continuous Assessment Test 2 (CAT-2): July 25 - July 30, 2026
- Lab End-Term Evaluations: November 8 - November 12, 2026
- Theory End-Semester Exams: November 15 - November 30, 2026
- Grade Announcement Date: December 10, 2026

3. HOLIDAYS & VACATIONS:
- Independence Day: August 15, 2026
- Dussehra Break: October 5 - October 12, 2026
- Diwali Holidays: November 1 - November 3, 2026
- Semester Recess (Winter Break): December 1, 2026 - January 4, 2027

4. ATTENDANCE NORMS:
- Standard attendance requirement is 75% for each course to sit for End-Semester examinations.
- Medical shortage buffer allows up to 65% with official medical certifications submitted to the Dean of Academics within 3 working days of return to campus.`
  },
  {
    id: "doc-02",
    name: "Placement Policy & Brochure 2026.pdf",
    size: "1.2 MB",
    category: "Placement Handbook",
    contentSnippet: "Placement eligibility criteria: Minimum CGPA of 6.0, no active backlogs. Training sessions are mandatory. Resume verification starts July 1, 2026. Google drive on Aug 5, Amazon drive on Aug 10. Maximum of two offers allowed if second is dream offer.",
    fullText: `EXCELSIOR ACADEMIC UNIVERSITY — TRAINING & PLACEMENT CELL
CAMPUS PLACEMENT POLICY & BROCHURE 2026

1. ELIGIBILITY CRITERIA:
- Minimum CGPA of 6.00 with no active backlogs is standard for placement eligibility.
- Companies may set independent higher cutoffs (typically 7.50 to 8.50 CGPA).
- 100% attendance in Pre-Placement Training (PPT) sessions and mock interviews is mandatory.

2. APPLICATION PROCESS AND RULES:
- Resume vetting and validation: July 1 - July 15, 2026. Only vetted resumes can be submitted.
- One-Student-One-Job Rule: Once a student receives an offer, they are locked out of further drives.
- Dream Offer Exception: If a student holds an offer <= 8 LPA, they are allowed to apply for "Dream" category companies (> 18 LPA). Once a Dream offer is obtained, no further attempts are permitted.
- Code of Conduct: Any student backing out of an accepted offer or found using dishonest means during online assessments will be blacklisted from the placement cell permanently.

3. SCHEDULED KEY RECRUITERS (FALL 2026):
- Google (Internship & FTE): August 5, 2026. CGPA >= 8.5.
- Amazon (FTE): August 10, 2026. CGPA >= 8.0.
- Texas Instruments: August 18, 2026. ECE/EE only.
- Microsoft: September 2, 2026. Open to all branches.
- TCS (Mass Recruiter): September 12, 2026. CGPA >= 6.0.`
  },
  {
    id: "doc-03",
    name: "DBMS Course Study Notes.pdf",
    size: "680 KB",
    category: "Course Material",
    contentSnippet: "Database Normalization guide: 1NF requires atomicity. 2NF removes partial dependency (must be in 1NF and non-key fields must depend on the whole key). 3NF removes transitive dependency. BCNF removes anomalies where non-trivial dependency X -> Y requires X to be a superkey.",
    fullText: `DEPARTMENT OF COMPUTER SCIENCE — DATABASE SYSTEMS (CS-301)
UNIT III: DATABASE NORMALIZATION AND DESIGN THEORY

1. FIRST NORMAL FORM (1NF):
- A relation is in 1NF if and only if all underlying domains contain only atomic (indivisible) values. No multi-valued attributes or repeating groups are permitted.

2. SECOND NORMAL FORM (2NF):
- A relation is in 2NF if it is in 1NF and every non-prime (non-key) attribute is fully functionally dependent on the primary key. In other words, no partial dependencies (dependency of a non-key attribute on a proper subset of a candidate primary key) are allowed.
- To resolve partial dependency: Decompose the relation by moving the partially dependent attributes into a separate relation with the partial key subset as primary key.

3. THIRD NORMAL FORM (3NF):
- A relation is in 3NF if it is in 2NF and there is no transitive functional dependency of non-prime attributes on the primary key. If X -> Y and Y -> Z hold, then X -> Z is a transitive dependency.
- Formally: A relation R is in 3NF if for every non-trivial functional dependency X -> A, either X is a superkey of R or A is a prime attribute (part of some candidate key).

4. BOYCE-CODD NORMAL FORM (BCNF):
- BCNF is a stronger version of 3NF. A relation R is in BCNF if and only if for every non-trivial functional dependency X -> A, X is a superkey of R.
- Difference between 3NF and BCNF: 3NF permits X -> A if A is prime, whereas BCNF strictly forbids this.

5. PRACTICE PRACTICE PRACTICE:
- Table R(A, B, C, D) with FDs: { A -> B, B -> C, C -> D, D -> A }
  Candidate keys are: A, B, C, and D. Since every attribute is prime, this table is automatically in 3NF. Is it BCNF? Yes, because the determinant of each non-trivial FD is a candidate key.`
  },
  {
    id: "doc-04",
    name: "Hostel & Transport Code of Conduct.pdf",
    size: "210 KB",
    category: "Administrative Policies",
    contentSnippet: "Hostel rules: In-time curfew is 09:30 PM for all blocks. Mess Timings: Breakfast 07:30 - 09:00 AM, Lunch 12:30 - 02:00 PM, Dinner 07:30 - 09:15 PM. Transport Bus Route 12 picks up at Koramangala 3rd Block at 07:15 AM.",
    fullText: `EXCELSIOR ACADEMIC UNIVERSITY
HOSTEL AND TRANSPORTATION POLICIES (STUDENT HANDBOOK SECTION XII)

1. HOSTEL RESIDENCE LAWS:
- Curfew Hour: The official in-time for Aryabhata Boys Hostel and Gargi Girls Hostel is strictly 09:30 PM. Late entries are logged and reported to the Chief Warden and parents after 3 offenses.
- Guest Policy: Overnight guests are not permitted. Day guests are allowed in the common areas only between 10:00 AM and 06:00 PM.
- Appliance Ban: High-wattage electrical equipment (heaters, heavy audio systems, electric cookers) are strictly prohibited inside student rooms. Fines start at Rs. 2000.

2. HOSTEL MESS TIMINGS:
- Breakfast: 07:30 AM to 09:00 AM
- Lunch: 12:30 PM to 02:00 PM
- Evening Tea & Snacks: 05:00 PM to 06:00 PM
- Dinner: 07:30 PM to 09:15 PM

3. UNIVERSITY TRANSPORTATION NORMS:
- Transport Fee must be paid alongside the semester tuition fee. The bus pass is non-transferable.
- Bus Timings: Drivers will not wait at pickup points. All students must arrive 5 minutes prior to departure.
- Bus Route 12: Leaves Koramangala 3rd Block at 07:15 AM sharp, stopping at Silk Board (07:30 AM) and Electronic City (08:00 AM) before reaching campus at 08:30 AM.`
  }
];
