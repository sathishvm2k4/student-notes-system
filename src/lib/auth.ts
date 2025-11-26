import { User } from '@/types';

// Mock authentication - Replace with real backend API calls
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

export const login = async (email: string, password: string, role: 'student' | 'admin'): Promise<User | null> => {
  // Mock implementation - Replace with actual API call
  const user = mockUsers.find(u => u.email === email && u.role === role);
  if (user && password === 'demo123') {
    localStorage.setItem('user', JSON.stringify(user));
    return user;
  }
  return null;
};

export const register = async (
  name: string,
  email: string,
  password: string,
  role: 'student' | 'admin'
): Promise<User | null> => {
  // Mock implementation - Replace with actual API call
  const newUser: User = {
    id: Date.now().toString(),
    name,
    email,
    role,
    ...(role === 'student' && { membershipType: 'normal' as const, uploadCount: 0 }),
  };
  mockUsers.push(newUser);
  localStorage.setItem('user', JSON.stringify(newUser));
  return newUser;
};

export const logout = () => {
  localStorage.removeItem('user');
};

export const getCurrentUser = (): User | null => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};
