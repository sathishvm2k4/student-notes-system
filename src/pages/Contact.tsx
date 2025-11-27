import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Phone, Mail, MessageSquare, MapPin, Clock } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';

const Contact = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();

  if (!user) {
    navigate('/login');
    return null;
  }

  const adminContacts = [
    {
      name: 'Sathish V M',
      role: 'Chief Administrator',
      phone: '+91 78991 50098',
      email: 'admin@edunotes.edu',
    },
    {
      name: 'Basavaraj',
      role: 'Student Support',
      phone: '+91 83100 23781',
      email: 'support@edunotes.edu',
    },
    {
      name: 'Abhijeet',
      role: 'Student Support',
      phone: '+91 76250 01358',
      email: 'support@edunotes.edu',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="container py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Contact Us</h1>
          <p className="text-muted-foreground">
            Need help? Get in touch with our admin team
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {adminContacts.map((contact, index) => (
            <Card key={index} className="shadow-card">
              <CardHeader>
                <CardTitle>{contact.name}</CardTitle>
                <CardDescription>{contact.role}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Phone</p>
                    <a
                      href={`tel:${contact.phone}`}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      {contact.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Email</p>
                    <a
                      href={`mailto:${contact.email}`}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      {contact.email}
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-8 shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Additional Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium">Office Hours</p>
                <p className="text-muted-foreground">Monday - Friday: 9:00 AM - 6:00 PM</p>
                <p className="text-muted-foreground">Saturday: 9:00 AM - 2:00 PM</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium">Address</p>
                <p className="text-muted-foreground">
                  Getpload Admin Office
                  <br />
                  University Campus, Building A
                  <br />
                  Koppala, Karnatak- 583238
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                For technical issues or queries about notes, please contact the admin team during office hours.
                Response time is typically within 24 hours.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default Contact;
