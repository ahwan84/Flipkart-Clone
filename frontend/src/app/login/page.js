"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

const LoginContent = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { login: authLogin } = useAuth();
  const searchParams = useSearchParams();

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam && ['user', 'seller', 'admin'].includes(roleParam)) {
      setRole(roleParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authLogin(email, password);
      
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      
      if (userInfo.role === 'admin' || userInfo.role === 'seller') {
        router.push('/admin');
      } else {
        router.push('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#f1f3f6] min-h-[calc(100vh-120px)] flex items-center justify-center py-10 px-4">
      <div className="bg-white w-full max-w-4xl flex flex-col md:flex-row shadow-2xl rounded-sm overflow-hidden min-h-[500px]">
        {/* Left Side: Branding */}
        <div className="md:w-2/5 bg-primary p-10 text-white flex flex-col">
           <h1 className="text-3xl font-bold mb-4">Login</h1>
           <p className="text-lg opacity-80 leading-relaxed">Get access to your Orders, Wishlist and Recommendations</p>
           <div className="mt-auto opacity-50 text-center pb-10">
              {/* Branding Image placeholder */}
              <div className="text-9xl">🛍️</div>
           </div>
        </div>

        {/* Right Side: Form */}
        <div className="md:w-3/5 p-10 flex flex-col">
           <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              {error && <div className="bg-red-50 text-red-500 p-3 rounded-sm text-xs font-bold">{error}</div>}
              
              <div className="flex flex-col gap-2 mb-2">
                <label className="text-xs text-gray-500 font-bold uppercase tracking-wider">Login as</label>
                <div className="flex gap-4">
                  {['user', 'seller', 'admin'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`flex-1 py-2 text-xs font-bold border rounded-sm transition-all capitalize ${role === r ? 'bg-primary text-white border-primary' : 'bg-white text-gray-500 border-gray-200 hover:border-primary'}`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                 <input 
                    type="text" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full border-b border-gray-300 py-2.5 text-sm focus:border-primary focus:outline-none transition-all peer pt-5 bg-transparent"
                    placeholder=" "
                    required
                 />
                 <label className="absolute left-0 top-5 text-gray-500 text-sm transition-all pointer-events-none origin-[0] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-5 peer-focus:text-primary peer-focus:font-bold 
                 [&:not(:placeholder-shown)]:scale-75 [&:not(:placeholder-shown)]:-translate-y-5 [&:not(:placeholder-shown)]:text-primary [&:not(:placeholder-shown)]:font-bold">
                    Enter Email/Mobile number
                 </label>
              </div>

              <div className="relative">
                 <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full border-b border-gray-300 py-2.5 text-sm focus:border-primary focus:outline-none transition-all peer pt-5 bg-transparent"
                    placeholder=" "
                    required
                 />
                 <label className="absolute left-0 top-5 text-gray-500 text-sm transition-all pointer-events-none origin-[0] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-5 peer-focus:text-primary peer-focus:font-bold 
                 [&:not(:placeholder-shown)]:scale-75 [&:not(:placeholder-shown)]:-translate-y-5 [&:not(:placeholder-shown)]:text-primary [&:not(:placeholder-shown)]:font-bold">
                    Enter Password
                 </label>
                 <span className="absolute right-0 top-5 text-xs text-primary font-bold cursor-pointer hover:underline z-10">Forgot?</span>
              </div>

              <div className="text-[11px] text-gray-500 leading-relaxed">
                 By continuing, you agree to ShopHub's <span className="text-primary font-bold cursor-pointer">Terms of Use</span> and <span className="text-primary font-bold cursor-pointer">Privacy Policy</span>.
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="bg-[#fb641b] text-white py-3 rounded-sm font-bold shadow hover:shadow-lg transition-all uppercase tracking-wide disabled:opacity-70"
              >
                 {loading ? 'Logging in...' : 'Login'}
              </button>

              <div className="text-center text-sm font-medium text-gray-500">OR</div>

              <button type="button" className="w-full bg-white text-primary border border-gray-100 py-3 rounded-sm font-bold shadow-md hover:shadow-lg transition-all uppercase tracking-wide">
                 Request OTP
              </button>
           </form>

           <div className="mt-auto pt-6 text-primary text-sm font-bold text-center">
              <Link href="/signup">New to ShopHub? Create an account</Link>
           </div>
        </div>
      </div>
    </div>
  );
};

const LoginPage = () => {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
};

export default LoginPage;
