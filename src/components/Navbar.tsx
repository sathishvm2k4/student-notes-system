import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { GraduationCap, Home, Menu as MenuIcon, Phone, LogOut } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { Badge } from '@/components/ui/badge';

const Navbar = () => {
  const location = useLocation();
  const user = getCurrentUser();

  const navLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/menu', label: 'Browse', icon: MenuIcon },
    { to: '/contact', label: 'Contact', icon: Phone },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <div className="rounded-lg bg-gradient-hero p-2">
            <GraduationCap className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="bg-gradient-hero bg-clip-text text-transparent">
            GetploadNotes
          </span>
        </Link>

        <div className="flex items-center gap-6">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to}>
              <Button
                variant={isActive(to) ? 'default' : 'ghost'}
                className="gap-2"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Button>
            </Link>
          ))}

            {user && (
            <div className="flex items-center gap-3 border-l border-border pl-6">
              <Link to="/profile" className="flex items-center gap-3  ">
                <div className="text-right">
                  <p className="text-sm font-medium">{user.name}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                      {user.role}
                    </Badge>
                    {user.membershipType === 'plus' && (
                      <Badge variant="outline" className="border-accent text-accent">
                        Plus Member
                      </Badge>
                    )}
                  </div>
                </div>
              </Link>

              <Link to="/logout">
                <Button variant="ghost" size="icon">
                  <LogOut className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}
             

          {!user && (
            <Link to="/login">
              <Button>Login</Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
