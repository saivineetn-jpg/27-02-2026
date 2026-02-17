import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { gameApi } from '../api/gameApi';
import { ApiError } from '../api/http';

const AuthContext = createContext(null);

const STORAGE_RIDER_KEY = 'odd_one_out_rider_id';

export function AuthProvider({ children }) {
  const [riderId, setRiderId] = useState(() => localStorage.getItem(STORAGE_RIDER_KEY) || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [needsUpsert, setNeedsUpsert] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        setLoading(true);
        setError('');
        setNeedsUpsert(false);

        const storedRiderId = (localStorage.getItem(STORAGE_RIDER_KEY) || '').trim();
        const data = await gameApi.getHome({ riderId: storedRiderId || undefined });
        if (!data || typeof data.rider_id !== 'string') {
          throw new Error('Backend did not return player identity.');
        }
        const rid = data.rider_id.trim();
        if (!/^\d{7}$/.test(rid)) {
          throw new Error('Backend returned invalid rider_id.');
        }
        if (!mounted) return;
        setRiderId(rid);
        localStorage.setItem(STORAGE_RIDER_KEY, rid);
      } catch (e) {
        if (!mounted) return;
        const msg = e?.message || 'Failed to load player identity';
        setError(msg);

        if (e instanceof ApiError && e.status === 404) {
          setNeedsUpsert(true);
        } else {
          setRiderId('');
          localStorage.removeItem(STORAGE_RIDER_KEY);
          setNeedsUpsert(false);
        }
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo(() => {
    return {
      riderId,
      loading,
      error,
      needsUpsert,
      upsertIdentity: async ({ riderId: nextRiderId, whichApp, eventId, departmentId, username, mobileNumber, email }) => {
        const rid = String(nextRiderId || '').trim();
        if (!/^\d{7}$/.test(rid)) {
          throw new Error('rider_id must be exactly 7 digits.');
        }

        await gameApi.upsertIdentity({
          riderId: rid,
          whichApp,
          eventId,
          departmentId,
          username,
          mobileNumber,
          email,
        });

        const data = await gameApi.getHome({ riderId: rid });
        const confirmedRid = typeof data?.rider_id === 'string' ? data.rider_id.trim() : '';
        if (!/^\d{7}$/.test(confirmedRid)) {
          throw new Error('Backend returned invalid rider_id after upsert.');
        }
        setRiderId(confirmedRid);
        localStorage.setItem(STORAGE_RIDER_KEY, confirmedRid);
        setError('');
        setNeedsUpsert(false);
      },
      logout: () => {
        setRiderId('');
        localStorage.removeItem(STORAGE_RIDER_KEY);
        window.location.reload();
      },
      isReady: Boolean(riderId) && !loading && !error && !needsUpsert,
    };
  }, [riderId, loading, error, needsUpsert]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
