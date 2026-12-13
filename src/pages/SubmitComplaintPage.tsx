import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileCheck2,
  Loader2,
  Send,
} from 'lucide-react';
import { api } from '../lib/api';
import {
  CATEGORIES,
  CATEGORY_DEPARTMENTS,
  PROVINCES,
  PROVINCE_CITIES,
  SAMPLE_SCENARIOS,
} from '../lib/constants';
import type { Complaint, PredictionResult } from '../types';

function formatCnic(raw: string) {
  const digits = raw.replace(/\D/g, '').slice(0, 13);
  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

export default function SubmitComplaintPage() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'Auto-Detect';

  const [citizenName, setCitizenName] = useState('');
  const [cnic, setCnic] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [province, setProvince] = useState<string>('Punjab');
  const [city, setCity] = useState<string>('Lahore');
  const [category, setCategory] = useState<string>(initialCategory);
  const [department, setDepartment] = useState<string>('Auto-Assign');
  const [urgency, setUrgency] = useState<string>('Auto-Detect');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const [livePred, setLivePred] = useState<PredictionResult | null>(null);
  const [predicting, setPredicting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<{
    complaint: Complaint;
    analysis: PredictionResult;
    mode: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const cities = PROVINCE_CITIES[province] || [];
    if (cities.length && !cities.includes(city)) {
      setCity(cities[0]);
    }
  }, [province, city]);

  useEffect(() => {
    const combined = `${title} ${description}`.trim();
    if (combined.length < 10) {
      setLivePred(null);
      return;
    }

    const timer = setTimeout(() => {
      setPredicting(true);
      api
        .predict({
          title,
          description,
          province,
          category: category === 'Auto-Detect' ? null : category,
          department: department === 'Auto-Assign' ? null : department,
          urgency: urgency === 'Auto-Detect' ? null : urgency,
        })
        .then(setLivePred)
        .catch(() => {})
        .finally(() => setPredicting(false));
    }, 350);

    return () => clearTimeout(timer);
  }, [title, description, province, category, department, urgency]);

  const applySample = (s: (typeof SAMPLE_SCENARIOS)[number]) => {
    setCitizenName((prev) => prev || 'Ali Hassan');
    setPhone((prev) => prev || '0300-4521890');
    setProvince(s.province);
    setCity(s.city);
    setTitle(s.title);
    setDescription(s.description);
    setCategory('Auto-Detect');
    setDepartment('Auto-Assign');
    setUrgency('Auto-Detect');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!citizenName.trim() || !title.trim() || !description.trim()) {
      setError('Please fill in your Name, Complaint Title, and Detailed Description.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.createComplaint({
        citizenName,
        cnic,
        phone,
        email,
        province,
        city,
        category,
        department,
        urgency,
        title,
        description,
      });
      setSubmitted({
        complaint: res.complaint,
        analysis: res.analysis,
        mode: res.mode,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyId = () => {
    if (!submitted) return;
    navigator.clipboard.writeText(submitted.complaint.trackingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const availableDepts =
    category !== 'Auto-Detect'
      ? CATEGORY_DEPARTMENTS[category] || []
      : Object.values(CATEGORY_DEPARTMENTS).flat();

  if (submitted) {
    const { complaint, analysis, mode } = submitted;
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-[#01411C] to-emerald-800 px-8 py-7 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <FileCheck2 className="w-6 h-6 text-emerald-200" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-extrabold">
                  Official Citizen Portal Receipt
                </h1>
                <p className="text-xs text-emerald-100/90 mt-0.5">
                  Complaint registered and analyzed by the Data Mining engine
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white/15 border border-white/25 rounded-xl px-4 py-2.5">
              <div>
                <div className="text-[11px] text-emerald-200">Tracking ID</div>
                <div className="font-mono text-lg font-bold tracking-wide">
                  {complaint.trackingId}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyId}
                className="p-2 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                title="Copy Tracking ID"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
                <div className="text-xs font-semibold text-emerald-800">Routed Department</div>
                <div className="font-display text-lg font-bold text-slate-900 mt-1">
                  {complaint.department}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  {complaint.category} ({complaint.aiConfidence}% confidence)
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                <div className="text-xs font-semibold text-slate-600">Predicted Resolution ETA</div>
                <div className="font-display text-lg font-bold text-slate-900 mt-1">
                  {analysis.prediction.estimatedDays} Days
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Range: {analysis.prediction.confidenceInterval[0]} –{' '}
                  {analysis.prediction.confidenceInterval[1]} days
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                <div className="text-xs font-semibold text-slate-600">Resolution Probability</div>
                <div className="font-display text-lg font-bold text-emerald-700 mt-1">
                  {analysis.prediction.resolutionProbability}%
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {analysis.prediction.predictedOutcome}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-5 space-y-2 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-bold text-slate-900 text-base">
                  {complaint.title}
                </h2>
                <span className="text-xs font-semibold text-slate-700">
                  Priority: {complaint.urgency}
                </span>
              </div>
              <p className="text-slate-600 leading-relaxed">{complaint.description}</p>
              <div className="pt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                <span>
                  Citizen: <strong className="text-slate-800">{complaint.citizenName}</strong>
                </span>
                <span>
                  Location:{' '}
                  <strong className="text-slate-800">
                    {complaint.city}, {complaint.province}
                  </strong>
                </span>
                <span>
                  Database:{' '}
                  <strong className="text-emerald-700">
                    {mode === 'supabase' ? 'Saved to Supabase PostgreSQL' : 'Saved in Active Session'}
                  </strong>
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-600 mb-3">
                Similar Historical Cases Matched by K-NN Predictor
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {analysis.nearestNeighbors.slice(0, 3).map((nb) => (
                  <Link
                    key={nb.trackingId}
                    to={`/track?id=${encodeURIComponent(nb.trackingId)}`}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-300 bg-slate-50/50 transition-all"
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-[#01411C]">{nb.trackingId}</span>
                      <span className="text-emerald-700 font-semibold">{nb.similarity}% match</span>
                    </div>
                    <div className="text-xs font-medium text-slate-800 mt-1 line-clamp-2">
                      {nb.title}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-2">
                      {nb.status} {nb.resolutionDays ? `• ${nb.resolutionDays}d` : ''}
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(null);
                  setTitle('');
                  setDescription('');
                  setLivePred(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
              >
                File Another Complaint
              </button>
              <div className="flex items-center gap-3">
                <Link
                  to="/analytics"
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold"
                >
                  View Updated Analytics
                </Link>
                <Link
                  to={`/track?id=${encodeURIComponent(complaint.trackingId)}`}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#01411C] hover:bg-emerald-900 text-white text-sm font-semibold"
                >
                  Track Live Status <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-7 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            Lodge a New Public Complaint
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Submit in English or Roman Urdu. Live classification and resolution forecasting update automatically as you type.
          </p>
        </div>

        {/* Sample quick-fill selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Fill sample:</span>
          {SAMPLE_SCENARIOS.slice(0, 3).map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => applySample(s)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-500 hover:text-emerald-900 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6"
        >
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Citizen Information */}
          <div>
            <h2 className="font-display font-bold text-sm text-slate-900 mb-3">
              1. Citizen Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={citizenName}
                  onChange={(e) => setCitizenName(e.target.value)}
                  placeholder="e.g. Muhammad Usman"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  CNIC (Optional)
                </label>
                <input
                  type="text"
                  value={cnic}
                  onChange={(e) => setCnic(formatCnic(e.target.value))}
                  placeholder="35202-1234567-1"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="citizen@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                />
              </div>
            </div>
          </div>

          {/* Location & Routing */}
          <div className="pt-4 border-t border-slate-100">
            <h2 className="font-display font-bold text-sm text-slate-900 mb-3">
              2. Jurisdiction &amp; Department Routing
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Province / Territory *
                </label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                >
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  City / District *
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                >
                  {(PROVINCE_CITIES[province] || []).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setDepartment('Auto-Assign');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                >
                  <option value="Auto-Detect">Auto-Detect via Naive Bayes</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Target Department
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                >
                  <option value="Auto-Assign">Auto-Assign Department</option>
                  {availableDepts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Complaint Details */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm text-slate-900">
                3. Complaint Details
              </h2>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-700"
              >
                <option value="Auto-Detect">Urgency: Auto-Score</option>
                <option value="Critical">Urgency: Critical</option>
                <option value="High">Urgency: High</option>
                <option value="Medium">Urgency: Medium</option>
                <option value="Low">Urgency: Low</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Complaint Subject / Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Transformer burnt causing 48-hour blackout / Bijli nahi aa rahi"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Detailed Description (English or Roman Urdu) *
              </label>
              <textarea
                rows={5}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the exact issue, street/sector, how long it has been unresolved, and any prior reference numbers..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#01411C] hover:bg-emerald-900 disabled:opacity-60 text-white font-bold text-sm shadow-xs transition-colors cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing &amp; Submitting...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Submit Complaint &amp; Generate Tracking ID
              </>
            )}
          </button>
        </form>

        {/* Right: Live Data Mining Co-Pilot */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BrainCircuit className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-display font-bold text-sm">
                    Live Data Mining Co-Pilot
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Real-time NLP, Naive Bayes &amp; Resolution Forecast
                  </p>
                </div>
              </div>
              {predicting && <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />}
            </div>

            <div className="p-5">
              {!livePred ? (
                <div className="text-center py-8 space-y-2">
                  <BrainCircuit className="w-8 h-8 text-emerald-700/40 mx-auto" />
                  <p className="text-sm font-medium text-slate-700">
                    Start typing your complaint to preview live predictions
                  </p>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Or choose a sample complaint above to test English and Roman Urdu classification.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-emerald-900">
                        Naive Bayes Classification
                      </span>
                      <span className="font-mono font-bold text-emerald-700">
                        {livePred.classification.confidence}% confidence
                      </span>
                    </div>
                    <div className="font-display text-lg font-extrabold text-slate-900 mt-1">
                      {livePred.prediction.effectiveCategory}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      Routed Department:{' '}
                      <strong className="text-slate-900">
                        {livePred.prediction.effectiveDepartment}
                      </strong>
                    </div>

                    <div className="mt-3 space-y-1.5">
                      {livePred.classification.probabilities.slice(0, 3).map((p) => (
                        <div key={p.category} className="text-[11px]">
                          <div className="flex justify-between text-slate-600 mb-0.5">
                            <span>{p.category}</span>
                            <span className="font-mono">{p.probability}%</span>
                          </div>
                          <div className="h-1.5 bg-white rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-600 rounded-full"
                              style={{ width: `${p.probability}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-emerald-700" />
                        Predicted Resolution
                      </div>
                      <div className="font-display text-2xl font-extrabold text-slate-900 mt-1">
                        {livePred.prediction.estimatedDays}d
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        Range: {livePred.prediction.confidenceInterval[0]}–
                        {livePred.prediction.confidenceInterval[1]}d
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        Resolution Prob.
                      </div>
                      <div className="font-display text-2xl font-extrabold text-emerald-700 mt-1">
                        {livePred.prediction.resolutionProbability}%
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Escalation Risk: {livePred.prediction.escalationRisk}%
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 text-xs">
                    <div>
                      <div className="text-slate-500">Detected Urgency &amp; Sentiment</div>
                      <div className="font-semibold text-slate-800 mt-0.5">
                        {livePred.sentiment.sentimentLabel} ({livePred.sentiment.sentimentScore})
                      </div>
                    </div>
                    <span className="font-bold text-slate-900">
                      {livePred.sentiment.urgency}
                    </span>
                  </div>

                  <div className="pt-1 text-xs">
                    <div className="flex items-center justify-between text-slate-500 mb-1.5">
                      <span className="font-semibold">Top TF-IDF Terms</span>
                      <span className="font-mono text-[11px] text-emerald-700">
                        {livePred.nlp.languageDetected}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-slate-700 leading-relaxed">
                      {livePred.nlp.tfidfTopTerms
                        .slice(0, 6)
                        .map((t) => `${t.term} (${t.weight})`)
                        .join(' · ')}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
