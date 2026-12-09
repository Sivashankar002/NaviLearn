import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, BookOpen, LayoutDashboard, Compass } from 'lucide-react';
import { toast } from 'sonner';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Hide user session controls on account activation page to prevent session collision
  const isAcceptInvitePage = location.pathname === '/accept-invite';
  const isLandingPage = location.pathname === '/';

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="glass-nav sticky top-0 z-50 transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Brand Logo */}
          <div className="flex items-center space-x-6">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-800 bg-clip-text text-transparent">
                NaviLearn
              </span>
            </Link>

            {/* Learner Navigation Links */}
            {user && user.role === 'Learner' && (
              <div className="hidden sm:flex sm:items-center sm:space-x-1.5 ml-6">
                <Link
                  to="/dashboard"
                  className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150 ${isActive('/dashboard')
                      ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                    }`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  to="/courses"
                  className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150 ${isActive('/courses')
                      ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                    }`}
                >
                  <Compass className="h-4 w-4" />
                  <span>Course Catalog</span>
                </Link>
              </div>
            )}
          </div>

          {/* Public Landing Section Links */}
          {isLandingPage && !user && (
            <div className="hidden md:flex items-center space-x-7">
              <a href="#path-demo" className="text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors">
                Adaptive Paths
              </a>
              <a href="#workspace" className="text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors">
                Inside NaviLearn
              </a>
              <a href="#features" className="text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors">
                How It Works
              </a>
            </div>
          )}

          {/* User Profile / Session Actions */}
          <div className="flex items-center space-x-3">
            {!isAcceptInvitePage && user ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2.5 bg-white/80 border border-slate-200/80 px-3 py-1.5 rounded-full shadow-xs">
                  <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white flex items-center justify-center text-xs font-bold uppercase">
                    {user.name ? user.name.charAt(0) : 'U'}
                  </div>
                  <span className="font-semibold text-xs text-slate-800 max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full ${user.role === 'Admin'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200/60'
                      : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                    }`}>
                    {user.role}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="flex items-center space-x-1 px-3 py-1.5 border border-slate-200 text-xs font-semibold rounded-lg text-slate-600 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all duration-150 cursor-pointer shadow-xs"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="text-slate-600 hover:text-slate-900 px-3.5 py-1.5 text-sm font-semibold rounded-lg hover:bg-slate-100 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-600/25 hover:shadow-md hover:shadow-indigo-600/35 transition-all duration-200"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
