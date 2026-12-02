import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Lock, ArrowLeft, AlertCircle } from 'lucide-react';
import EstateXLogo from '../../assets/EstateXLogo';
import { useAuth } from '../../context/AuthContext';
import { isValidEmail } from '../../utils/formatters';

export default function AdminLoginPage() {
  const { login, admin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (admin) {
      navigate(redirectTo, { replace: true });
    }
  }, [admin, navigate, redirectTo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid admin email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign-in failed. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-shell min-h-screen bg-[#F7F8FA] flex flex-col justify-between px-5 py-6">
      <div className="max-w-5xl mx-auto w-full flex items-center justify-between">
        <Link to="/">
          <EstateXLogo className="scale-95 origin-left" />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#5E6670] hover:text-[#14171A]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Public Website
        </Link>
      </div>

      <div className="max-w-[400px] w-full mx-auto bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_1px_3px_rgba(16,24,40,0.06)] p-7 my-8">
        <div className="flex items-center gap-1.5 text-[#2D537E] mb-2">
          <Lock className="w-3.5 h-3.5" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em]">
            Brokerage Console
          </span>
        </div>

        <h1 className="text-[20px] font-semibold text-[#14171A] mb-1">
          Sign in to EstateX
        </h1>
        <p className="text-[13px] text-[#5E6670] mb-6">
          Enter your administrator credentials to access inventory and CRM leads.
        </p>

        {error && (
          <div className="mb-4 flex items-start gap-2 bg-red-50 border border-red-200 text-[#B91C1C] px-3 py-2.5 text-[12.5px] rounded-[3px]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-[12.5px] font-medium text-[#14171A] mb-1">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@estatex.in"
              className="w-full px-3 py-2 text-[13.5px] border border-[#D1D5DB] rounded-[4px] focus:border-[#2D537E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-[12.5px] font-medium text-[#14171A] mb-1">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 text-[13.5px] border border-[#D1D5DB] rounded-[4px] focus:border-[#2D537E] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#2D537E] hover:bg-[#213E60] disabled:opacity-60 text-white text-[13px] font-medium py-2.5 rounded-[4px] transition-colors cursor-pointer"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#ECEFF3] text-[12px] text-[#5E6670] space-y-1">
          <p className="font-medium text-[#14171A]">Default Seeded Admin Account</p>
          <p>
            <code className="bg-[#F4F5F7] px-1.5 py-0.5 rounded-[3px]">admin@estatex.in</code> ·{' '}
            <code className="bg-[#F4F5F7] px-1.5 py-0.5 rounded-[3px]">Admin@12345</code>
          </p>
        </div>
      </div>

      <p className="text-center text-[11.5px] text-[#7A828C]">
        EstateX Realty Advisory · Internal Management Console
      </p>
    </div>
  );
}
