import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, FileText, Calendar, User } from 'lucide-react';
import { Note } from '@/types';
import { format } from 'date-fns';

interface NoteCardProps {
  note: Note;
  onDownload: (note: Note) => void;
}

const NoteCard = ({ note, onDownload }: NoteCardProps) => {
  const getFileIcon = (fileType: string) => {
    return <FileText className="h-5 w-5" />;
  };

  return (
    <Card className="group h-full transition-all duration-300 hover:shadow-hover hover:-translate-y-1">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-3 flex-1">
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              {getFileIcon(note.fileType)}
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg line-clamp-2">{note.title}</CardTitle>
              <Badge variant="secondary" className="mt-2">
                {note.branch}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {note.description}
        </p>
        <div className="mt-4 space-y-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <User className="h-3 w-3" />
            <span>{note.uploadedByName}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3 w-3" />
            <span>{format(new Date(note.uploadDate), 'MMM dd, yyyy')}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Download className="h-4 w-4" />
          <span>{note.downloads}</span>
        </div>
        <Button onClick={() => onDownload(note)} className="gap-2">
          <Download className="h-4 w-4" />
          Download
        </Button>
      </CardFooter>
    </Card>
  );
};

export default NoteCard;
