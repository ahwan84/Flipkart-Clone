"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const SignupPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('http://localhost:5001/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await res.json();

      if (res.ok) {
        if (role === 'seller') {
          alert('Registration successful! Your account is pending admin approval.');
          router.push('/login');
        } else {
          localStorage.setItem('userInfo', JSON.stringify(data));
          router.push('/');
        }
      } else {
        setError(data.message || 'Something went wrong');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#f1f3f6] min-h-[calc(100vh-120px)] flex items-center justify-center py-10 px-4">
      <div className="bg-white w-full max-w-4xl flex flex-col md:flex-row shadow-2xl rounded-sm overflow-hidden min-h-[550px]">
        {/* Left Side: Branding */}
        <div className="md:w-2/5 bg-primary p-10 text-white flex flex-col">
           <h1 className="text-3xl font-bold mb-4">Looks like you're new here!</h1>
           <p className="text-lg opacity-80 leading-relaxed">Sign up with your details to get started</p>
           <div className="mt-auto opacity-50 text-center pb-10">
              <div className="text-9xl">🚀</div>
           </div>
        </div>

        {/* Right Side: Form */}
        <div className="md:w-3/5 p-10 flex flex-col">
           <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              {error && <div className="bg-red-50 text-red-500 p-3 rounded-sm text-xs font-bold">{error}</div>}
              
              <div className="relative">
                 <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full border-b border-gray-300 py-2.5 text-sm focus:border-primary focus:outline-none transition-all peer pt-5 bg-transparent"
                    placeholder=" "
                    required
                 />
                 <label className="absolute left-0 top-5 text-gray-500 text-sm transition-all pointer-events-none origin-[0] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-5 peer-focus:text-primary peer-focus:font-bold 
                 [&:not(:placeholder-shown)]:scale-75 [&:not(:placeholder-shown)]:-translate-y-5 [&:not(:placeholder-shown)]:text-primary [&:not(:placeholder-shown)]:font-bold">
                    Full Name
                 </label>
              </div>

              <div className="relative">
                 <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full border-b border-gray-300 py-2.5 text-sm focus:border-primary focus:outline-none transition-all peer pt-5 bg-transparent"
                    placeholder=" "
                    required
                 />
                 <label className="absolute left-0 top-5 text-gray-500 text-sm transition-all pointer-events-none origin-[0] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-5 peer-focus:text-primary peer-focus:font-bold 
                 [&:not(:placeholder-shown)]:scale-75 [&:not(:placeholder-shown)]:-translate-y-5 [&:not(:placeholder-shown)]:text-primary [&:not(:placeholder-shown)]:font-bold">
                    Email Address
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
                    Password
                 </label>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs text-gray-500 font-bold uppercase tracking-wider">Select Role</label>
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

              <button 
                type="submit"
                disabled={loading}
                className="bg-[#fb641b] text-white py-3 rounded-sm font-bold shadow hover:shadow-lg transition-all uppercase tracking-wide mt-4 disabled:opacity-70"
              >
                 {loading ? 'Processing...' : 'Continue'}
              </button>
           </form>

           <div className="mt-8 text-center">
              <Link href="/login">
                <button className="w-full bg-white text-primary border border-gray-100 py-3 rounded-sm font-bold shadow-md hover:shadow-lg transition-all uppercase tracking-wide">
                   Existing User? Log in
                </button>
              </Link>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
