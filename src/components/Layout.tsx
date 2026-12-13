import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  BarChart3,
  FilePlus2,
  Home,
  Menu,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/submit', label: 'File Complaint', icon: FilePlus2 },
  { to: '/track', label: 'Track', icon: Search },
  { to: '/analytics', label: 'Analytics Lab', icon: BarChart3 },
  { to: '/admin', label: 'Admin', icon: ShieldCheck },
];

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F7] text-slate-900">
      {/* Top Civic Accent Strip */}
      <div className="h-1 bg-gradient-to-r from-[#01411C] via-emerald-700 to-[#01411C]" />

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-10 h-10 rounded-xl bg-[#01411C] text-white flex items-center justify-center shadow-xs group-hover:bg-emerald-900 transition-colors shrink-0">
              {/* Crisp Crescent & 5-Pointed Star Civic Emblem */}
              <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none" aria-hidden="true">
                <path
                  d="M21.8 8.4a9.8 9.8 0 1 0 5.4 16.5A8.2 8.2 0 1 1 21.8 8.4Z"
                  fill="currentColor"
                />
                <polygon
                  points="24.2,10.5 25.1,13.1 27.8,13.1 25.6,14.7 26.4,17.3 24.2,15.7 22.0,17.3 22.8,14.7 20.6,13.1 23.3,13.1"
                  fill="currentColor"
                />
              </svg>
            </div>
            <div className="leading-tight whitespace-nowrap">
              <div className="font-display font-bold text-slate-900 text-[15px] tracking-tight">
                Pakistan Citizen Portal
              </div>
              <div className="text-[11px] font-medium text-emerald-800/80">
                Complaint Analysis &amp; Resolution System
              </div>
            </div>
          </Link>

          {/* Desktop Navigation — strictly single-line, no wrapping */}
          <nav className="hidden lg:flex items-center gap-1 shrink-0">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[#01411C] text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Primary Action */}
          <div className="hidden lg:flex items-center shrink-0">
            <Link
              to="/submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#01411C] hover:bg-emerald-900 text-white text-sm font-semibold whitespace-nowrap shadow-xs transition-colors"
            >
              <FilePlus2 className="w-4 h-4 shrink-0" />
              <span>New Complaint</span>
            </Link>
          </div>

          {/* Mobile / Tablet Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'bg-[#01411C] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Clean Civic Footer */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="font-display font-bold text-white text-base">
                Pakistan Citizen Portal
              </div>
              <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">
                Complaint Analysis &amp; Resolution Prediction System built for automated citizen
                grievance classification, urgency scoring, regional hotspot clustering, and SLA
                resolution forecasting across Pakistan.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white mb-3">
                Data Mining Models
              </h4>
              <ul className="space-y-1.5 text-sm text-slate-400">
                <li>NLP Preprocessing (English &amp; Roman Urdu) &amp; TF-IDF</li>
                <li>Multinomial Naive Bayes Department Classification</li>
                <li>Weighted Cosine K-NN &amp; Regression Resolution Prediction</li>
                <li>K-Means Hotspot Clustering &amp; Apriori Association Rules</li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white mb-3">
                Quick Navigation
              </h4>
              <ul className="space-y-1.5 text-sm text-slate-400">
                <li><Link to="/submit" className="hover:text-white transition-colors">File a Complaint</Link></li>
                <li><Link to="/track" className="hover:text-white transition-colors">Track Existing Complaint</Link></li>
                <li><Link to="/analytics" className="hover:text-white transition-colors">Data Mining Analytics Lab</Link></li>
                <li><Link to="/admin" className="hover:text-white transition-colors">Officer &amp; Dataset Console</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>Pakistan Citizen Portal — Data Mining Project</span>
            <span>React • Supabase PostgreSQL • Vercel</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
