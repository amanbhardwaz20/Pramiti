import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { supabase } from '../config/supabaseClient';
import { AnimatedTabs, TactileButton, EASE_OUT } from './ui/primitives';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BACKEND_URL || 'https://pramiti-backend.onrender.com';

export default function AdminConsole() {
  const [tab, setTab] = useState('overview');
  const [metrics, setMetrics] = useState({});
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2800);
  };

  const authHeaders = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return {
      Authorization: `Bearer ${session?.access_token || ''}`,
      'Content-Type': 'application/json',
    };
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = await authHeaders();
      const [tRes, uRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/telemetry`, { headers }),
        fetch(`${API_BASE_URL}/api/admin/users`, { headers }),
      ]);
      if (tRes.ok) {
        const tJson = await tRes.json();
        setMetrics(tJson.metrics || tJson);
      }
      if (uRes.ok) {
        const uJson = await uRes.json();
        setUsers(uJson.users || []);
      }
    } catch (err) {
      flash(`Failed to load: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePurge = async () => {
    try {
      const headers = await authHeaders();
      const res = await fetch(`${API_BASE_URL}/api/admin/purge-expired`, { method: 'POST', headers });
      if (res.ok) {
        flash('Expired threads purged.');
        loadData();
      }
    } catch (err) {
      flash(err.message);
    }
  };

  const handleDeleteUser = async (target) => {
    if (target.email === 'amankumarmishra341@gmail.com') return;
    try {
      const headers = await authHeaders();
      const res = await fetch(`${API_BASE_URL}/api/admin/delete-user`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ targetUserId: target.id, targetEmail: target.email }),
      });
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== target.id));
        flash(`Removed ${target.email}`);
      }
    } catch (err) {
      flash(err.message);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-8 max-w-5xl w-full mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Admin Console</h1>
          <p className="text-xs text-[var(--fg-muted)] font-mono-ui mt-0.5">
            System telemetry & user management
          </p>
        </div>

        <div className="flex items-center gap-2">
          <TactileButton
            type="button"
            onClick={loadData}
            className="h-8 px-3 rounded-lg border border-[var(--border)] hover:bg-[var(--bg-hover)] text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </TactileButton>
          <TactileButton
            type="button"
            onClick={handlePurge}
            className="h-8 px-3 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] text-xs font-medium cursor-pointer"
          >
            Run 7d purge
          </TactileButton>
        </div>
      </div>

      {notice && (
        <div className="px-3.5 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-xs font-mono-ui">
          {notice}
        </div>
      )}

      <AnimatedTabs
        layoutId="admin-tab"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'overview', label: 'Overview' },
          { value: 'users', label: `Users (${users.length})` },
        ]}
      />

      <AnimatePresence mode="wait" initial={false}>
        {tab === 'overview' ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            className="grid grid-cols-2 md:grid-cols-4 gap-3"
          >
            {[
              { label: 'Users', value: metrics.totalUsers ?? '—' },
              { label: 'Threads', value: metrics.activeThreads ?? '—' },
              { label: 'Messages', value: metrics.totalMessages ?? '—' },
              { label: 'Retention', value: '7 days' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]"
              >
                <div className="text-[11px] font-mono-ui text-[var(--fg-muted)]">{stat.label}</div>
                <div className="text-2xl font-semibold font-mono-ui mt-1">{stat.value}</div>
              </div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="users"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] overflow-x-auto"
          >
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--fg-muted)] font-mono-ui">
                  <th className="px-4 py-2.5 font-medium">User</th>
                  <th className="px-4 py-2.5 font-medium">Role</th>
                  <th className="px-4 py-2.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isProtected = u.email === 'amankumarmishra341@gmail.com';
                  return (
                    <tr key={u.id} className="border-t border-[var(--border)]">
                      <td className="px-4 py-3">
                        <div className="font-medium text-[var(--fg)]">{u.fullName || u.email}</div>
                        <div className="font-mono-ui text-[11px] text-[var(--fg-muted)]">{u.email}</div>
                      </td>
                      <td className="px-4 py-3 font-mono-ui text-[11px] text-[var(--fg-secondary)]">
                        {isProtected ? 'super_admin' : 'user'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isProtected ? (
                          <span className="text-[11px] font-mono-ui text-[var(--fg-muted)]">Protected</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u)}
                            className="p-1.5 rounded hover:bg-[var(--danger-bg)] text-[var(--fg-muted)] hover:text-[var(--danger)] cursor-pointer transition-colors"
                            aria-label={`Delete ${u.email}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
