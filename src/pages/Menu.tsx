import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import NoteCard from '@/components/NoteCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Cpu, Cog, Building2, Zap, Radio } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { Branch } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { useNotes } from '@/contexts/NotesContext';
import { Button } from '@/components/ui/button';

const branchesInfo: { branch: Branch; icon: any; description: string; color: string }[] = [
  {
    branch: 'CSE',
    icon: Cpu,
    description: 'Computer Science & Engineering',
    color: 'text-primary',
  },
  {
    branch: 'Mechanical',
    icon: Cog,
    description: 'Mechanical Engineering',
    color: 'text-secondary',
  },
  {
    branch: 'Civil',
    icon: Building2,
    description: 'Civil Engineering',
    color: 'text-accent',
  },
  {
    branch: 'EEE',
    icon: Zap,
    description: 'Electrical & Electronics Engineering',
    color: 'text-primary',
  },
  {
    branch: 'EC',
    icon: Radio,
    description: 'Electronics & Communication',
    color: 'text-secondary',
  },
];

type DefaultNote = {
  id: string;
  title: string;
  fileName: string;
  data: string; // data url
  branch: Branch;
  scheme: string;
  sem: number;
  author?: string;
  isDefault?: boolean;
};

const schemes = ['2021', '2022'];

const Menu: React.FC = () => {
  const [selectedBranch, setSelectedBranch] = useState<Branch>('CSE');
  const [selectedScheme, setSelectedScheme] = useState<string | null>(null);
  const [selectedSem, setSelectedSem] = useState<number | null>(null);

  const navigate = useNavigate();
  const user = getCurrentUser();
  const { toast } = useToast();
  const { getNotesByBranch, incrementDownload } = useNotes();

  // Helper: produce text-based default note data URL
  const makeDataUrlFor = (branch: Branch, scheme: string, sem: number, idx = 1) => {
    const text = `Sample notes for ${branch} - Scheme ${scheme} - Sem ${sem}\n\nThis is a default sample file.`;
    // btoa is available in the browser
    const base64 = typeof window !== 'undefined' && window.btoa ? window.btoa(text) : Buffer.from(text).toString('base64');
    return `data:text/plain;base64,${base64}`;
  };

  // Generate default notes for a given selection
  const getDefaultNotes = (branch: Branch, scheme: string | null, sem: number | null): DefaultNote[] => {
    if (!scheme || !sem) return [];
    // Create a couple of default notes per semester
    return [
      {
        id: `default-${branch}-${scheme}-sem${sem}-1`,
        title: `${branch} Lecture Notes - ${scheme} - Sem ${sem}`,
        fileName: `${branch}_${scheme}_Sem${sem}_LectureNotes.txt`,
        data: makeDataUrlFor(branch, scheme, sem, 1),
        branch,
        scheme,
        sem,
        author: 'Default',
        isDefault: true,
      },
      {
        id: `default-${branch}-${scheme}-sem${sem}-2`,
        title: `${branch} Tutorial Notes - ${scheme} - Sem ${sem}`,
        fileName: `${branch}_${scheme}_Sem${sem}_Tutorials.txt`,
        data: makeDataUrlFor(branch, scheme, sem, 2),
        branch,
        scheme,
        sem,
        author: 'Default',
        isDefault: true,
      },
    ];
  };

  // Click branch -> select branch and reset scheme/sem selections
  const handleBranchClick = (branch: Branch) => {
    setSelectedBranch(branch);
    setSelectedScheme(null);
    setSelectedSem(null);
  };

  // Click scheme -> show semesters for branch & scheme
  const handleSchemeSelect = (branch: Branch, scheme: string) => {
    setSelectedBranch(branch);
    setSelectedScheme(scheme);
    setSelectedSem(null);
  };

  // Click semester -> apply selection and optionally navigate
  const handleSemSelect = (branch: Branch, scheme: string, sem: number) => {
    setSelectedBranch(branch);
    setSelectedScheme(scheme);
    setSelectedSem(sem);
    navigate(`/menu/${branch}/${scheme}/sem-${sem}`);
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  const getFilenameFromUrl = (url: string | undefined) => {
    if (!url) return undefined;
    try {
      return url.split('?')[0].split('/').pop();
    } catch {
      return undefined;
    }
  };

  const handleDownload = async (note: any) => {
    if (!note?.fileUrl && !note?.data) {
      toast({ title: 'Download failed', description: 'No file available for this note.' });
      return;
    }

    try {
      toast({ title: 'Download started', description: `Downloading ${note.title}` });

      // If note.fileUrl exists (uploaded notes)
      if (note.fileUrl) {
        const res = await fetch(note.fileUrl, {
          // credentials: 'include' // enable if required
        });

        if (!res.ok) throw new Error(`Failed to fetch file: ${res.statusText}`);

        const blob = await res.blob();
        const fileName = note.fileName || getFilenameFromUrl(note.fileUrl) || `${note.title || 'note'}.pdf`;
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);

        if (incrementDownload) incrementDownload(note.id);
        toast({ title: 'Download finished', description: `${fileName} saved` });
        return;
      }

      // If the note is stored as a data URL / base64 strings in note.data (default notes)
      if (note.data) {
        // expects data like "data:text/plain;base64,...."
        const [meta, base64] = note.data.split(',');
        if (!base64) throw new Error('Invalid note data URL');
        const byteChars = atob(base64);
        const byteNumbers = new Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) {
          byteNumbers[i] = byteChars.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        // try to detect mime
        const mimeMatch = meta.match(/data:([^;]+);base64/);
        const mime = mimeMatch ? mimeMatch[1] : 'text/plain';
        const blob = new Blob([byteArray], { type: mime });
        const fileName = note.fileName || `${note.title || 'note'}.txt`;
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);

        if (incrementDownload) incrementDownload(note.id);
        toast({ title: 'Download finished', description: `${fileName} saved` });
        return;
      }
    } catch (err: any) {
      toast({ title: 'Download failed', description: err?.message ?? String(err) });
    }
  };

  // Filter notes based on selected branch/scheme/sem when note metadata is available
  const branchNotesAll = getNotesByBranch(selectedBranch) ?? [];
  const branchNotes = branchNotesAll.filter((note: any) => {
    if (selectedScheme && note.scheme && note.scheme !== selectedScheme) return false;
    if (selectedSem && (note.semester || note.sem) && Number(note.semester || note.sem) !== selectedSem) return false;
    return true;
  });

  // Build default notes only when scheme+sem selected (keep minimal generation)
  const defaultNotes = useMemo(() => getDefaultNotes(selectedBranch, selectedScheme, selectedSem), [selectedBranch, selectedScheme, selectedSem]);

  // Show uploaded notes + default notes when a sem is selected; otherwise don't show default notes
  const displayedNotes = (selectedScheme && selectedSem) ? [...branchNotes, ...defaultNotes] : branchNotes;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="container py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Browse Notes by Branch</h1>
          <p className="text-muted-foreground">
            Explore notes organized by engineering disciplines
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 mb-8">
          {branchesInfo.map(({ branch, icon: Icon, description, color }) => {
            const notesCount = getNotesByBranch(branch).length;
            return (
              <Card
                key={branch}
                className={`relative cursor-pointer transition-all duration-300 hover:shadow-hover hover:-translate-y-1 ${
                  selectedBranch === branch ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => handleBranchClick(branch)}
              >
                <CardHeader>
                  <div className={`rounded-lg bg-primary/10 p-3 w-fit mb-2 ${color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle>{branch}</CardTitle>
                  <CardDescription className="text-xs">{description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {notesCount} notes available
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-bold">
              {/* Header changes based on selection */}
              {!selectedScheme && <>Select scheme - {selectedBranch}</>}
              {selectedScheme && !selectedSem && <>Select semester - {selectedBranch} ({selectedScheme})</>}
              {selectedScheme && selectedSem && <>{selectedBranch} - {selectedScheme} - Sem {selectedSem}</>}
            </h2>
          </div>

          {/* If no scheme selected -> show scheme options */}
          {!selectedScheme && (
            <div className="grid grid-cols-3 gap-4">
              {schemes.map((scheme) => (
                <Card key={scheme} className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-lg font-semibold">{scheme} Scheme</div>
                      <div className="text-sm text-muted-foreground mt-1">Click to view semesters</div>
                    </div>
                    <div>
                      <Button size="sm" onClick={() => handleSchemeSelect(selectedBranch, scheme)}>Select</Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Scheme selected but no sem -> show sem options */}
          {selectedScheme && !selectedSem && (
            <div>
              <div className="mb-4 flex gap-2">
                <Button variant="ghost" onClick={() => setSelectedScheme(null)}>Back to schemes</Button>
                <Button variant="outline" onClick={() => setSelectedBranch('CSE' as Branch)}>Change branch</Button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: 8 }).map((_, i) => {
                  const sem = i + 1;
                  return (
                    <Button
                      key={`inline-sem-${sem}`}
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSemSelect(selectedBranch, selectedScheme, sem)}
                    >
                      Sem {sem}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          {/* If sem selected -> show uploaded OR default notes */}
          {selectedScheme && selectedSem && (
            <div className="mt-4">
              <div className="mb-4 flex gap-2">
                <Button variant="ghost" onClick={() => setSelectedSem(null)}>Back to semesters</Button>
                <Button variant="outline" onClick={() => { setSelectedScheme(null); setSelectedSem(null); }}>Change scheme</Button>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {displayedNotes.length > 0 ? (
                  displayedNotes.map((note: any) => (
                    <NoteCard key={note.id} note={note} onDownload={handleDownload} />
                  ))
                ) : (
                  <div className="text-muted-foreground">No notes found for this selection.</div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Menu;