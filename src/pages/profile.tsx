import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { getCurrentUser } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import fallbackImage from './image.png'; // Your profile image

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [showPhoto, setShowPhoto] = useState(false);

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  if (!user) return null;

  // Try to read any saved user data from localStorage as a fallback (merge)
  let localUser: any = null;
  try {
    localUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || 'null') : null;
  } catch {
    localUser = null;
  }

  const mergedUser = { ...(localUser || {}), ...(user || {}) };

  // Helper to show values or fallback
  const show = (value?: string | number | null) => (value !== undefined && value !== null && String(value).trim() !== '' ? value : 'Not provided');

  // Use fallbackImage if user has no photo
  const photoUrl = mergedUser.photoURL || mergedUser.photo || fallbackImage;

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
            <div className="w-20 h-20 rounded-full overflow-hidden p-0 bg-gradient-to-br from-indigo-400 to-pink-400 shadow">
              <img
                src={photoUrl}
                alt="User profile photo"
                className="w-full h-full object-cover"
                onClick={() => setShowPhoto(true)}
                role="button"
              />
            </div>

            <div className="flex-1">
              <p className="text-sm font-medium text-muted-foreground">Name</p>
              <p
                className="text-lg font-semibold cursor-pointer hover:underline"
                role="button"
                tabIndex={0}
                onClick={() => setShowPhoto(true)}
                onKeyDown={(e) => { if (e.key === 'Enter') setShowPhoto(true); }}
              >
                {show(mergedUser.name)}
              </p>

              <div className="mt-2 flex items-center gap-2">
                <Badge variant={mergedUser.role === 'admin' ? 'default' : 'secondary'}>
                  {show(mergedUser.role)}
                </Badge>
              </div>
            </div>
          </div>

          {/* Account details */}
          <div className="grid grid-cols-1 gap-3">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Email</p>
              <p className="text-lg">{show(mergedUser.email)}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground">Institute</p>
              <p className="text-lg">{show(mergedUser.institute)}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Branch</p>
                <p className="text-lg">{show(mergedUser.branch)}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Register Number</p>
                <p className="text-lg">{show(mergedUser.regNo)}</p>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground">Gender</p>
              <p className="text-lg">{show(mergedUser.gender)}</p>
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <Button variant="ghost" onClick={() => navigate(-1)}>Back</Button>
          </div>
        </div>
      </section>

      {/* Photo modal */}
      {showPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={() => setShowPhoto(false)}
        >
          <div
            className="relative max-w-xl w-full p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute -top-3 -right-3 rounded-full bg-card p-1 shadow"
              onClick={() => setShowPhoto(false)}
              aria-label="Close photo"
            >
              ✕
            </button>

            <div className="rounded-lg overflow-hidden bg-white p-4">
              <img
                src={photoUrl}
                alt="User profile large"
                className="w-full h-auto object-contain rounded"
              />
              <div className="mt-3 text-center">
                <p className="font-medium">{show(mergedUser.name)}</p>
                <p className="text-xs text-muted-foreground">{show(mergedUser.email)}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
