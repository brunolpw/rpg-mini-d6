import { useCallback, useEffect, useState } from 'react';
import * as authApi from '../api/auth';
import type { Account } from '../api/types';

export function useSession() {
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    authApi
      .fetchMe()
      .then((result) => {
        if (alive) setAccount(result.account);
      })
      .catch(() => {
        if (alive) setAccount(null);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await authApi.login(email, password);
    setAccount(result.account);
    return result.account;
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, displayName: string) => {
      const result = await authApi.register(email, password, displayName);
      setAccount(result.account);
      return result.account;
    },
    []
  );

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setAccount(null);
    }
  }, []);

  return { account, loading, signIn, signUp, signOut };
}
