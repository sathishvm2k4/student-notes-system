import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import NoteCard from '@/components/NoteCard';
import { Card } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth';
import { useNotes } from '@/contexts/NotesContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

type Props = { semNumber: number };

const makeDataUrlFor = (branch: string, scheme: string, sem: number, idx = 1) => {
  const text = `Sample notes for ${branch} - Scheme ${scheme} - Sem ${sem}\n\nThis is a default sample file #${idx}.`;
  const base64 = typeof window !== 'undefined' && window.btoa ? window.btoa(text) : Buffer.from(text).toString('base64');
  return `data:text/plain;base64,${base64}`;
};

const getDefaultNotes = (branch: string, scheme: string, sem: number) => {
  if (!branch || !scheme || !sem) return [];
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

const getFilenameFromUrl = (url?: string) => {
  if (!url) return undefined;
  try {
    return url.split('?')[0].split('/').pop();
  } catch {
    return undefined;
  }
};

const SemTemplate: React.FC<Props> = ({ semNumber }) => {
  const { branch = '', scheme = '' } = useParams<{ branch: string; scheme: string }>();
  const navigate = useNavigate();
  const user = getCurrentUser();
  const { getNotesByBranch, incrementDownload } = useNotes();
  const { toast } = useToast();

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleDownload = async (note: any) => {
    if (!note?.fileUrl && !note?.data) {
      toast({ title: 'Download failed', description: 'No file available for this note.' });
      return;
    }

    try {
      toast({ title: 'Download started', description: `Downloading ${note.title}` });

      if (note.fileUrl) {
        const res = await fetch(note.fileUrl, { /* credentials or headers if needed */ });
        if (!res.ok) throw new Error(`Failed to fetch file: ${res.statusText}`);
        const blob = await res.blob();
        const fileName = note.fileName || getFilenameFromUrl(note.fileUrl) || `${note.title || 'note'}.pdf`;
        const a = document.createElement('a');
        const url = URL.createObjectURL(blob);
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        if (incrementDownload) incrementDownload(note.id);
        toast({ title: 'Download finished', description: `${fileName} saved` });
        return;
      }

      if (note.data) {
        const [meta, base64] = note.data.split(',');
        const bytes = atob(base64);
        const arr = new Uint8Array(bytes.length);
        for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
        const mimeMatch = (meta || '').match(/data:([^;]+);base64/);
        const mime = mimeMatch ? mimeMatch[1] : 'text/plain';
        const blob = new Blob([arr], { type: mime });
        const fileName = note.fileName || `${note.title || 'note'}.txt`;
        const a = document.createElement('a');
        const url = URL.createObjectURL(blob);
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        if (incrementDownload) incrementDownload(note.id);
        toast({ title: 'Download finished', description: `${fileName} saved` });
        return;
      }
    } catch (err: any) {
      toast({ title: 'Download failed', description: err?.message ?? String(err) });
    }
  };

  const uploadedNotes = (getNotesByBranch(branch) || []).filter((n: any) => {
    if (scheme && n.scheme && n.scheme !== scheme) return false;
    if (semNumber && (n.semester || n.sem) && Number(n.semester || n.sem) !== semNumber) return false;
    return true;
  });

  const defaultNotes = useMemo(() => getDefaultNotes(branch, scheme, semNumber), [branch, scheme, semNumber]);

  const displayedNotes = [...uploadedNotes, ...defaultNotes];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="container py-12">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">{branch} — {scheme} — Sem {semNumber}</h1>
            <p className="text-sm text-muted-foreground">Notes for selected semester</p>
          </div>

          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => navigate('/menu')}>Back to branches</Button>
            <Button variant="outline" onClick={() => navigate(`/menu/${branch}`)}>Back to branch</Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayedNotes.length > 0 ? (
            displayedNotes.map((note: any) => (
              <NoteCard key={note.id} note={note} onDownload={handleDownload} />
            ))
          ) : (
            <Card className="p-6">
              <div className="text-muted-foreground">No notes found for this selection.</div>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
};

export default SemTemplate;