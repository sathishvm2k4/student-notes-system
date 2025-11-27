import { User } from '@/types';

// Mock authentication store - Replace with real backend API later
export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@notes.edu',
    role: 'admin',
  },
  {
    id: '2',
    name: 'John Doe',
    email: 'john@student.edu',
    role: 'student',
    membershipType: 'normal',
    uploadCount: 5,
  },
];

// Local password map for mock login (do NOT use in production)
const userPasswords: Record<string, string> = {
  'admin@notes.edu': 'demo123',
  'john@student.edu': 'demo123',
};

/**
 * Login a user and persist session to localStorage.
 * Returns the user object on success or null on failure.
 */
export const login = async (
  email: string,
  password: string,
  role: 'student' | 'admin'
): Promise<User | null> => {
  // Mock authentication - replace with actual API call
  const user = mockUsers.find(u => u.email === email && u.role === role);
  if (!user) return null;

  const pw = userPasswords[email];
  if (!pw || pw !== password) return null;

  // Persist the logged in user to localStorage (session simulation)
  localStorage.setItem('user', JSON.stringify(user));
  return user;
};

/**
 * Register a new user.
 * By default, registration will NOT sign the user in automatically.
 * If autoSignIn is true, the created user will be stored into localStorage.
 *
 * extra is an optional object o store additional fields like institute, branch, regNo, gender.
 */
export const register = async (
  name: string,
  email: string,
  password: string,
  role: 'student' | 'admin',
  extra?: Record<string, any>,
  autoSignIn: boolean = false
): Promise<User | null> => {
  // Check if user already exists
  if (mockUsers.some(u => u.email === email)) {
    // Email already registered
    return null;
  }

  const newUser: User & Record<string, any> = {
    id: Date.now().toString(),
    name,
    email,
    role,
    ...(role === 'student' && { membershipType: 'normal', uploadCount: 0 }),
    // merge extra fields (institute, branch, regNo, gender)
    ...(extra || {}),
  };

  // Save to mock store
  mockUsers.push(newUser);

  // Store password for mock login logic
  userPasswords[email] = password;

  // Do NOT automatically sign in by default. If autoSignIn is requested, persist user.
  if (autoSignIn) {
    localStorage.setItem('user', JSON.stringify(newUser));
  }

  // Return created user (no active session unless autoSignIn true)
  return newUser;
};

/**
 * Logs the user out by clearing localStorage.
 */
export const logout = () => {
  localStorage.removeItem('user');
};

/**
 * Returns the current logged in user from localStorage (or null).
 */
export const getCurrentUser = (): User | null => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

/**
 * Helper: Find a user by email (mock).
 */
export const getUserByEmail = (email: string): User | null => {
  return mockUsers.find(u => u.email === email) || null;
};

/**
 * Helper: Update a user in mock store and localStorage if active user.
 * Pass partial updates in `update`.
 */
export const updateUser = (id: string, update: Partial<User & Record<string, any>>) => {
  const idx = mockUsers.findIndex(u => u.id === id);
  if (idx === -1) return null;
  mockUsers[idx] = { ...mockUsers[idx], ...update };

  const current = getCurrentUser();
  if (current && current.id === id) {
    localStorage.setItem('user', JSON.stringify(mockUsers[idx]));
  }
  return mockUsers[idx];
};