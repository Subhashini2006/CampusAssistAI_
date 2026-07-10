import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export interface UserRecord {
  name: string;
  email: string;
  rollNo?: string;
  department?: string;
  yearSemester?: string;
  phone?: string;
  passwordHash: string;
  role: 'student' | 'faculty' | 'admin';
  createdAt: string;
}

const DB_DIR = path.join(process.cwd(), 'src', 'db');
const DB_FILE = path.join(DB_DIR, 'database.json');

// Retrieve or generate JWT secret
const JWT_SECRET = process.env.JWT_SECRET || 'eau-super-secure-jwt-secret-key-default';

class DatabaseService {
  private users: UserRecord[] = [];

  constructor() {
    this.initDatabase();
  }

  private initDatabase() {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const data = fs.readFileSync(DB_FILE, 'utf-8');
        this.users = JSON.parse(data);
      } else {
        // Seed default accounts securely with hashed passwords
        const salt = bcrypt.genSaltSync(10);
        const defaultHash = bcrypt.hashSync('password123', salt);

        this.users = [
          {
            name: 'Subhashini',
            email: 'subhashini2452006@gmail.com',
            rollNo: 'CS23B1042',
            department: 'Computer Science & Engineering',
            yearSemester: '3rd Year / V Semester',
            phone: '+919876543210',
            passwordHash: defaultHash,
            role: 'student',
            createdAt: new Date().toISOString()
          },
          {
            name: 'Faculty Member',
            email: 'faculty@eau.edu',
            department: 'Computer Science & Engineering',
            phone: '+919876543211',
            passwordHash: defaultHash,
            role: 'faculty',
            createdAt: new Date().toISOString()
          },
          {
            name: 'System Administrator',
            email: 'admin@eau.edu',
            department: 'IT Infrastructure',
            phone: '+919876543212',
            passwordHash: defaultHash,
            role: 'admin',
            createdAt: new Date().toISOString()
          }
        ];

        this.saveToDisk();
      }
    } catch (error) {
      console.error('Error initializing secure relational JSON database:', error);
    }
  }

  private saveToDisk() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.users, null, 2), 'utf-8');
    } catch (error) {
      console.error('Failed to save user records database to disk:', error);
    }
  }

  /**
   * Register a new user securely
   */
  public registerUser(params: {
    name: string;
    email: string;
    rollNo?: string;
    department?: string;
    yearSemester?: string;
    phone?: string;
    passwordPlain: string;
    role: 'student' | 'faculty' | 'admin';
  }): { success: boolean; user?: Omit<UserRecord, 'passwordHash'>; error?: string } {
    const emailLower = params.email.trim().toLowerCase();

    // Check if email already registered
    const exists = this.users.some(u => u.email.toLowerCase() === emailLower);
    if (exists) {
      return { success: false, error: 'User with this email already exists.' };
    }

    // Check roll number if provided for students
    if (params.role === 'student' && params.rollNo) {
      const rollLower = params.rollNo.trim().toLowerCase();
      const rollExists = this.users.some(u => u.rollNo?.toLowerCase() === rollLower);
      if (rollExists) {
        return { success: false, error: 'User with this Roll Number already exists.' };
      }
    }

    try {
      // Securely hash password using bcrypt
      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(params.passwordPlain, salt);

      const newUser: UserRecord = {
        name: params.name,
        email: emailLower,
        rollNo: params.rollNo ? params.rollNo.trim().toUpperCase() : undefined,
        department: params.department,
        yearSemester: params.yearSemester,
        phone: params.phone,
        passwordHash,
        role: params.role,
        createdAt: new Date().toISOString()
      };

      this.users.push(newUser);
      this.saveToDisk();

      const { passwordHash: _, ...userWithoutHash } = newUser;
      return { success: true, user: userWithoutHash };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to securely hash password and save.' };
    }
  }

  /**
   * Authenticate a user and sign a JWT
   */
  public loginUser(identifier: string, passwordPlain: string): {
    success: boolean;
    token?: string;
    user?: Omit<UserRecord, 'passwordHash'>;
    error?: string;
  } {
    const idClean = identifier.trim().toLowerCase();

    // Look up by email OR roll number (case insensitive)
    const user = this.users.find(u => 
      u.email.toLowerCase() === idClean || 
      (u.rollNo && u.rollNo.toLowerCase() === idClean)
    );

    if (!user) {
      return { success: false, error: 'Invalid email/roll number or password.' };
    }

    // Compare plain password with bcrypt hash
    const isPasswordValid = bcrypt.compareSync(passwordPlain, user.passwordHash);
    if (!isPasswordValid) {
      return { success: false, error: 'Invalid email/roll number or password.' };
    }

    try {
      // Generate secure signed JWT token containing email and role (valid for 24 hours)
      const token = jwt.sign(
        { email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      const { passwordHash: _, ...userWithoutHash } = user;
      return { success: true, token, user: userWithoutHash };
    } catch (err: any) {
      return { success: false, error: err.message || 'JWT signing failed.' };
    }
  }

  /**
   * Verify a JWT token
   */
  public verifyToken(token: string): { valid: boolean; decoded?: any; error?: string } {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      return { valid: true, decoded };
    } catch (err: any) {
      return { valid: false, error: err.message || 'Token verification failed.' };
    }
  }

  /**
   * Fetch user by email
   */
  public getUserByEmail(email: string): Omit<UserRecord, 'passwordHash'> | null {
    const user = this.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) return null;
    const { passwordHash: _, ...userWithoutHash } = user;
    return userWithoutHash;
  }

  /**
   * Admin database utility getters and setters
   */
  public getUsers(): UserRecord[] {
    return this.users;
  }

  public saveUsers(newUsers: UserRecord[]) {
    this.users = newUsers;
    this.saveToDisk();
  }
}

export const dbService = new DatabaseService();
