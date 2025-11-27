import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LogOut, ArrowLeft } from 'lucide-react';
import { logout } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

const Logout = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    logout();
    toast({
      title: 'Logged out',
      description: 'You have been successfully logged out',
    });
  }, [toast]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md shadow-hover text-center">
        <CardHeader>
          <div className="mx-auto mb-4 w-fit rounded-xl bg-primary/10 p-3">
            <LogOut className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">You've Been Logged Out</CardTitle>
          <CardDescription>Thank you for using EduNotes</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Your session has ended. Sign in again to continue accessing notes.
          </p>

          <div className="flex flex-col gap-2">
            <Button onClick={() => navigate('/login')} className="w-full">
              Sign In Again
            </Button>
            <Button onClick={() => navigate('/')} variant="outline" className="w-full gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Logout;
