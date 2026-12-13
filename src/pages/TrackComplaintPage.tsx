import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BrainCircuit,
  CheckCircle2,
  Clock,
  FileSearch,
  Loader2,
  MapPin,
  Search,
  Star,
  Tag,
  User,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatShortDate, statusBadgeClass, urgencyBadgeClass } from '../lib/constants';
import type { Complaint, PredictionResult } from '../types';

const SAMPLE_IDS = ['PCP-2026-1001', 'PCP-2026-1008', 'PCP-2026-1015', 'PCP-2026-1024'];

export default function TrackComplaintPage() {
  const { id: paramId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = paramId || searchParams.get('id') || '';

  const [query, setQuery] = useState(initialId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [analysis, setAnalysis] = useState<PredictionResult | null>(null);
  const [ratingLoading, setRatingLoading] = useState(false);
  const [ratingSaved, setRatingSaved] = useState(false);

  const fetchComplaint = async (idToFetch: string) => {
    const clean = idToFetch.trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    setRatingSaved(false);
    try {
      const res = await api.getComplaintById(clean);
      setComplaint(res.complaint);
      setAnalysis(res.analysis);
    } catch (err) {
      setComplaint(null);
      setAnalysis(null);
      setError(err instanceof Error ? err.message : 'Complaint not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      setQuery(initialId);
      fetchComplaint(initialId);
    }
  }, [initialId]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchParams({ id: query.trim() });
    fetchComplaint(query.trim());
  };

  const handleRate = async (stars: number) => {
    if (!complaint) return;
    setRatingLoading(true);
    try {
      const res = await api.updateComplaint(complaint.trackingId, { satisfactionRating: stars });
      setComplaint(res.complaint);
      setRatingSaved(true);
    } catch (err) {
      console.error(err);
    } finally {
      setRatingLoading(false);
    }
  };

  const stepIndex = !complaint
    ? 0
    : complaint.status === 'Pending'
      ? 2
      : complaint.status === 'In Progress' || complaint.status === 'Escalated'
        ? 3
        : 4;

  const steps = [
    { label: 'Submitted', sub: 'Citizen intake logged' },
    { label: 'AI Classified', sub: 'Naive Bayes routing' },
    { label: 'Dept Assigned', sub: complaint?.department || 'Assigned' },
    {
      label: complaint?.status === 'Escalated' ? 'Escalated' : 'Investigating',
      sub: complaint?.status === 'Escalated' ? 'SLA breach escalation' : 'Field verification',
    },
    { label: 'Resolved', sub: complaint?.resolutionDays ? `Done in ${complaint.resolutionDays}d` : 'Pending closure' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            Track Complaint &amp; Resolution Forecast
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Enter your official Pakistan Citizen Portal Tracking ID to inspect status milestones,
            officer remarks, and live Data Mining predictions.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-2xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. PCP-2026-1001"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#01411C] hover:bg-emerald-900 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSearch className="w-4 h-4" />}
            Track Complaint
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Sample IDs:</span>
          {SAMPLE_IDS.map((sid) => (
            <button
              key={sid}
              type="button"
              onClick={() => {
                setQuery(sid);
                setSearchParams({ id: sid });
                fetchComplaint(sid);
              }}
              className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 font-mono font-medium transition-colors cursor-pointer"
            >
              {sid}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Result */}
      {complaint && analysis && (
        <div className="space-y-6">
          {/* Status Stepper Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-sm font-bold px-3 py-1 rounded-lg bg-emerald-50 text-[#01411C] border border-emerald-200">
                    {complaint.trackingId}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusBadgeClass(
                      complaint.status
                    )}`}
                  >
                    {complaint.status}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold border ${urgencyBadgeClass(
                      complaint.urgency
                    )}`}
                  >
                    {complaint.urgency} Priority
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900 mt-3">
                  {complaint.title}
                </h2>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <User className="w-3.5 h-3.5" /> {complaint.citizenName}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {complaint.city}, {complaint.province}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Filed {formatShortDate(complaint.createdAt)}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-slate-500">Assigned Authority</div>
                <div className="font-display font-bold text-slate-900">{complaint.department}</div>
                <div className="text-xs text-emerald-700 font-medium">{complaint.category}</div>
              </div>
            </div>

            {/* 5-Stage Progress Stepper */}
            <div className="py-6">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {steps.map((s, idx) => {
                  const done = idx <= stepIndex;
                  const isEscalatedStep = idx === 3 && complaint.status === 'Escalated';
                  return (
                    <div
                      key={s.label}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        isEscalatedStep
                          ? 'bg-rose-50 border-rose-300 text-rose-900'
                          : done
                            ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                            : 'bg-slate-50 border-slate-200 text-slate-400'
                      }`}
                    >
                      <div className="flex justify-center mb-1.5">
                        <CheckCircle2
                          className={`w-5 h-5 ${
                            isEscalatedStep
                              ? 'text-rose-600'
                              : done
                                ? 'text-emerald-600'
                                : 'text-slate-300'
                          }`}
                        />
                      </div>
                      <div className="text-xs font-bold">{s.label}</div>
                      <div className="text-[11px] opacity-80 mt-0.5 truncate">{s.sub}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Complaint Description + Remarks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Citizen Statement
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{complaint.description}</p>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1.5">
                  Department / Officer Remarks
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {complaint.officerRemarks || 'Awaiting departmental review.'}
                </p>
                {complaint.status === 'Resolved' && (
                  <div className="mt-4 pt-3 border-t border-emerald-200/80 flex items-center justify-between">
                    <span className="text-xs font-semibold text-emerald-900">
                      Rate Resolution Quality:
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          disabled={ratingLoading}
                          onClick={() => handleRate(star)}
                          className="p-1 cursor-pointer hover:scale-110 transition-transform"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              (complaint.satisfactionRating || 0) >= star
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                      {ratingSaved && (
                        <span className="text-[11px] text-emerald-700 font-semibold ml-1">Saved!</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Data Mining Explanation Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                  <BrainCircuit className="w-5 h-5 text-emerald-700" />
                  AI Resolution Prediction &amp; Feature Attribution
                </h3>
                <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                  {analysis.nlp.languageDetected}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">AI Predicted ETA</div>
                  <div className="font-display text-2xl font-extrabold text-slate-900 mt-1">
                    {analysis.prediction.estimatedDays}d
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    CI: {analysis.prediction.confidenceInterval[0]}–{analysis.prediction.confidenceInterval[1]}d
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">
                    {complaint.resolutionDays != null ? 'Actual Days' : 'Resolution Prob.'}
                  </div>
                  <div className="font-display text-2xl font-extrabold text-emerald-700 mt-1">
                    {complaint.resolutionDays != null
                      ? `${complaint.resolutionDays}d`
                      : `${analysis.prediction.resolutionProbability}%`}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {complaint.resolutionDays != null
                      ? `Error: ${Math.abs(complaint.resolutionDays - analysis.prediction.estimatedDays).toFixed(1)}d`
                      : analysis.prediction.predictedOutcome}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Escalation Risk</div>
                  <div className="font-display text-2xl font-extrabold text-amber-600 mt-1">
                    {analysis.prediction.escalationRisk}%
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Sentiment: {analysis.sentiment.sentimentScore}
                  </div>
                </div>
              </div>

              {/* Feature Attribution */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Model Feature Impact on Predicted Resolution Days
                </div>
                <div className="space-y-2">
                  {analysis.prediction.featureContributions.map((fc) => (
                    <div
                      key={fc.feature}
                      className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-100"
                    >
                      <span className="font-medium text-slate-700">{fc.feature}</span>
                      <span
                        className={`font-mono font-bold ${
                          fc.impactDays <= 0 ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {fc.impactDays > 0 ? `+${fc.impactDays}` : fc.impactDays} days
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Extracted TF-IDF Keywords */}
              <div>
                <div className="text-xs font-bold text-slate-600 mb-1.5">
                  Extracted TF-IDF Terms
                </div>
                <div className="text-xs font-mono text-slate-700 leading-relaxed">
                  {analysis.nlp.tfidfTopTerms
                    .map((t) => `${t.term} (${t.weight})`)
                    .join(' · ')}
                </div>
              </div>
            </div>

            {/* Nearest Neighbors */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="font-display font-bold text-lg text-slate-900 mb-1">
                K-NN Similar Historical Cases
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Top historical complaints matched via TF-IDF Cosine Similarity + Jurisdiction
              </p>

              <div className="space-y-3">
                {analysis.nearestNeighbors.map((nb) => (
                  <Link
                    key={nb.trackingId}
                    to={`/track?id=${encodeURIComponent(nb.trackingId)}`}
                    className="block p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 transition-all"
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-[#01411C]">{nb.trackingId}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                        {nb.similarity}% match
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-900 mt-1 line-clamp-2">
                      {nb.title}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                      <span>
                        {nb.city} • {nb.department}
                      </span>
                      <span className="font-semibold text-slate-700">
                        {nb.status} {nb.resolutionDays != null ? `(${nb.resolutionDays}d)` : ''}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
