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
    // Navigate to a dedicated Starlight Road page (create route if needed)
    navigate('/starlight');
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
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-4">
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
          </TabsList>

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

          <TabsContent value="upload" className="space-y-6">
            <div className="mx-auto max-w-2xl text-center space-y-6">
              <div className="rounded-xl bg-gradient-card p-8 shadow-card">
                <Upload className="mx-auto h-12 w-12 text-primary mb-4" />
                <h2 className="text-2xl font-bold mb-2">Share Your Knowledge</h2>
                <p className="text-muted-foreground mb-6">
                  Upload your notes to help fellow students. Upload 10+ notes to unlock Plus Membership!
                </p>
                <UploadNoteDialog />
              </div>

              {user.role === 'student' && (
                <div className="rounded-lg border border-border bg-card p-6 text-left">
                  <h3 className="font-semibold mb-4">Upload Statistics</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Uploads:</span>
                      <span className="font-medium">{user.uploadCount || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Membership:</span>
                      <span className="font-medium capitalize">{user.membershipType}</span>
                    </div>
                    {user.membershipType === 'normal' && (
                      <div className="flex justify-between text-accent">
                        <span>Uploads needed for Plus:</span>
                        <span className="font-medium">{10 - (user.uploadCount || 0)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="myuploads" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">My Uploaded Notes</h2>
                <p className="text-muted-foreground">
                  Total uploads: {myUploadedNotes.length}
                </p>
              </div>
            </div>

            {myUploadedNotes.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {myUploadedNotes.map((note) => (
                  <NoteCard key={note.id} note={note} onDownload={handleDownload} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 rounded-lg border border-dashed border-border">
                <FolderOpen className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-2">You haven't uploaded any notes yet</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Share your knowledge by uploading your first note!
                </p>
                <UploadNoteDialog />
              </div>
            )}
          </TabsContent>

          <TabsContent value="starlight" className="space-y-6">
            <div className="mx-auto max-w-2xl text-center space-y-4">
              <Star className="mx-auto h-12 w-12 text-primary mb-2" />
              <h2 className="text-2xl font-bold">Starlight Road</h2>
              <p className="text-muted-foreground">
                Curated notes and resources collected from top contributors. Click the button below to explore Starlight Road.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div
                  role="button"
                  onClick={() => handleStarlightClick()}
                  className="cursor-pointer rounded-lg border border-border bg-card p-4 hover:shadow hover:bg-card/90 transition"
                >
                  <h3 className="font-semibold">Featured Collection</h3>
                  <p className="text-sm text-muted-foreground mt-1">A selected group of high-quality notes.</p>
                </div>

                <div
                  role="button"
                  onClick={() => handleStarlightClick()}
                  className="cursor-pointer rounded-lg border border-border bg-card p-4 hover:shadow hover:bg-card/90 transition"
                >
                  <h3 className="font-semibold">Top Contributors</h3>
                  <p className="text-sm text-muted-foreground mt-1">See top contributors and their uploads.</p>
                </div>
              </div>

              <div className="mt-4">
                <Button onClick={handleStarlightClick}>Explore Starlight Road</Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
};

export default Home;