'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) { setError('אנא מלא אימייל וסיסמה'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'שגיאת התחברות'); return; }
      router.push('/admin');
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'linear-gradient(135deg,#0a1e38 0%,#0f2543 60%,#1a3a5c 100%)' }}
    >
      {/* Decorative circles */}
      <div className="absolute top-0 left-0 w-80 h-80 rounded-full opacity-5 pointer-events-none"
        style={{ background: 'var(--gold)', transform: 'translate(-40%,-40%)' }} />
      <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full opacity-5 pointer-events-none"
        style={{ background: 'var(--orange)', transform: 'translate(30%,40%)' }} />

      <div className="w-full max-w-sm relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl mx-auto mb-4"
            style={{ background: 'var(--gold)', color: 'var(--navy)' }}
          >
            PW
          </div>
          <h1 className="text-white font-black text-2xl">ProWear Admin</h1>
          <p className="text-white/45 text-sm mt-1">כניסה לממשק הניהול</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl p-8 shadow-card-hover">
          <form onSubmit={login} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">אימייל</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@prowear.co.il"
                autoComplete="email"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all bg-gray-50 focus:bg-white"
                style={{ border: '1.5px solid #e5e7eb', fontFamily: 'Heebo, sans-serif' }}
                onFocus={e => e.currentTarget.style.borderColor = 'var(--navy)'}
                onBlur={e => e.currentTarget.style.borderColor = '#e5e7eb'}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">סיסמה</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all bg-gray-50 focus:bg-white"
                style={{ border: '1.5px solid #e5e7eb', fontFamily: 'Heebo, sans-serif' }}
                onFocus={e => e.currentTarget.style.borderColor = 'var(--navy)'}
                onBlur={e => e.currentTarget.style.borderColor = '#e5e7eb'}
              />
            </div>

            {error && (
              <div className="text-red-600 text-sm bg-red-50 rounded-xl px-4 py-2.5 font-medium">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl font-black text-base transition-all hover:brightness-110 disabled:opacity-60 mt-1"
              style={{ background: 'var(--navy)', color: 'white' }}
            >
              {loading ? '⏳ מתחבר...' : '🔐 כניסה'}
            </button>
          </form>
        </div>

        <p className="text-center text-white/30 text-xs mt-5">
          לקבלת גישה פנה למנהל המערכת
        </p>
      </div>
    </div>
  );
}
