import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type Message = {
  from: 'user' | 'bot';
  text: string;
};

const autoReplies = (msg: string): string => {
  msg = msg.toLowerCase();

  if (msg.includes("hello") || msg.includes("hi"))
    return "👋 Hi! I'm your Little Helper. How can I help you?";

  if (msg.includes("timetable"))
    return `
🗓 SAMPLE STUDY TIMETABLE

6:00 - Wake up  
7:00 - Revision  
9:00 - Classes  
5:00 - Notes review  
7:00 - Practice coding  
10:30 - Sleep  
`;

  if (msg.includes("motivate"))
    return "🔥 Success comes from daily small efforts. Keep going!";

  if (msg.includes("exam"))
    return "📘 Focus on PYQs + Revision + Practice. Avoid social media before exam.";

  if (msg.includes("notes"))
    return "✅ Write short notes daily and revise every 24 hours.";

  if (msg.includes("coding"))
    return "💻 Practice 1 hour daily. Build 1 project every month.";

  if (msg.includes("stress"))
    return "😌 Relax. Breathe. You’re doing better than you think.";

  return "🤔 I didn’t understand. Try asking about timetable, coding, motivation, notes, exams.";
};

const LittleHelper: React.FC = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState<Message[]>([
    { from: 'bot', text: "👋 Hi! I'm your Little Helper. Ask me anything!" },
  ]);

  const sendMessage = () => {
    if (!message.trim()) return;

    const userMessage: Message = { from: 'user', text: message };
    const botReply: Message = { from: 'bot', text: autoReplies(message) };

    setChat([...chat, userMessage, botReply]);
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container max-w-xl py-10">
        <h1 className="text-3xl font-bold text-center mb-4">Little Helper 🤖</h1>

        <div className="bg-card border rounded-lg p-4 h-[400px] overflow-y-auto space-y-3">
          {chat.map((msg, index) => (
            <div
              key={index}
              className={`p-2 rounded-md max-w-[80%] ${
                msg.from === 'user'
                  ? 'bg-primary text-primary-foreground ml-auto'
                  : 'bg-muted'
              }`}
            >
              {msg.text}
            </div>
          ))}
        </div>

        <div className="flex gap-2 mt-3">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type message..."
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          />
          <Button onClick={sendMessage}>
            <Send className="h-4 w-4" />
          </Button>
        </div>

        <div className="text-center mt-4">
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Go Back
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LittleHelper;
