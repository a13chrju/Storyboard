import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom';
import { Plus, Move3d, ChevronRight, X, User } from 'lucide-react';

function Header({ addNewFrame, alternativebtn = false }) {
  const navigate = useNavigate();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authUser, setAuthUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('authUser') || 'null');
    } catch {
      return null;
    }
  });
  const [accountPlan, setAccountPlan] = useState(() => {
    const plan = String(localStorage.getItem('subscriptionPlan') || 'free').toLowerCase();
    return plan === 'pro' || plan === 'studio' ? plan : 'free';
  });

  const normalizePlan = (value) => String(value || '').trim().toLowerCase();

  const persistSubscriptionPlan = (rawPlan) => {
    if (rawPlan === undefined || rawPlan === null || String(rawPlan).trim() === '') {
      return;
    }
    const plan = normalizePlan(rawPlan);
    if (plan === 'pro' || plan === 'studio') {
      localStorage.setItem('subscriptionPlan', plan);
      setAccountPlan(plan);
      return;
    }
    localStorage.setItem('subscriptionPlan', 'free');
    setAccountPlan('free');
  };

  const notifyAuthChange = (loggedIn) => {
    window.dispatchEvent(new CustomEvent('auth-state-changed', { detail: { loggedIn } }));
  };

  useEffect(() => {
    const url = new URL(window.location.href);
    const token = url.searchParams.get('token');
    const emailFromUrl = url.searchParams.get('email');
    const nameFromUrl = url.searchParams.get('name');
    const planFromUrl = url.searchParams.get('plan');
    const authErrorFromUrl = url.searchParams.get('authError');

    if (authErrorFromUrl) {
      setAuthError(authErrorFromUrl);
      setIsAuthModalOpen(true);
      url.searchParams.delete('authError');
      window.history.replaceState({}, '', url.toString());
      return;
    }

    let didUpdateAuth = false;

    if (token) {
      localStorage.setItem('jwtToken', token);
      const user = {
        email: emailFromUrl || '',
        name: nameFromUrl || emailFromUrl || 'Google User',
      };
      localStorage.setItem('authUser', JSON.stringify(user));
      setAuthUser(user);
      didUpdateAuth = true;
    }

    // Stripe success redirect can provide ?plan=pro|studio without a new token.
    if (planFromUrl) {
      persistSubscriptionPlan(planFromUrl);
      didUpdateAuth = true;
    }

    if (didUpdateAuth && localStorage.getItem('jwtToken')) {
      notifyAuthChange(true);
    }

    if (token || emailFromUrl || nameFromUrl || planFromUrl) {
      url.searchParams.delete('token');
      url.searchParams.delete('email');
      url.searchParams.delete('name');
      url.searchParams.delete('plan');
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  const openAuthModal = (mode = 'login') => {
    setAuthMode(mode);
    setAuthError('');
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthError('');
    setPassword('');
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      const endpoint = authMode === 'register' ? '/auth/register' : '/auth/login';
      const payload = authMode === 'register'
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const response = await fetch(`http://localhost:3000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || data?.message || 'Authentication failed');
      }

      if (data?.token) {
        localStorage.removeItem('subscriptionPlan');
        localStorage.removeItem('latest_frame');
        localStorage.removeItem('frames');
        localStorage.setItem('jwtToken', data.token);
      }
      console.log("authentication response data:", data);
      const confirmedPlan =
        data?.user?.subscriptionPlan ??
        data?.user?.subscription ??
        data?.user?.plan ??
        data?.user?.tier ??
        data?.subscriptionPlan ??
        data?.plan;
      persistSubscriptionPlan(confirmedPlan);

      const user = data?.user || { name: data?.name || name || email, email: data?.email || email };
      localStorage.setItem('authUser', JSON.stringify(user));
      setAuthUser(user);
      closeAuthModal();
      notifyAuthChange(true);
    } catch (error) {
      setAuthError(error.message || 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:3000/auth/google';
  };

  const handleLogout = () => {
    let scopedFramesKey = null;
    try {
      const storedUser = JSON.parse(localStorage.getItem('authUser') || 'null');
      const userKey = storedUser?.email || storedUser?.id;
      if (userKey) {
        scopedFramesKey = `frames_${userKey}`;
      }
    } catch {
      scopedFramesKey = null;
    }

    console.log("Logging out user:", scopedFramesKey);

    localStorage.setItem('jwtToken',"");
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('authUser');
    localStorage.removeItem('subscriptionPlan');

    if (scopedFramesKey) {
      localStorage.removeItem(scopedFramesKey);
    }

    localStorage.removeItem('latest_frame');
    localStorage.removeItem('frames');
    localStorage.removeItem('frames_guest');
    setAuthUser(null);
    setAccountPlan('free');
    notifyAuthChange(false);
  };

  const planLabel = accountPlan === 'pro' ? 'PRO' : accountPlan === 'studio' ? 'STUDIO' : 'FREE';
  const planAvatarClass =
    accountPlan === 'pro'
      ? 'bg-amber-500 text-black'
      : accountPlan === 'studio'
        ? 'bg-red-600 text-white'
        : 'bg-slate-700 text-slate-100';
  const isDemoMode = !localStorage.getItem('jwtToken');

  return (
    <>
    <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-sm  top-0 z-10">
      <div className="max-w-[2000px] mx-auto px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full"></div>
          <h1 className="text-2xl tracking-tight text-white cursor-pointer hover:text-blue-400 transition-colors" onClick={() => navigate('/')}>
            Storyboard Gallery
          </h1>
          <div className="hidden sm:block ml-2 px-2 py-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 rounded-md">
            <span className="text-xs text-blue-300 flex items-center gap-1">
              <Move3d className="w-3 h-3" />
              3D posing powered by Unity
            </span>
          </div>
          {isDemoMode && (
             <div className="hidden md:block ml-2 px-2 py-1 bg-gradient-to-r from-orange-500/20 to-purple-500/20 border border-orange-500/30 rounded-md">
            <span className="text-xs text-orange-300 flex items-center gap-1">
              <Move3d className="w-3 h-3" />
              Demo Version: Local Storage
            </span>
          </div>
          )}
        </div>
         <div className='flex flex-row gap-2 items-center'>
          {/*addNewFrame && (<button 
            onClick={() => navigate('/camera')}
            className="flex items-center gap-1 px-5 py-1.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-500 hover:to-purple-500 transition-all shadow-lg shadow-blue-500/25"
          >
            <ChevronRight className="w-5 h-5" />
            Add Frame with Puppets
          </button>)*/}
          {/*addNewFrame && (<button 
            onClick={addNewFrame} 
            className="flex items-center gap-1 px-5 py-1.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-500 hover:to-purple-500 transition-all shadow-lg shadow-blue-500/25"
          >
            <Plus className="w-5 h-5" />
            Add Blank Frame
          </button>)*/}

          {!authUser ? (
            <button
              disabled={isDemoMode}
              onClick={() => openAuthModal('login')}
              className="opacity-30 flex items-center gap-2 px-4 py-1.5 border border-slate-600 text-slate-100 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <User className="w-4 h-4" />
              Login
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <div
                className={`w-9 h-9 rounded-full text-[10px] font-bold flex items-center justify-center tracking-wide ${planAvatarClass}`}
                title={`Account: ${planLabel}`}
              >
                {planLabel}
              </div>
              <span className="text-sm text-slate-200">{authUser?.name || authUser?.email}</span>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 border border-slate-600 text-slate-100 rounded-lg hover:bg-slate-800 transition-colors text-sm"
              >
                Logout
              </button>
            </div>
          )}
        </div>
        {/*alternativebtn && (
          <button 
            onClick={() => navigate('/storyboard')}
            className="flex items-center gap-1 px-5 py-1.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-500 hover:to-purple-500 transition-all shadow-lg shadow-blue-500/25"
          >
            <Plus className="w-5 h-5" /> 
            Good
            </button>
        )*/}  
      </div>
    </header>

    {isAuthModalOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 text-white shadow-2xl">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {authMode === 'register' ? 'Create Account' : 'Login'}
            </h2>
            <button
              onClick={closeAuthModal}
              className="rounded p-1 text-slate-300 hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <button
            onClick={handleGoogleLogin}
            className="mb-4 w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-medium hover:bg-slate-700"
          >
            Continue with Google
          </button>

          <div className="mb-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-700" />
            <span className="text-xs text-slate-400">or</span>
            <div className="h-px flex-1 bg-slate-700" />
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            {authMode === 'register' && (
              <div>
                <label className="mb-1 block text-xs text-slate-300">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  placeholder="Your name"
                  required
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs text-slate-300">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm outline-none focus:border-blue-500"
                placeholder="you@email.com"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm outline-none focus:border-blue-500"
                placeholder="Password"
                required
              />
            </div>

            {authError && (
              <div className="rounded-md border border-red-600/60 bg-red-900/30 px-3 py-2 text-sm text-red-200">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {authLoading
                ? 'Please wait...'
                : authMode === 'register'
                  ? 'Create Account'
                  : 'Login'}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-slate-400">
            {authMode === 'register' ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'register' ? 'login' : 'register');
                setAuthError('');
              }}
              className="text-blue-400 hover:text-blue-300"
            >
              {authMode === 'register' ? 'Login' : 'Create one'}
            </button>
          </p>
        </div>
      </div>
    )}
    </>
  )
}

export default Header
