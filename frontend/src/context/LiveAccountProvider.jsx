import { useEffect, useRef, useState } from 'react';
import { currentAccount, loginAccount, logoutAccount } from '../api/liveAccounts';
import { sessionExpired } from '../api/liveApi';
import { LiveAccountContext } from './LiveAccountContext';

export default function LiveAccountProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const accountRequest = useRef(null);

  useEffect(() => {
    function refreshAccount() {
      accountRequest.current?.abort();
      const controller = new AbortController();
      accountRequest.current = controller;
      currentAccount(controller.signal)
        .then((account) => { if (!controller.signal.aborted) setUser(account); })
        .catch((error) => {
          if (!controller.signal.aborted && error.status === 401) setUser(null);
        })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }
    function clearAccount() {
      accountRequest.current?.abort();
      setUser(null);
      setLoading(false);
    }
    refreshAccount();
    window.addEventListener('focus', refreshAccount);
    window.addEventListener(sessionExpired, clearAccount);
    return () => {
      accountRequest.current?.abort();
      window.removeEventListener('focus', refreshAccount);
      window.removeEventListener(sessionExpired, clearAccount);
    };
  }, []);

  async function login(email, password) {
    const account = await loginAccount(email, password);
    accountRequest.current?.abort();
    setUser(account);
    setLoading(false);
  }

  async function logout() {
    await logoutAccount();
    accountRequest.current?.abort();
    setUser(null);
    setLoading(false);
  }

  return <LiveAccountContext.Provider value={{ user, loading, login, logout }}>{children}</LiveAccountContext.Provider>;
}
