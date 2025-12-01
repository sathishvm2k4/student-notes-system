import React from 'react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const LittleHelper: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto py-12 text-center">
        <h1 className="text-4xl font-bold mb-6">Little Helper</h1>
        <p className="text-lg text-muted-foreground mb-6">
          This section provides quick study tips, reminders, and productivity resources to assist your academic journey.
        </p>
        <div className="flex justify-center gap-4">
          <Button onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Go Back
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LittleHelper;
