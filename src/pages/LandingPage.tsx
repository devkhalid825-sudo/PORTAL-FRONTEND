import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  Clock,
  Cpu,
  FilePlus2,
  GitBranch,
  Layers,
  MapPin,
  Search,
  TrendingUp,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatShortDate, statusBadgeClass } from '../lib/constants';
import type { AnalyticsData, Complaint } from '../types';

const PHASES = [
  {
    step: '01',
    title: 'Citizen Intake & NLP Cleaning',
    icon: FilePlus2,
    description:
      'Citizens submit grievances in English or Roman Urdu. Text undergoes tokenization, bilingual stopword removal, stemming, and TF-IDF feature weighting.',
  },
  {
    step: '02',
    title: 'Naive Bayes Auto-Routing',
    icon: BrainCircuit,
    description:
      'Multinomial Naive Bayes with Laplace smoothing classifies complaints across 8 federal and provincial sectors and routes them to the right department.',
  },
  {
    step: '03',
    title: 'Hybrid Resolution Prediction',
    icon: Clock,
    description:
      'Combines Cosine-Similarity K-Nearest Neighbors (K=7) with Multivariate Regression to forecast resolution days, SLA probability, and escalation risk.',
  },
  {
    step: '04',
    title: 'Clustering, Rules & Validation',
    icon: Layers,
    description:
      'Discovers regional bottlenecks via K-Means clustering, extracts Apriori association rules (Support, Confidence, Lift), and validates via 80/20 split.',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [trackingQuery, setTrackingQuery] = useState('');
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getAnalytics(), api.getComplaints({ limit: 6 })])
      .then(([ana, list]) => {
        if (ana?.summary) setAnalytics(ana);
        if (Array.isArray(list?.complaints)) setRecentComplaints(list.complaints);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleQuickTrack = (e: FormEvent) => {
    e.preventDefault();
    if (!trackingQuery.trim()) return;
    navigate(`/track?id=${encodeURIComponent(trackingQuery.trim())}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#013215] via-[#01411C] to-[#065F46] text-white">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Hero Left */}
            <div className="lg:col-span-7 space-y-6">
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
                Pakistan Citizen Portal
                <span className="block text-emerald-300 mt-1.5 text-2xl sm:text-4xl font-bold">
                  Complaint Analysis &amp; Resolution Prediction
                </span>
              </h1>

              <p className="text-base sm:text-lg text-emerald-50/90 max-w-2xl leading-relaxed">
                Lodge public grievances in English or Roman Urdu. Built-in Data Mining models
                automatically classify departments, score urgency, match similar historical cases,
                and forecast exact resolution timelines.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/submit"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#01411C] hover:bg-emerald-50 font-bold text-sm shadow-md transition-colors"
                >
                  <FilePlus2 className="w-4 h-4" />
                  File a Complaint
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/analytics"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-800/70 hover:bg-emerald-800 text-white border border-emerald-400/30 font-semibold text-sm transition-colors"
                >
                  <BarChart3 className="w-4 h-4 text-emerald-300" />
                  Open Analytics Lab
                </Link>
              </div>

              {/* Inline Quick Track Form */}
              <form onSubmit={handleQuickTrack} className="pt-2 max-w-lg">
                <label className="block text-xs font-medium text-emerald-100/90 mb-1.5">
                  Track an existing complaint by Tracking ID:
                </label>
                <div className="flex items-center bg-white/10 backdrop-blur-sm border border-white/25 rounded-xl p-1.5 focus-within:bg-white/15 focus-within:border-emerald-300 transition-all">
                  <Search className="w-4 h-4 text-emerald-200 ml-2.5 shrink-0" />
                  <input
                    type="text"
                    value={trackingQuery}
                    onChange={(e) => setTrackingQuery(e.target.value)}
                    placeholder="Enter Tracking ID (e.g. PCP-2026-1001)"
                    className="w-full bg-transparent px-3 py-2 text-sm text-white placeholder:text-emerald-200/60 focus:outline-none font-mono"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-semibold text-xs shrink-0 transition-colors cursor-pointer"
                  >
                    Track Now
                  </button>
                </div>
              </form>
            </div>

            {/* Hero Right: Live Metrics Summary Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-6 shadow-xl space-y-5">
                <div className="flex items-center gap-3 border-b border-white/15 pb-4">
                  <div className="w-9 h-9 rounded-lg bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center shrink-0">
                    <Cpu className="w-5 h-5 text-emerald-300" />
                  </div>
                  <div>
                    <div className="font-display font-bold text-sm text-white">
                      Live Prediction Telemetry
                    </div>
                    <div className="text-xs text-emerald-200/80">
                      Naive Bayes, Cosine K-NN &amp; K-Means
                    </div>
                  </div>
                </div>

                {/* Live KPI Grid */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="rounded-xl bg-slate-950/25 border border-white/10 p-4">
                    <div className="text-xs text-emerald-200/80">Complaints Analyzed</div>
                    <div className="font-display text-2xl font-extrabold mt-1">
                      {loading ? '...' : analytics?.summary?.total ?? 0}
                    </div>
                    <div className="text-[11px] text-emerald-300 mt-1">Across 7 Regions</div>
                  </div>
                  <div className="rounded-xl bg-slate-950/25 border border-white/10 p-4">
                    <div className="text-xs text-emerald-200/80">Resolution Rate</div>
                    <div className="font-display text-2xl font-extrabold mt-1">
                      {loading ? '...' : `${analytics?.summary?.resolutionRate ?? 0}%`}
                    </div>
                    <div className="text-[11px] text-emerald-300 mt-1">
                      {analytics?.summary?.resolved ?? 0} Resolved Cases
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950/25 border border-white/10 p-4">
                    <div className="text-xs text-emerald-200/80">Classifier Accuracy</div>
                    <div className="font-display text-2xl font-extrabold mt-1 text-emerald-300">
                      {loading
                        ? '...'
                        : `${analytics?.modelEvaluation?.classifier?.accuracy ?? 0}%`}
                    </div>
                    <div className="text-[11px] text-emerald-200/80 mt-1">80/20 Holdout Test</div>
                  </div>
                  <div className="rounded-xl bg-slate-950/25 border border-white/10 p-4">
                    <div className="text-xs text-emerald-200/80">Avg Resolution Time</div>
                    <div className="font-display text-2xl font-extrabold mt-1">
                      {loading ? '...' : `${analytics?.summary?.avgResolutionDays ?? 0}d`}
                    </div>
                    <div className="text-[11px] text-emerald-200/80 mt-1">
                      MAE: ±{analytics?.modelEvaluation?.regressor?.mae ?? 0} days
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-950/40 border border-emerald-400/20 p-3.5 flex items-center justify-between gap-3">
                  <div className="text-xs text-emerald-100 leading-snug">
                    Test any complaint in our interactive prediction simulator.
                  </div>
                  <Link
                    to="/analytics?tab=predictor"
                    className="shrink-0 px-3.5 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-bold text-xs transition-colors"
                  >
                    Try Sandbox
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Phase Data Mining Pipeline Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              How the Analysis &amp; Prediction Pipeline Works
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Four-stage automated Data Mining workflow from citizen intake to regional SLA evaluation.
            </p>
          </div>
          <Link
            to="/analytics"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
          >
            Inspect live algorithms <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PHASES.map(({ step, title, icon: Icon, description }) => (
            <div
              key={step}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-emerald-300 transition-colors"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-sm font-bold text-emerald-800">
                  Phase {step}
                </span>
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#01411C] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <h3 className="font-display font-bold text-slate-900 text-base">{title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Regional Snapshot + Top Civic Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Provincial Coverage */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-700" />
                  Provincial Resolution Performance
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Live resolution rate and mean SLA days across Pakistan regions
                </p>
              </div>
              <Link
                to="/analytics?tab=clustering"
                className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap"
              >
                K-Means Clusters →
              </Link>
            </div>

            <div className="space-y-3.5">
              {(analytics?.provinceStats || []).map((p) => (
                <div key={p.province} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-800">{p.province}</span>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-slate-500">{p.total} cases</span>
                      <span className="font-mono font-medium text-slate-700">
                        {p.avgDays}d avg
                      </span>
                      <span className="font-mono font-bold text-emerald-700 w-12 text-right">
                        {p.resolutionRate}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#01411C] to-emerald-500 transition-all duration-500"
                      style={{ width: `${Math.min(100, p.resolutionRate)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Civic Categories */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="mb-5">
              <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-emerald-700" />
                Top Complaint Sectors
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Select any sector to file a complaint directly
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(analytics?.categoryStats || []).map((c) => (
                <Link
                  key={c.category}
                  to={`/submit?category=${encodeURIComponent(c.category)}`}
                  className="group p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all"
                >
                  <div className="text-xs font-bold text-slate-900 group-hover:text-[#01411C] truncate">
                    {c.category}
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="font-display text-xl font-extrabold text-slate-900">
                      {c.total}
                    </span>
                    <span className="text-[11px] font-mono text-emerald-700 font-semibold">
                      {c.resolutionRate}% solved
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Avg SLA: {c.avgDays} days
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Public Complaints Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-700" />
                Recent Citizen Submissions
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any row to view its live status timeline and resolution forecast
              </p>
            </div>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
            >
              View All Complaints <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Tracking ID</th>
                  <th className="px-4 py-3 font-semibold">Complaint &amp; Location</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Urgency</th>
                  <th className="px-4 py-3 font-semibold">Predicted ETA</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Filed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentComplaints.map((c) => (
                  <tr
                    key={c.trackingId}
                    onClick={() => navigate(`/track?id=${encodeURIComponent(c.trackingId)}`)}
                    className="hover:bg-emerald-50/40 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-3.5 font-mono text-xs font-bold text-[#01411C] whitespace-nowrap">
                      {c.trackingId}
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <div className="font-medium text-slate-900 truncate">{c.title}</div>
                      <div className="text-xs text-slate-500">
                        {c.city}, {c.province}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                      <div className="font-semibold">{c.department}</div>
                      <div className="text-slate-400">{c.category}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
                      {c.urgency}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs whitespace-nowrap">
                      <span className="font-bold text-slate-800">{c.predictedDays}d</span>
                      <span className="text-slate-400 ml-1">({c.predictedResolutionProb}%)</span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold border ${statusBadgeClass(
                          c.status
                        )}`}
                      >
                        {c.status === 'Resolved' && <CheckCircle2 className="w-3 h-3" />}
                        {c.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right text-xs text-slate-500 whitespace-nowrap">
                      {formatShortDate(c.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
