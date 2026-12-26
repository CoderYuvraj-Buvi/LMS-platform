import { createContext, useContext, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const DemoAuthContext = createContext(null);
const STORAGE_KEY = 'edemy_demo_user';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const toClerkLikeUser = (dbUser) => {
  if (!dbUser) return null;
  return {
    id: dbUser._id,
    fullName: dbUser.name,
    imageUrl: dbUser.imageUrl || '/images/profile_img.png',
    email: dbUser.email,
    publicMetadata: {
      role: dbUser.role || 'student',
    },
  };
};

export const DemoAuthProvider = ({ children }) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001';

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [role, setRole] = useState('student');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const persistUser = (dbUser) => {
    const mapped = toClerkLikeUser(dbUser);
    setUser(mapped);
    if (mapped) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const performDemoLogin = async (payload) => {
    try {
      setIsSubmitting(true);
      const { data } = await axios.post(`${backendUrl}/api/user/demo-login`, payload);
      if (data.success && data.user) {
        persistUser(data.user);
        setShowAuthModal(false);
        setName('');
        setEmail('');
        toast.success(`Signed in as ${data.user.name}`);
      } else {
        toast.error(data.message || 'Demo login failed');
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setEmailError('Please enter a valid email address (e.g. name@example.com)');
      toast.error('Please enter a valid email address');
      return;
    }
    setEmailError('');
    performDemoLogin({ name: name.trim(), email: cleanEmail, role });
  };

  const openSignIn = () => setShowAuthModal(true);

  const signOut = () => {
    persistUser(null);
    toast.info('Signed out');
  };

  const updateDemoRole = (newRole) => {
    if (!user) return;
    const updated = {
      ...user,
      publicMetadata: { ...user.publicMetadata, role: newRole },
    };
    setUser(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const getToken = async () => user?.id || '';

  return (
    <DemoAuthContext.Provider value={{ user, getToken, openSignIn, signOut, updateDemoRole }}>
      {children}

      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative text-gray-800">
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-xl leading-none"
              aria-label="Close login modal"
            >
              ×
            </button>

            <h2 className="text-xl font-semibold mb-1">Demo Sign In</h2>
            <p className="text-xs text-gray-500 mb-4">
              Clerk is disconnected. Sign in with any name/email (no password needed) or pick a pre-populated demo account.
            </p>

            <div className="grid grid-cols-2 gap-2 mb-5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => performDemoLogin({ userId: 'user_demo_student' })}
                className="border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg py-2 px-3 text-sm font-medium transition"
              >
                Demo Student
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => performDemoLogin({ userId: 'user_demo_educator' })}
                className="border border-emerald-600 text-emerald-700 hover:bg-emerald-50 rounded-lg py-2 px-3 text-sm font-medium transition"
              >
                Demo Educator
              </button>
            </div>

            <div className="relative flex items-center mb-4">
              <div className="flex-grow border-t border-gray-200" />
              <span className="px-3 text-xs text-gray-400 uppercase">or quick login</span>
              <div className="flex-grow border-t border-gray-200" />
            </div>

            <form onSubmit={handleFormSubmit} noValidate className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Taylor"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  placeholder="alex@example.com"
                  className={`w-full border rounded-lg px-3 py-2 text-sm outline-none ${
                    emailError ? 'border-red-500 focus:border-red-500' : 'border-gray-300 focus:border-blue-500'
                  }`}
                />
                {emailError && <p className="text-xs text-red-600 mt-1">{emailError}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 bg-white"
                >
                  <option value="student">Student</option>
                  <option value="educator">Educator</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2.5 text-sm font-medium transition disabled:opacity-60"
              >
                {isSubmitting ? 'Signing in...' : 'Continue'}
              </button>
            </form>
          </div>
        </div>
      )}
    </DemoAuthContext.Provider>
  );
};

export const useUser = () => {
  const ctx = useContext(DemoAuthContext);
  return { user: ctx?.user || null };
};

export const useAuth = () => {
  const ctx = useContext(DemoAuthContext);
  return { getToken: ctx?.getToken || (async () => '') };
};

export const useClerk = () => {
  const ctx = useContext(DemoAuthContext);
  return {
    openSignIn: ctx?.openSignIn || (() => {}),
    signOut: ctx?.signOut || (() => {}),
  };
};

export const useDemoAuth = () => useContext(DemoAuthContext);

export const UserButton = () => {
  const { user, signOut, openSignIn } = useContext(DemoAuthContext);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full border border-gray-300 pr-2.5 pl-1 py-1 bg-white hover:bg-gray-50"
        title={user.fullName}
      >
        <img
          src={user.imageUrl}
          alt={user.fullName}
          className="w-7 h-7 rounded-full object-cover"
        />
        <span className="text-xs font-medium text-gray-700 hidden sm:inline max-w-[100px] truncate">
          {user.fullName}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1.5 z-50 text-sm text-gray-700">
          <div className="px-3 py-1.5 border-b border-gray-100">
            <p className="font-medium truncate">{user.fullName}</p>
            <p className="text-xs text-gray-400 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => { setOpen(false); navigate('/my-enrollments'); }}
            className="w-full text-left px-3 py-1.5 hover:bg-gray-50"
          >
            My Enrollments
          </button>
          <button
            type="button"
            onClick={() => { setOpen(false); openSignIn(); }}
            className="w-full text-left px-3 py-1.5 hover:bg-gray-50"
          >
            Switch Demo Account
          </button>
          <button
            type="button"
            onClick={() => { setOpen(false); signOut(); navigate('/'); }}
            className="w-full text-left px-3 py-1.5 text-red-600 hover:bg-red-50"
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
};
