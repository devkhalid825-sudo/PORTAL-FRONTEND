import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Filter,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  api,
  exportComplaintsCSV,
  exportComplaintsJSON,
  getStoredAdminToken,
  setStoredAdminToken,
} from '../lib/api';
import {
  CATEGORIES,
  PROVINCES,
  formatShortDate,
  statusBadgeClass,
  urgencyBadgeClass,
} from '../lib/constants';
import type { Complaint, ComplaintStatus, HealthData, UrgencyLevel } from '../types';

export default function AdminConsolePage() {
  // Auth state
  const [authChecking, setAuthChecking] = useState(true);
  const [adminUser, setAdminUser] = useState<{ username: string; role: string } | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard data
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [allCountStats, setAllCountStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    escalated: 0,
    resolved: 0,
  });
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [province, setProvince] = useState('All');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [urgency, setUrgency] = useState('All');

  // Active Modal Editor
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [editStatus, setEditStatus] = useState<ComplaintStatus>('Pending');
  const [editUrgency, setEditUrgency] = useState<UrgencyLevel>('Medium');
  const [editRemarks, setEditRemarks] = useState('');
  const [editResDays, setEditResDays] = useState('');
  const [saving, setSaving] = useState(false);

  // Verify existing admin session on load
  useEffect(() => {
    const token = getStoredAdminToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }
    api
      .verifyAdmin()
      .then((res) => setAdminUser(res.user))
      .catch(() => {
        setStoredAdminToken(null);
        setAdminUser(null);
      })
      .finally(() => setAuthChecking(false));
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await api.adminLogin(username, password);
      setStoredAdminToken(res.token);
      setAdminUser(res.user);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Invalid admin credentials.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setStoredAdminToken(null);
    setAdminUser(null);
    setUsername('');
    setPassword('');
  };

  const fetchList = async () => {
    if (!adminUser) return;
    setLoading(true);
    try {
      const [res, allRes, h] = await Promise.all([
        api.getComplaints({ province, category, status, urgency, search, limit: 250 }),
        api.getComplaints({ limit: 500 }),
        api.getHealth(),
      ]);
      setComplaints(res.complaints);
      const list = allRes.complaints;
      setAllCountStats({
        total: list.length,
        pending: list.filter((c) => c.status === 'Pending').length,
        inProgress: list.filter((c) => c.status === 'In Progress').length,
        escalated: list.filter((c) => c.status === 'Escalated').length,
        resolved: list.filter((c) => c.status === 'Resolved').length,
      });
      setHealth(h);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!adminUser) return;
    const t = setTimeout(fetchList, 160);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminUser, province, category, status, urgency, search]);

  const openEditor = (c: Complaint) => {
    setSelected(c);
    setEditStatus(c.status);
    setEditUrgency(c.urgency);
    setEditRemarks(c.officerRemarks || '');
    setEditResDays(
      c.resolutionDays != null ? String(c.resolutionDays) : String(Math.round(c.predictedDays))
    );
  };

  const handleSaveEdit = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await api.updateComplaint(selected.trackingId, {
        status: editStatus,
        urgency: editUrgency,
        officerRemarks: editRemarks,
        resolutionDays: editStatus === 'Resolved' ? Number(editResDays) || 3 : undefined,
      });
      setSelected(null);
      notify(`Updated ${selected.trackingId} → ${editStatus}`);
      fetchList();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (trackingId: string) => {
    if (!confirm(`Delete complaint ${trackingId}?`)) return;
    try {
      await api.deleteComplaint(trackingId);
      setSelected(null);
      notify(`Deleted ${trackingId}`);
      fetchList();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleSeed = async (reset = false) => {
    setSeeding(true);
    try {
      const res = await api.seedDatabase(reset);
      notify(res.message);
      fetchList();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Seed failed');
    } finally {
      setSeeding(false);
    }
  };

  // Loading spinner during initial session check
  if (authChecking) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-700" />
      </div>
    );
  }

  // =========================================================================
  // ADMIN LOGIN SCREEN (Credentials: admin / admin)
  // =========================================================================
  if (!adminUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-br from-[#013215] via-[#01411C] to-[#065F46] px-7 py-7 text-white text-center">
            <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/25 mx-auto flex items-center justify-center mb-3">
              <ShieldCheck className="w-6 h-6 text-emerald-200" />
            </div>
            <h1 className="font-display text-2xl font-extrabold">Admin Portal Sign In</h1>
            <p className="text-xs text-emerald-100/90 mt-1">
              Pakistan Citizen Portal — Officer &amp; Complaint Management
            </p>
          </div>

          <form onSubmit={handleLogin} className="p-7 space-y-5">
            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Admin Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#01411C] hover:bg-emerald-900 disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Sign In to Admin Dashboard
                </>
              )}
            </button>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Default access:</span>
              <button
                type="button"
                onClick={() => {
                  setUsername('admin');
                  setPassword('admin');
                }}
                className="font-mono text-emerald-800 hover:underline font-semibold cursor-pointer"
              >
                admin / admin
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // PROTECTED ADMIN DASHBOARD
  // =========================================================================
  const isConnected = health?.storage?.mode === 'supabase' && health?.storage?.connected;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium border border-emerald-500/40">
          {toast}
        </div>
      )}

      {/* Header + Admin Session Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            Admin Portal &amp; Officer Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Signed in as <strong className="text-slate-900">{adminUser.username}</strong> (
            {adminUser.role}). Manage citizen grievances, SLA escalations, Supabase sync, and exports.
          </p>
        </div>

        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => exportComplaintsCSV(complaints)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-700 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-emerald-700" />
            Export CSV ({complaints.length})
          </button>
          <button
            type="button"
            onClick={() => exportComplaintsJSON(complaints)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-700 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            Export JSON
          </button>
          <button
            type="button"
            disabled={seeding}
            onClick={() => handleSeed(false)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#01411C] hover:bg-emerald-900 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5" />}
            Sync Supabase
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Admin KPI Summary Strip (Clickable Quick Filters) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setStatus('All')}
          className={`text-left bg-white rounded-2xl border p-5 shadow-xs transition-all cursor-pointer ${
            status === 'All' ? 'border-[#01411C] ring-1 ring-[#01411C]/20' : 'border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Total Complaints</span>
            <Database className="w-4 h-4 text-slate-400" />
          </div>
          <div className="font-display text-2xl font-extrabold text-slate-900 mt-1">
            {allCountStats.total}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">All provinces &amp; sectors</div>
        </button>

        <button
          type="button"
          onClick={() => setStatus('Pending')}
          className={`text-left bg-white rounded-2xl border p-5 shadow-xs transition-all cursor-pointer ${
            status === 'Pending' ? 'border-amber-500 ring-1 ring-amber-500/20' : 'border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Pending Review</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="font-display text-2xl font-extrabold text-amber-600 mt-1">
            {allCountStats.pending}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {allCountStats.inProgress} currently in progress
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatus('Escalated')}
          className={`text-left bg-white rounded-2xl border p-5 shadow-xs transition-all cursor-pointer ${
            status === 'Escalated' ? 'border-rose-500 ring-1 ring-rose-500/20' : 'border-slate-200 hover:border-rose-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Escalated (SLA Alert)</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="font-display text-2xl font-extrabold text-rose-600 mt-1">
            {allCountStats.escalated}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Requires senior officer action</div>
        </button>

        <button
          type="button"
          onClick={() => setStatus('Resolved')}
          className={`text-left bg-white rounded-2xl border p-5 shadow-xs transition-all cursor-pointer ${
            status === 'Resolved' ? 'border-emerald-600 ring-1 ring-emerald-600/20' : 'border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Resolved Cases</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-display text-2xl font-extrabold text-emerald-700 mt-1">
            {allCountStats.resolved}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {allCountStats.total
              ? `${((allCountStats.resolved / allCountStats.total) * 100).toFixed(1)}% resolution rate`
              : '0%'}
          </div>
        </button>
      </div>

      {/* Database Connection Info Strip */}
      <div
        className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
          isConnected
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-amber-50 border-amber-200 text-amber-950'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Database className="w-4 h-4 shrink-0" />
          <span>
            <strong>Storage Engine:</strong> {health?.storage?.message || 'Connecting...'}
          </span>
        </div>
        <button
          type="button"
          onClick={fetchList}
          className="inline-flex items-center gap-1 font-semibold underline cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="lg:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, title, city, department..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
          />
        </div>

        <select
          value={province}
          onChange={(e) => setProvince(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
        >
          <option value="All">All Provinces</option>
          {PROVINCES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
        >
          <option value="All">All Statuses</option>
          {['Pending', 'In Progress', 'Resolved', 'Escalated'].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={urgency}
          onChange={(e) => setUrgency(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
        >
          <option value="All">All Urgencies</option>
          {['Critical', 'High', 'Medium', 'Low'].map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
            <Filter className="w-3.5 h-3.5 text-emerald-700" />
            Showing {complaints.length} records
          </span>
          {loading && <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Tracking ID</th>
                <th className="px-4 py-3">Complaint &amp; Citizen</th>
                <th className="px-4 py-3">Jurisdiction</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Urgency</th>
                <th className="px-4 py-3">Pred / Actual</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {complaints.slice(0, 60).map((c) => (
                <tr key={c.trackingId} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-mono font-bold text-[#01411C] whitespace-nowrap">
                    {c.trackingId}
                  </td>
                  <td className="px-4 py-3 max-w-[230px]">
                    <div className="font-semibold text-slate-900 truncate">{c.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {c.citizenName} • {formatShortDate(c.createdAt)}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="font-medium text-slate-800">{c.city}</div>
                    <div className="text-[11px] text-slate-500">{c.province}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="font-medium text-slate-800">{c.department}</div>
                    <div className="text-[11px] text-slate-400">{c.category}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-md font-semibold border ${urgencyBadgeClass(
                        c.urgency
                      )}`}
                    >
                      {c.urgency}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono whitespace-nowrap">
                    <span className="font-bold text-slate-800">{c.predictedDays}d</span>
                    <span className="text-slate-400">
                      {' '}
                      / {c.resolutionDays != null ? `${c.resolutionDays}d` : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`px-2.5 py-0.5 rounded-md font-semibold border ${statusBadgeClass(
                        c.status
                      )}`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditor(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold cursor-pointer"
                      >
                        <Settings2 className="w-3 h-3" /> Manage
                      </button>
                      <Link
                        to={`/track?id=${encodeURIComponent(c.trackingId)}`}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
                        title="Open Tracker"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Officer Action Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <div className="font-mono text-xs text-emerald-300">{selected.trackingId}</div>
                <h3 className="font-display font-bold text-base">Update Complaint Status</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-semibold text-slate-900">{selected.title}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {selected.city}, {selected.province} • {selected.department} • AI ETA:{' '}
                  <strong>{selected.predictedDays}d</strong>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as ComplaintStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    {['Pending', 'In Progress', 'Resolved', 'Escalated'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Urgency</label>
                  <select
                    value={editUrgency}
                    onChange={(e) => setEditUrgency(e.target.value as UrgencyLevel)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    {['Critical', 'High', 'Medium', 'Low'].map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {editStatus === 'Resolved' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Actual Resolution Days
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={editResDays}
                    onChange={(e) => setEditResDays(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department Officer Remarks
                </label>
                <textarea
                  rows={3}
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleDelete(selected.trackingId)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Record
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveEdit}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#01411C] hover:bg-emerald-900 text-white text-xs font-semibold cursor-pointer"
                  >
                    {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
