'use client';

import { useEffect } from 'react';
import { useAuth, useClerk } from '@clerk/nextjs';
import { setAuthTokenGetter } from '@/lib/api-client';

let clerkSignOutHandler: (() => Promise<void>) | null = null;

export function getClerkSignOutHandler() {
  return clerkSignOutHandler;
}

export function ClerkSync() {
  const { getToken, isSignedIn } = useAuth();
  const { signOut } = useClerk();

  useEffect(() => {
    if (isSignedIn) {
      setAuthTokenGetter(() => getToken());
      window.dispatchEvent(new Event('clerk-token-ready'));
    } else {
      setAuthTokenGetter(null);
    }
    return () => {
      setAuthTokenGetter(null);
    };
  }, [getToken, isSignedIn]);

  useEffect(() => {
    clerkSignOutHandler = () => signOut({ redirectUrl: '/sign-in' });
    return () => {
      clerkSignOutHandler = null;
    };
  }, [signOut]);

  return null;
}
