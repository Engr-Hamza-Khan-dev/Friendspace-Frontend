'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SignUp } from '@clerk/nextjs';
import { AppLogo } from '@/components/atoms/app-logo';
import { Button } from '@/components/ui/button';

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
        <SignUp />
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
      <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5E7EB] p-8 shadow-sm space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <AppLogo size="lg" />
          <h1 className="text-xl font-bold text-[#172033]">
            Create your FriendSpace account
          </h1>
          <p className="text-xs text-[#64748B]">
            Connect with friends and summarize group chats with AI.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Carter"
              required
              className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/30"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@friendspace.app"
              required
              className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/30"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/30"
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-[#16A34A] hover:bg-[#15803D] text-white rounded-xl py-2.5"
          >
            Create Account
          </Button>
        </form>

        <p className="text-center text-xs text-[#64748B]">
          Already have an account?{' '}
          <Link
            href="/sign-in"
            className="font-semibold text-[#16A34A] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
