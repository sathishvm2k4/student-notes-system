import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Note } from '@/types';
import { getCurrentUser } from '@/lib/auth';

// Initial mock notes
const initialMockNotes: Note[] = [
  {
    id: '1',
    title: 'Data Structures and Algorithms - Complete Notes',
    description: 'Comprehensive notes covering all DSA topics including arrays, linked lists, trees, graphs, and dynamic programming.',
    branch: 'CSE',
    fileUrl: '#',
    fileType: 'pdf',
    uploadedBy: '2',
    uploadedByName: 'John Doe',
    uploadDate: '2024-01-15',
    downloads: 245,
  },
  {
    id: '2',
    title: 'Thermodynamics Lecture Notes',
    description: 'Complete thermodynamics notes with solved examples and practice problems.',
    branch: 'Mechanical',
    fileUrl: '#',
    fileType: 'pdf',
    uploadedBy: '2',
    uploadedByName: 'Jane Smith',
    uploadDate: '2024-01-10',
    downloads: 189,
  },
  {
    id: '3',
    title: 'Structural Analysis Guide',
    description: 'Detailed notes on structural analysis methods and principles.',
    branch: 'Civil',
    fileUrl: '#',
    fileType: 'pdf',
    uploadedBy: '2',
    uploadedByName: 'Mike Johnson',
    uploadDate: '2024-01-20',
    downloads: 156,
  },
  {
    id: '4',
    title: 'Operating Systems Concepts',
    description: 'Process management, memory management, and file systems',
    branch: 'CSE',
    fileUrl: '#',
    fileType: 'pdf',
    uploadedBy: '2',
    uploadedByName: 'Sarah Lee',
    uploadDate: '2024-01-18',
    downloads: 198,
  },
  {
    id: '5',
    title: 'Power Systems Analysis',
    description: 'Generation, transmission, and distribution',
    branch: 'EEE',
    fileUrl: '#',
    fileType: 'pdf',
    uploadedBy: '2',
    uploadedByName: 'David Kumar',
    uploadDate: '2024-01-12',
    downloads: 167,
  },
  {
    id: '6',
    title: 'Digital Signal Processing',
    description: 'DSP fundamentals and applications',
    branch: 'EC',
    fileUrl: '#',
    fileType: 'pdf',
    uploadedBy: '2',
    uploadedByName: 'Lisa Wang',
    uploadDate: '2024-01-16',
    downloads: 143,
  },
];

interface NotesContextType {
  notes: Note[];
  addNote: (note: Omit<Note, 'id' | 'uploadedBy' | 'uploadedByName' | 'uploadDate' | 'downloads'>) => void;
  incrementDownload: (noteId: string) => void;
  getNotesByBranch: (branch: string) => Note[];
  getMyNotes: () => Note[];
}

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export const NotesProvider = ({ children }: { children: ReactNode }) => {
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('notes');
    return saved ? JSON.parse(saved) : initialMockNotes;
  });

  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes));
  }, [notes]);

  const addNote = (noteData: Omit<Note, 'id' | 'uploadedBy' | 'uploadedByName' | 'uploadDate' | 'downloads'>) => {
    const user = getCurrentUser();
    if (!user) return;

    const newNote: Note = {
      ...noteData,
      id: Date.now().toString(),
      uploadedBy: user.id,
      uploadedByName: user.name,
      uploadDate: new Date().toISOString(),
      downloads: 0,
    };

    setNotes((prev) => [newNote, ...prev]);

    // Update user upload count
    const currentUser = getCurrentUser();
    if (currentUser) {
      currentUser.uploadCount = (currentUser.uploadCount || 0) + 1;
      
      // Auto-assign Plus membership if upload count >= 10
      if (currentUser.uploadCount >= 10) {
        currentUser.membershipType = 'plus';
      }
      
      localStorage.setItem('user', JSON.stringify(currentUser));
    }
  };

  const incrementDownload = (noteId: string) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === noteId ? { ...note, downloads: note.downloads + 1 } : note
      )
    );
  };

  const getNotesByBranch = (branch: string) => {
    return notes.filter((note) => note.branch === branch);
  };

  const getMyNotes = () => {
    const user = getCurrentUser();
    if (!user) return [];
    return notes.filter((note) => note.uploadedBy === user.id);
  };

  return (
    <NotesContext.Provider
      value={{
        notes,
        addNote,
        incrementDownload,
        getNotesByBranch,
        getMyNotes,
      }}
    >
      {children}
    </NotesContext.Provider>
  );
};

export const useNotes = () => {
  const context = useContext(NotesContext);
  if (!context) {
    throw new Error('useNotes must be used within NotesProvider');
  }
  return context;
};
