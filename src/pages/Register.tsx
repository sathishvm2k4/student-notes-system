import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GraduationCap } from 'lucide-react';
import { register, logout } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { Branch } from '@/types';

const branches: Branch[] = ['CSE', 'Mechanical', 'Civil', 'EEE', 'EC'];

const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [institute, setInstitute] = useState('');
  const [branch, setBranch] = useState<Branch>(branches[0]);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [regNo, setRegNo] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'student' | 'admin'>('student');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      toast({
        title: 'Missing fields',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: 'Password mismatch',
        description: 'Password and confirm password must match',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const extra = { institute: institute.trim(), branch, gender, regNo: regNo.trim() };
      const newUser = await register(name.trim(), email.trim(), password, activeTab, extra);

      if (!newUser) {
        toast({
          title: 'Registration failed',
          description: 'Account could not be created (email might already exist).',
          variant: 'destructive',
        });
        setLoading(false);
        return;
      }

      // Ensure no auto sign-in: logout and/or clear tokens if any
      try {
        if (typeof logout === 'function') {
          await logout();
        } else {
          localStorage.removeItem('user');
          localStorage.removeItem('authToken');
          sessionStorage.removeItem('authToken');
        }
      } catch {
        // ignore
      }

      toast({
        title: 'Account created',
        description: 'Your account has been created. Please sign in.',
      });

      navigate('/login');
    } catch (err: any) {
      toast({
        title: 'Registration error',
        description: err?.message ?? 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md shadow-hover">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-fit rounded-xl bg-gradient-hero p-3">
            <GraduationCap className="h-8 w-8 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl">Create Account</CardTitle>
          <CardDescription>Join the notes community</CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'student' | 'admin')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="student">Student</TabsTrigger>
              <TabsTrigger value="admin">Admin</TabsTrigger>
            </TabsList>

            <TabsContent value="student" className="space-y-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="student-name">Full Name</Label>
                  <Input id="student-name" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="student-institute">Institute Name</Label>
                  <Input id="student-institute" placeholder="ABC Institute" value={institute} onChange={(e) => setInstitute(e.target.value)} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="student-branch">Branch</Label>
                    <select id="student-branch" className="block w-full rounded-md border px-3 py-2 bg-card text-sm" value={branch} onChange={(e) => setBranch(e.target.value as Branch)}>
                      {branches.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="student-regno">Register Number</Label>
                    <Input id="student-regno" placeholder="e.g. 20ABC123" value={regNo} onChange={(e) => setRegNo(e.target.value)} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Gender</Label>
                  <div className="flex gap-4 items-center">
                    <label className="inline-flex items-center gap-2">
                      <input type="radio" name="gender" value="male" checked={gender === 'male'} onChange={() => setGender('male')} />
                      <span className="text-sm">Male</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input type="radio" name="gender" value="female" checked={gender === 'female'} onChange={() => setGender('female')} />
                      <span className="text-sm">Female</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input type="radio" name="gender" value="other" checked={gender === 'other'} onChange={() => setGender('other')} />
                      <span className="text-sm">Other</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="student-email">Email</Label>
                  <Input id="student-email" type="email" placeholder="john@student.edu" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="student-password">Password</Label>
                  <Input id="student-password" type="password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="student-confirm-password">Confirm Password</Label>
                  <Input id="student-confirm-password" type="password" placeholder="Confirm password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                </div>

                <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Creating...' : 'Register as Student'}</Button>
              </form>
            </TabsContent>

            <TabsContent value="admin" className="space-y-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-name">Full Name</Label>
                  <Input id="admin-name" placeholder="Admin Name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="admin-institute">Institute Name (optional)</Label>
                  <Input id="admin-institute" placeholder="Institute name" value={institute} onChange={(e) => setInstitute(e.target.value)} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="admin-branch">Branch</Label>
                    <select id="admin-branch" className="block w-full rounded-md border px-3 py-2 bg-card text-sm" value={branch} onChange={(e) => setBranch(e.target.value as Branch)}>
                      {branches.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="admin-regno">Register Number (optional)</Label>
                    <Input id="admin-regno" placeholder="Register number" value={regNo} onChange={(e) => setRegNo(e.target.value)} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Gender</Label>
                  <div className="flex gap-4 items-center">
                    <label className="inline-flex items-center gap-2">
                      <input type="radio" name="admin-gender" value="male" checked={gender === 'male'} onChange={() => setGender('male')} />
                      <span className="text-sm">Male</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input type="radio" name="admin-gender" value="female" checked={gender === 'female'} onChange={() => setGender('female')} />
                      <span className="text-sm">Female</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input type="radio" name="admin-gender" value="other" checked={gender === 'other'} onChange={() => setGender('other')} />
                      <span className="text-sm">Other</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="admin-email">Email</Label>
                  <Input id="admin-email" type="email" placeholder="admin@notes.edu" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="admin-password">Password</Label>
                  <Input id="admin-password" type="password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="admin-confirm-password">Confirm Password</Label>
                  <Input id="admin-confirm-password" type="password" placeholder="Confirm password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                </div>

                <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Creating...' : 'Register as Admin'}</Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter>
          <p className="text-sm text-muted-foreground text-center w-full">
            Already have an account? <Link to="/login" className="text-primary hover:underline">Login here</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Register;