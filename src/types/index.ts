export type UserRole = 'student' | 'admin';

export type MembershipType = 'normal' | 'plus';

export type Branch = 'CSE' | 'Mechanical' | 'Civil' | 'EEE' | 'EC';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  membershipType?: MembershipType;
  uploadCount?: number;
}

export interface Note {
  id: string;
  title: string;
  description: string;
  branch: Branch;
  fileUrl: string;
  fileType: string;
  uploadedBy: string;
  uploadedByName: string;
  uploadDate: string;
  downloads: number;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  branch: Branch;
  enrollmentNumber: string;
  membershipType: MembershipType;
  uploadCount: number;
  joinDate: string;
}
