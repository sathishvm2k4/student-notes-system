import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import NoteCard from '@/components/NoteCard';
import UploadNoteDialog from '@/components/UploadNoteDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Upload, Download, TrendingUp, FolderOpen, Star } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { Note } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { useNotes } from '@/contexts/NotesContext';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const user = getCurrentUser();
  const { toast } = useToast();
  const { notes, incrementDownload, getMyNotes } = useNotes();

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleDownload = (note: Note) => {
    incrementDownload(note.id);
    toast({
      title: 'Download started',
      description: `Downloading ${note.title}`,
    });
  };

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const myUploadedNotes = getMyNotes();

  const handleStarlightClick = () => {
    navigate('/starlight');
  };

  const handleLittleHelperClick = () => {
    navigate('/little-helper');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-hero py-20">
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:32px_32px]" />
        <div className="container relative">
          <div className="mx-auto max-w-3xl text-center text-primary-foreground">
            <h1 className="mb-6 text-5xl font-bold tracking-tight">
              Share Knowledge, Excel Together
            </h1>
            <p className="mb-8 text-xl opacity-90">
              Upload your notes, download from peers, and grow your academic journey
            </p>
            {user.membershipType && (
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-sm px-6 py-3 text-sm font-medium">
                <TrendingUp className="h-4 w-4" />
                {user.membershipType === 'plus' ? (
                  <span>Plus Member - Unlimited Access</span>
                ) : (
                  <span>Upload {10 - (user.uploadCount || 0)} more notes for Plus Membership</span>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container py-12">
        <Tabs defaultValue="download" className="space-y-8">

          <TabsList className="grid w-full max-w-3xl mx-auto grid-cols-5">
            <TabsTrigger value="download" className="gap-2">
              <Download className="h-4 w-4" />
              Download Notes
            </TabsTrigger>

            <TabsTrigger value="upload" className="gap-2">
              <Upload className="h-4 w-4" />
              Upload Notes
            </TabsTrigger>

            <TabsTrigger value="myuploads" className="gap-2">
              <FolderOpen className="h-4 w-4" />
              My Uploads
            </TabsTrigger>

            <TabsTrigger value="starlight" className="gap-2">
              <Star className="h-4 w-4" />
              Starlight Road
            </TabsTrigger>

            <TabsTrigger value="littlehelper">
              Little Helper
            </TabsTrigger>
          </TabsList>

          {/* DOWNLOAD */}
          <TabsContent value="download" className="space-y-6">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" onClick={() => navigate('/menu')}>
                Browse by Branch
              </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredNotes.map((note) => (
                <NoteCard key={note.id} note={note} onDownload={handleDownload} />
              ))}
            </div>

            {filteredNotes.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No notes found matching your search.</p>
              </div>
            )}
          </TabsContent>

          {/* UPLOAD */}
          <TabsContent value="upload" className="space-y-6">
            <div className="mx-auto max-w-2xl text-center space-y-6">
              <div className="rounded-xl bg-gradient-card p-8 shadow-card">
                <Upload className="mx-auto h-12 w-12 text-primary mb-4" />
                <h2 className="text-2xl font-bold mb-2">Share Your Knowledge</h2>
                <p className="text-muted-foreground mb-6">
                  Upload your notes to help fellow students.
                </p>
                <UploadNoteDialog />
              </div>
            </div>
          </TabsContent>

          {/* MY UPLOADS */}
          <TabsContent value="myuploads" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">My Uploaded Notes</h2>
              <p className="text-muted-foreground">
                Total uploads: {myUploadedNotes.length}
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {myUploadedNotes.map(note => (
                <NoteCard key={note.id} note={note} onDownload={handleDownload} />
              ))}
            </div>
          </TabsContent>

          {/* STARLIGHT */}
          <TabsContent value="starlight">
            <div className="mx-auto max-w-2xl text-center space-y-4">
              <h2 className="text-2xl font-bold">Starlight Road</h2>

              <div className="cursor-pointer border rounded-lg p-4 hover:bg-muted" onClick={handleStarlightClick}>
                Explore Premium Notes
              </div>
              <Button onClick={handleStarlightClick}>Explore</Button>
            </div>
          </TabsContent>

          {/* LITTLE HELPER */}
          <TabsContent value="littlehelper">
            <div className="mx-auto max-w-2xl text-center space-y-4">
              <h2 className="text-2xl font-bold">Little Helper</h2>
              <p className="text-muted-foreground">
                Your academic chatbot for tips, doubts and motivation
              </p>

              <div
                className="cursor-pointer border rounded-lg p-4 hover:bg-muted"
                onClick={handleLittleHelperClick}
              >
                Open Study Chatbot
              </div>

              <Button onClick={handleLittleHelperClick}>
                Start Chat
              </Button>
            </div>
          </TabsContent>

        </Tabs>
      </section>
    </div>
  );
};

export default Home;
