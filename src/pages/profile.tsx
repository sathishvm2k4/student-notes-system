import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { getCurrentUser } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const Profile = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="container py-12">
        <div className="mb-4">
          <h1 className="text-3xl font-bold">Profile</h1>
          <p className="text-muted-foreground">Account information</p>
        </div>

        <div className="max-w-xl rounded-lg border border-border bg-card p-6">
          {/* Avatar + name row */}
          <div className="mb-6 flex items-center gap-4">
            <div
              className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-400 to-pink-400 p-2 flex items-center justify-center shadow"
              aria-hidden
            >
              {/* Simple cartoon male SVG */}
              <svg
                viewBox="0 0 64 64"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full rounded-full"
                role="img"
                aria-label="User avatar"
              >
                <defs>
                  <linearGradient id="hair" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0%" stopColor="#2d3748" />
                    <stop offset="100%" stopColor="#4a5568" />
                  </linearGradient>
                  <linearGradient id="skin" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0%" stopColor="#f6d6b8" />
                    <stop offset="100%" stopColor="#f0b78a" />
                  </linearGradient>
                </defs>

                {/* Hair */}
                <path
                  d="M9 22c0-7 10-12 23-12s23 5 23 12v4c0 7-10 12-23 12S9 33 9 26v-4z"
                  fill="url(#hair)"
                />
                {/* Face */}
                <circle cx="32" cy="34" r="12" fill="url(#skin)" />
                {/* Eyes */}
                <circle cx="26.5" cy="33" r="1.8" fill="#1f2937" />
                <circle cx="37.5" cy="33" r="1.8" fill="#1f2937" />
                {/* Mouth */}
                <path
                  d="M26 39c1.5 1.5 4.5 1.5 6 0"
                  stroke="#1f2937"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Shirt neckline */}
                <path
                  d="M20 46c4 3 9 5 12 5s8-2 12-5"
                  stroke="#2b6cb0"
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </div>

            <div className="flex-1">
              <p className="text-sm font-medium text-muted-foreground">Name</p>
              <p className="text-lg font-semibold">{user.name}</p>

              <div className="mt-2 flex items-center gap-2">
                <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                  {user.role}
                </Badge>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-sm font-medium text-muted-foreground">Email</p>
            <p className="text-lg">{user.email}</p>
          </div>

          <div className="mt-4 flex gap-3">
            <Button variant="ghost" onClick={() => navigate(-1)}>Back</Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Profile;