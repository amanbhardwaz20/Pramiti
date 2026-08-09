import React, { useState, useEffect } from 'react';
import {
  X,
  Users,
  MessageSquare,
  Shield,
  Activity,
  Trash2,
  Check,
  AlertTriangle,
  Crown,
  Server,
  RefreshCw,
  Clock
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BACKEND_URL || 'https://pramiti-backend.onrender.com';

export default function AdminConsoleModal({ user, onClose }) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'inspector' | 'retention'
  const [metrics, setMetrics] = useState({
    totalUsers: 1,
    activeThreads: 2,
    totalMessages: 12,
    routerHealth: '100% Operational',
    dataRetentionPolicy: '7-Day Auto Purge Active'
  });
  const [userList, setUserList] = useState([
    {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'amankumarmishra341@gmail.com',
      fullName: 'Aman Mishra',
      role: 'super_admin',
      threadCount: 2,
      lastActive: new Date().toISOString()
    }
  ]);
  const [logs, setLogs] = useState([]);
  const [purgeStatus, setPurgeStatus] = useState(null);
  const [isPurging, setIsPurging] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Metrics
      const mRes = await fetch(`${API_BASE_URL}/api/admin/metrics`);
      if (mRes.ok) {
        const mData = await mRes.json();
        if (mData.metrics) setMetrics(mData.metrics);
      }

      // 2. Fetch Users
      const uRes = await fetch(`${API_BASE_URL}/api/admin/users`);
      if (uRes.ok) {
        const uData = await uRes.json();
        if (uData.users) setUserList(uData.users);
      }

      // 3. Fetch Logs
      const lRes = await fetch(`${API_BASE_URL}/api/admin/logs`);
      if (lRes.ok) {
        const lData = await lRes.json();
        if (lData.logs) setLogs(lData.logs);
      }
    } catch (err) {
      console.warn('[Admin Console] Backend fetch warning:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelegateRole = async (targetUser, newRole) => {
    if (targetUser.email === 'amankumarmishra341@gmail.com') return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/delegate-role`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUserId: targetUser.id,
          targetEmail: targetUser.email,
          newRole
        })
      });

      if (res.ok) {
        setUserList(prev =>
          prev.map(u => (u.id === targetUser.id ? { ...u, role: newRole } : u))
        );
      }
    } catch (err) {
      console.error('[Admin Console] Role delegation error:', err);
    }
  };

  const handleManualPurge = async () => {
    setIsPurging(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/purge-expired`, {
        method: 'POST'
      });
      const data = await res.json();
      if (data.success) {
        setPurgeStatus(data.purgeResult || { status: 'Purge completed successfully.' });
        fetchAdminData();
      }
    } catch (err) {
      setPurgeStatus({ status: 'Purge failed: ' + err.message });
    } finally {
      setIsPurging(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#090D16]/85 backdrop-blur-md z-50 flex items-center justify-center p-4 md:p-6 animate-in fade-in duration-200">
      <div className="w-full max-w-5xl h-[85vh] bg-[#111827] border border-[#334155] rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden text-[#F8FAFC]">
        {/* Left Sidebar Tabs */}
        <div className="w-full md:w-64 bg-[#1E293B]/60 border-b md:border-b-0 md:border-r border-[#334155] p-4 flex flex-col justify-between select-none">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 px-2 py-1">
              <div className="w-7 h-7 rounded-lg bg-[#10B981]/20 text-[#10B981] flex items-center justify-center font-bold">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white">Admin Console</h3>
                <span className="text-[10px] text-[#10B981] font-mono font-semibold">Super Admin Active</span>
              </div>
            </div>

            <nav className="space-y-1 text-xs">
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-medium transition-colors ${
                  activeTab === 'overview'
                    ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/20'
                    : 'text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white'
                }`}
              >
                <Activity className="w-4 h-4" />
                <span>Platform Overview</span>
              </button>

              <button
                onClick={() => setActiveTab('users')}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-medium transition-colors ${
                  activeTab === 'users'
                    ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/20'
                    : 'text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>User Management</span>
              </button>

              <button
                onClick={() => setActiveTab('inspector')}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-medium transition-colors ${
                  activeTab === 'inspector'
                    ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/20'
                    : 'text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white'
                }`}
              >
                <Server className="w-4 h-4" />
                <span>Live Inspector</span>
              </button>

              <button
                onClick={() => setActiveTab('retention')}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-medium transition-colors ${
                  activeTab === 'retention'
                    ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/20'
                    : 'text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>Data Retention</span>
              </button>
            </nav>
          </div>

          <div className="pt-3 border-t border-[#334155]/60 flex items-center justify-between text-xs text-[#94A3B8]">
            <button
              onClick={fetchAdminData}
              className="flex items-center gap-1 hover:text-white transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <span className="font-mono text-[10px]">v1.0.0</span>
          </div>
        </div>

        {/* Right Tab Content View */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#090D16]/50">
          {/* Header Bar */}
          <div className="px-6 py-4 border-b border-[#334155] flex items-center justify-between">
            <h2 className="font-bold text-base text-white flex items-center gap-2">
              {activeTab === 'overview' && '📊 Platform Metrics Overview'}
              {activeTab === 'users' && '👥 User Accounts & Role Delegation'}
              {activeTab === 'inspector' && '🔍 Real-time Router & Thread Inspector'}
              {activeTab === 'retention' && '⚙️ Automated 7-Day Data Retention Policy'}
            </h2>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-[#1E293B] text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Canvas */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Tab 1: Platform Overview */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-[#111827] border border-[#334155] rounded-xl p-4 shadow-md">
                    <div className="flex items-center justify-between text-[#94A3B8] text-xs mb-2">
                      <span>Total Registered Users</span>
                      <Users className="w-4 h-4 text-[#818CF8]" />
                    </div>
                    <div className="text-2xl font-bold text-white">{metrics.totalUsers}</div>
                  </div>

                  <div className="bg-[#111827] border border-[#334155] rounded-xl p-4 shadow-md">
                    <div className="flex items-center justify-between text-[#94A3B8] text-xs mb-2">
                      <span>Active Chat Threads</span>
                      <MessageSquare className="w-4 h-4 text-[#10B981]" />
                    </div>
                    <div className="text-2xl font-bold text-white">{metrics.activeThreads}</div>
                  </div>

                  <div className="bg-[#111827] border border-[#334155] rounded-xl p-4 shadow-md">
                    <div className="flex items-center justify-between text-[#94A3B8] text-xs mb-2">
                      <span>Total Messages Streamed</span>
                      <Activity className="w-4 h-4 text-[#C084FC]" />
                    </div>
                    <div className="text-2xl font-bold text-white">{metrics.totalMessages}</div>
                  </div>

                  <div className="bg-[#111827] border border-[#334155] rounded-xl p-4 shadow-md">
                    <div className="flex items-center justify-between text-[#94A3B8] text-xs mb-2">
                      <span>AI Router Status</span>
                      <Server className="w-4 h-4 text-[#10B981]" />
                    </div>
                    <div className="text-sm font-semibold text-[#10B981] flex items-center gap-1.5 mt-1">
                      <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                      <span>{metrics.routerHealth}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#111827] border border-[#334155] rounded-2xl p-5 shadow-md">
                  <h4 className="font-semibold text-sm text-white mb-3">Multi-Model AI Failover Hierarchy</h4>
                  <div className="space-y-2 text-xs font-mono">
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#1E293B] border border-[#334155]">
                      <span className="text-[#818CF8] font-bold">1. Primary Tier: Groq Llama-3.3 (70B)</span>
                      <span className="text-[#10B981] font-sans font-medium">120 tokens/sec · Active</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#1E293B] border border-[#334155]">
                      <span className="text-[#C084FC] font-bold">2. Fallback Tier 1: Gemini 2.0 Flash</span>
                      <span className="text-[#CBD5E1] font-sans">Ready</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#1E293B] border border-[#334155]">
                      <span className="text-[#EC4899] font-bold">3. Fallback Tier 2: OpenRouter Free</span>
                      <span className="text-[#CBD5E1] font-sans">Ready</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: User Management & Delegation */}
            {activeTab === 'users' && (
              <div className="space-y-4">
                <div className="overflow-x-auto rounded-xl border border-[#334155] bg-[#111827]">
                  <table className="w-full text-xs text-left text-[#CBD5E1]">
                    <thead className="bg-[#1E293B] text-white font-semibold border-b border-[#334155]">
                      <tr>
                        <th className="px-4 py-3">User Email & Name</th>
                        <th className="px-4 py-3">Assigned Role</th>
                        <th className="px-4 py-3">Threads</th>
                        <th className="px-4 py-3 text-right">Role Delegation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#334155]/40">
                      {userList.map(u => {
                        const isSuperAdmin = u.email === 'amankumarmishra341@gmail.com' || u.role === 'super_admin';
                        const isAdmin = u.role === 'admin';

                        return (
                          <tr key={u.id} className="hover:bg-[#1E293B]/40 transition-colors">
                            <td className="px-4 py-3">
                              <div className="font-semibold text-white">{u.fullName}</div>
                              <div className="text-[11px] text-[#94A3B8] font-mono">{u.email}</div>
                            </td>

                            <td className="px-4 py-3">
                              {isSuperAdmin ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-bold text-[10px] border border-amber-500/40">
                                  <Crown className="w-3 h-3 text-amber-400" />
                                  SUPER ADMIN
                                </span>
                              ) : isAdmin ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#10B981]/20 text-[#10B981] font-bold text-[10px] border border-[#10B981]/40">
                                  <Shield className="w-3 h-3 text-[#10B981]" />
                                  ADMIN
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-[#1E293B] text-[#94A3B8] text-[10px]">
                                  USER
                                </span>
                              )}
                            </td>

                            <td className="px-4 py-3 font-mono">{u.threadCount || 0}</td>

                            <td className="px-4 py-3 text-right">
                              {isSuperAdmin ? (
                                <span className="text-[10px] text-amber-400 font-mono italic">Immutable</span>
                              ) : (
                                <button
                                  onClick={() => handleDelegateRole(u, isAdmin ? 'user' : 'admin')}
                                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                    isAdmin
                                      ? 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30'
                                      : 'bg-[#6366F1] text-white hover:bg-[#4F46E5]'
                                  }`}
                                >
                                  {isAdmin ? 'Demote to User' : 'Elevate to Admin'}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 3: Live Inspector */}
            {activeTab === 'inspector' && (
              <div className="space-y-4">
                <div className="bg-[#111827] border border-[#334155] rounded-xl p-4">
                  <h4 className="font-semibold text-xs text-white mb-3 flex items-center gap-2">
                    <Server className="w-4 h-4 text-[#818CF8]" /> Live Provider Invocation & Failover Logs
                  </h4>
                  <div className="space-y-2 text-xs font-mono">
                    {logs.map((log, idx) => (
                      <div key={idx} className="p-3 bg-[#090D16] border border-[#334155] rounded-xl flex items-center justify-between">
                        <div>
                          <div className="text-white font-semibold">{log.provider}</div>
                          <div className="text-[10px] text-[#94A3B8]">{log.timestamp}</div>
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.status.includes('Success') ? 'bg-[#10B981]/20 text-[#10B981]' : 'bg-amber-500/20 text-amber-300'
                          }`}>
                            {log.status}
                          </span>
                          <div className="text-[10px] text-[#94A3B8] mt-0.5">{log.latencyMs}ms</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: Data Retention Settings */}
            {activeTab === 'retention' && (
              <div className="space-y-6">
                <div className="bg-[#111827] border border-[#334155] rounded-2xl p-5 shadow-md">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white">Automated 7-Day Privacy Data Purge</h4>
                      <p className="text-xs text-[#94A3B8]">Automatically deletes threads & messages older than 7 days</p>
                    </div>
                  </div>

                  <div className="p-4 bg-[#1E293B] border border-[#334155] rounded-xl text-xs space-y-3 mb-4">
                    <div className="flex justify-between items-center border-b border-[#334155] pb-2">
                      <span className="text-[#94A3B8]">Purge Policy</span>
                      <span className="font-semibold text-[#10B981]">Active (Every 24 Hours)</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-[#334155] pb-2">
                      <span className="text-[#94A3B8]">Target Retention Window</span>
                      <span className="font-mono text-white">7 Days (168 Hours)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[#94A3B8]">Last Purge Result</span>
                      <span className="font-mono text-white">
                        {metrics.lastPurge?.status || 'Idle'} ({metrics.lastPurge?.purgedThreads || 0} threads cleaned)
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleManualPurge}
                    disabled={isPurging}
                    className="w-full bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 text-xs cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>{isPurging ? 'Purging Expired Data...' : 'Purge Expired Data Now'}</span>
                  </button>

                  {purgeStatus && (
                    <div className="mt-3 p-3 bg-[#090D16] border border-[#334155] rounded-xl text-xs font-mono text-[#10B981]">
                      ✓ {purgeStatus.status || JSON.stringify(purgeStatus)}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
