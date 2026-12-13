import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Flame,
  GitBranch,
  Layers,
  Loader2,
  RefreshCw,
  Sliders,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { api } from '../lib/api';
import { CATEGORIES, PROVINCES, SAMPLE_SCENARIOS, urgencyBadgeClass } from '../lib/constants';
import type { AnalyticsData, PredictionResult } from '../types';

type TabKey = 'overview' | 'predictor' | 'clustering' | 'evaluation';

const URGENCY_COLORS = ['#DC2626', '#EA580C', '#D97706', '#64748B'];

export default function DataMiningLabPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as TabKey) || 'overview';
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [minConfidence, setMinConfidence] = useState(60);

  // Predictor Sandbox State
  const [sbTitle, setSbTitle] = useState(SAMPLE_SCENARIOS[0].title);
  const [sbDesc, setSbDesc] = useState(SAMPLE_SCENARIOS[0].description);
  const [sbProvince, setSbProvince] = useState(SAMPLE_SCENARIOS[0].province);
  const [sbCategory, setSbCategory] = useState('Auto-Detect');
  const [sbLoading, setSbLoading] = useState(false);
  const [sbResult, setSbResult] = useState<PredictionResult | null>(null);

  const loadAnalytics = () => {
    setLoading(true);
    api
      .getAnalytics()
      .then((res) => {
        if (res?.summary) setData(res);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  useEffect(() => {
    const t = searchParams.get('tab') as TabKey | null;
    if (t && ['overview', 'predictor', 'clustering', 'evaluation'].includes(t)) {
      setActiveTab(t);
    }
  }, [searchParams]);

  // Run initial sandbox prediction when opening predictor tab
  useEffect(() => {
    if (activeTab === 'predictor' && !sbResult) {
      runSandboxPredict();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const switchTab = (tab: TabKey) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const runSandboxPredict = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!`${sbTitle} ${sbDesc}`.trim()) return;
    setSbLoading(true);
    try {
      const res = await api.predict({
        title: sbTitle,
        description: sbDesc,
        province: sbProvince,
        category: sbCategory === 'Auto-Detect' ? null : sbCategory,
      });
      setSbResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setSbLoading(false);
    }
  };

  const tabs: { key: TabKey; label: string; icon: typeof BarChart3 }[] = [
    { key: 'overview', label: 'Executive Trends', icon: BarChart3 },
    { key: 'predictor', label: 'Live Predictor Sandbox', icon: BrainCircuit },
    { key: 'clustering', label: 'K-Means & Apriori Rules', icon: Layers },
    { key: 'evaluation', label: 'Model Eval & Confusion Matrix', icon: Target },
  ];

  const filteredRules = (data?.associationRules || []).filter(
    (r) => r.confidence >= minConfidence
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            Complaint Analysis &amp; Resolution Prediction Lab
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            All metrics, K-Means clusters, Apriori rules, and 80/20 confusion matrices are computed
            live over the active database ({data?.summary.total ?? '...'} complaints).
          </p>
        </div>

        <button
          type="button"
          onClick={loadAnalytics}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-700 shadow-xs cursor-pointer self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Recompute Models
        </button>
      </div>

      {/* Tab Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-1.5 shadow-xs flex flex-wrap gap-1.5">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => switchTab(key)}
            className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === key
                ? 'bg-[#01411C] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <div className="py-20 text-center text-slate-500 flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-700" />
          <p className="text-sm font-medium">Training Naive Bayes, K-Means &amp; Apriori models...</p>
        </div>
      ) : (
        <>
          {/* ================================================================
              TAB 1: EXECUTIVE TRENDS & VISUAL ANALYTICS
             ================================================================ */}
          {activeTab === 'overview' && data && (
            <div className="space-y-6">
              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  {
                    label: 'Total Complaints',
                    val: data.summary.total,
                    sub: `${data.summary.pending + data.summary.inProgress} Active`,
                    accent: 'text-slate-900',
                  },
                  {
                    label: 'Resolution Rate',
                    val: `${data.summary.resolutionRate}%`,
                    sub: `${data.summary.resolved} Resolved`,
                    accent: 'text-emerald-700',
                  },
                  {
                    label: 'Avg Resolution Time',
                    val: `${data.summary.avgResolutionDays}d`,
                    sub: 'Across all sectors',
                    accent: 'text-slate-900',
                  },
                  {
                    label: 'Escalated Cases',
                    val: data.summary.escalated,
                    sub: 'SLA breached',
                    accent: 'text-rose-600',
                  },
                  {
                    label: 'Citizen Satisfaction',
                    val: `${data.summary.avgSatisfaction} / 5`,
                    sub: `Avg Sentiment ${data.summary.avgSentiment}`,
                    accent: 'text-amber-600',
                  },
                ].map((k) => (
                  <div
                    key={k.label}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs"
                  >
                    <div className="text-xs font-medium text-slate-500">{k.label}</div>
                    <div className={`font-display text-2xl font-extrabold mt-1 ${k.accent}`}>
                      {k.val}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">{k.sub}</div>
                  </div>
                ))}
              </div>

              {/* Charts Row 1 */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                  <h3 className="font-display font-bold text-base text-slate-900">
                    Monthly Complaint Volume vs Resolved Output
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">
                    6-month temporal distribution with average resolution days overlay
                  </p>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={data.monthlyTrends}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                        <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} unit="%" />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Bar yAxisId="left" dataKey="total" name="Total Filed" fill="#0F766E" radius={[6, 6, 0, 0]} />
                        <Bar yAxisId="left" dataKey="resolved" name="Resolved" fill="#10B981" radius={[6, 6, 0, 0]} />
                        <Area
                          yAxisId="right"
                          type="monotone"
                          dataKey="resolutionRate"
                          name="Resolution %"
                          stroke="#D97706"
                          fill="#FEF3C7"
                          fillOpacity={0.35}
                          strokeWidth={2}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                  <h3 className="font-display font-bold text-base text-slate-900">
                    Urgency &amp; Severity Distribution
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">
                    NLP urgency classification share across submitted grievances
                  </p>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.urgencyStats}
                          dataKey="count"
                          nameKey="urgency"
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={92}
                          paddingAngle={4}
                        >
                          {data.urgencyStats.map((entry, idx) => (
                            <Cell key={entry.urgency} fill={URGENCY_COLORS[idx % URGENCY_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Charts Row 2 */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                  <h3 className="font-display font-bold text-base text-slate-900">
                    Department Sector Load &amp; Average SLA Days
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Comparison of complaint volume vs resolution speed across 8 civic sectors
                  </p>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.categoryStats} layout="vertical" margin={{ left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis type="number" tick={{ fontSize: 12 }} />
                        <YAxis dataKey="shortName" type="category" width={92} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Bar dataKey="total" name="Complaints" fill="#01411C" radius={[0, 4, 4, 0]} />
                        <Bar dataKey="avgDays" name="Avg Days" fill="#F59E0B" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Frequent Mined Keywords */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                  <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
                    <Flame className="w-4 h-4 text-amber-600" />
                    Top Mined Corpus Terms (NLP Frequency)
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Most frequent non-stopword terms extracted across English &amp; Roman Urdu records
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {data.topKeywords.map((kw, i) => (
                      <span
                        key={kw.term}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono ${
                          i < 5
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        {kw.term}
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/80 text-slate-500">
                          {kw.count}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              TAB 2: LIVE RESOLUTION PREDICTOR SANDBOX
             ================================================================ */}
          {activeTab === 'predictor' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Input Form */}
              <form
                onSubmit={runSandboxPredict}
                className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
              >
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900">
                    What-If Prediction Simulator
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Test any hypothetical complaint (English or Roman Urdu) to inspect every internal
                    Data Mining step.
                  </p>
                </div>

                {/* Preset buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_SCENARIOS.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => {
                        setSbTitle(s.title);
                        setSbDesc(s.description);
                        setSbProvince(s.province);
                        setSbCategory('Auto-Detect');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-900 text-[11px] font-medium text-slate-700 cursor-pointer transition-colors"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Complaint Title
                  </label>
                  <input
                    type="text"
                    value={sbTitle}
                    onChange={(e) => setSbTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Complaint Text
                  </label>
                  <textarea
                    rows={4}
                    value={sbDesc}
                    onChange={(e) => setSbDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Province</label>
                    <select
                      value={sbProvince}
                      onChange={(e) => setSbProvince(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    >
                      {PROVINCES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Category Override
                    </label>
                    <select
                      value={sbCategory}
                      onChange={(e) => setSbCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    >
                      <option value="Auto-Detect">Auto (Naive Bayes)</option>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={sbLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#01411C] hover:bg-emerald-900 text-white font-bold text-sm cursor-pointer"
                >
                  {sbLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Cpu className="w-4 h-4" />}
                  Run Full Data Mining Pipeline
                </button>
              </form>

              {/* Transparent Pipeline Output */}
              <div className="lg:col-span-7 space-y-5">
                {sbResult && (
                  <>
                    {/* Top Prediction Metrics */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                        <div>
                          <div className="text-xs font-semibold text-emerald-700 uppercase">
                            Predicted Output ({sbResult.prediction.predictedOutcome})
                          </div>
                          <h3 className="font-display text-xl font-extrabold text-slate-900 mt-0.5">
                            {sbResult.prediction.effectiveCategory} → {sbResult.prediction.effectiveDepartment}
                          </h3>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold border ${urgencyBadgeClass(
                            sbResult.sentiment.urgency
                          )}`}
                        >
                          {sbResult.sentiment.urgency} ({sbResult.sentiment.urgencyScore}/100)
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                        <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                          <div className="text-[11px] text-emerald-800 font-semibold">Ensemble ETA</div>
                          <div className="font-display text-2xl font-extrabold text-slate-900">
                            {sbResult.prediction.estimatedDays}d
                          </div>
                          <div className="text-[10px] font-mono text-slate-500">
                            K-NN {sbResult.prediction.knnDays}d / Reg {sbResult.prediction.regressionDays}d
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[11px] text-slate-500 font-semibold">Resolution Prob.</div>
                          <div className="font-display text-2xl font-extrabold text-emerald-700">
                            {sbResult.prediction.resolutionProbability}%
                          </div>
                          <div className="text-[10px] text-slate-500">SLA: {sbResult.prediction.slaDeadlineDays} days</div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[11px] text-slate-500 font-semibold">Escalation Risk</div>
                          <div className="font-display text-2xl font-extrabold text-rose-600">
                            {sbResult.prediction.escalationRisk}%
                          </div>
                          <div className="text-[10px] text-slate-500">Sentiment {sbResult.sentiment.sentimentScore}</div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-[11px] text-slate-500 font-semibold">Expected Rating</div>
                          <div className="font-display text-2xl font-extrabold text-amber-600">
                            {sbResult.prediction.expectedSatisfaction} ★
                          </div>
                          <div className="text-[10px] text-slate-500">{sbResult.nlp.languageDetected}</div>
                        </div>
                      </div>
                    </div>

                    {/* Naive Bayes Posterior Chart + TF-IDF Features */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                        <h4 className="font-display font-bold text-sm text-slate-900 mb-3">
                          Naive Bayes Class Posteriors (%)
                        </h4>
                        <div className="h-52">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={sbResult.classification.probabilities.slice(0, 5)}
                              layout="vertical"
                              margin={{ left: 8 }}
                            >
                              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                              <YAxis
                                dataKey="category"
                                type="category"
                                width={110}
                                tick={{ fontSize: 10 }}
                              />
                              <Tooltip />
                              <Bar dataKey="probability" fill="#059669" radius={[0, 5, 5, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                        <h4 className="font-display font-bold text-sm text-slate-900">
                          Step 1: NLP Preprocessing &amp; TF-IDF Weights
                        </h4>
                        <div className="space-y-1.5">
                          {sbResult.nlp.tfidfTopTerms.slice(0, 6).map((t) => (
                            <div key={t.term} className="text-xs">
                              <div className="flex justify-between font-mono mb-0.5">
                                <span className="text-slate-800">{t.term}</span>
                                <span className="text-emerald-700 font-semibold">{t.weight}</span>
                              </div>
                              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#01411C] rounded-full"
                                  style={{ width: `${Math.min(100, t.weight * 140)}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                          Removed stopwords:{' '}
                          <span className="font-mono text-slate-600">
                            {sbResult.nlp.removedStopwords.slice(0, 8).join(', ') || 'None'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Nearest Historical Cases Table */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                      <h4 className="font-display font-bold text-sm text-slate-900 mb-3">
                        Step 3: Cosine-Similarity K-Nearest Historical Cases (K=5 Shown)
                      </h4>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="text-slate-500 border-b border-slate-200">
                            <tr>
                              <th className="py-2 pr-3">ID</th>
                              <th className="py-2 pr-3">Historical Case</th>
                              <th className="py-2 pr-3">Province</th>
                              <th className="py-2 pr-3">Outcome</th>
                              <th className="py-2 text-right">Similarity</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {sbResult.nearestNeighbors.map((nb) => (
                              <tr key={nb.trackingId}>
                                <td className="py-2 pr-3 font-mono font-bold text-[#01411C]">
                                  {nb.trackingId}
                                </td>
                                <td className="py-2 pr-3 text-slate-800 max-w-[240px] truncate">
                                  {nb.title}
                                </td>
                                <td className="py-2 pr-3 text-slate-500">{nb.province}</td>
                                <td className="py-2 pr-3 font-medium">
                                  {nb.status} {nb.resolutionDays != null ? `(${nb.resolutionDays}d)` : ''}
                                </td>
                                <td className="py-2 text-right font-mono font-bold text-emerald-700">
                                  {nb.similarity}%
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ================================================================
              TAB 3: K-MEANS CLUSTERING & APRIORI ASSOCIATION RULES
             ================================================================ */}
          {activeTab === 'clustering' && data && (
            <div className="space-y-6">
              {/* K-Means Section */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-display font-bold text-lg text-slate-900">
                      K-Means Unsupervised Hotspot Clustering (K = {data.kmeans.k})
                    </h3>
                    <span className="font-mono text-xs px-2.5 py-1 rounded bg-slate-100 text-slate-600">
                      Converged in {data.kmeans.iterations} iter.
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-4">
                    Clusters Pakistan regions by normalized Avg Resolution Days, Escalation Rate, and
                    Unresolved Backlog.
                  </p>

                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis
                          type="number"
                          dataKey="avgResolutionDays"
                          name="Avg Resolution Days"
                          unit="d"
                          tick={{ fontSize: 12 }}
                        />
                        <YAxis
                          type="number"
                          dataKey="escalationRate"
                          name="Escalation Rate"
                          unit="%"
                          tick={{ fontSize: 12 }}
                        />
                        <ZAxis type="number" dataKey="volume" range={[90, 420]} name="Volume" />
                        <Tooltip
                          cursor={{ strokeDasharray: '3 3' }}
                          content={({ active, payload }) => {
                            if (!active || !payload?.length) return null;
                            const pt = payload[0].payload;
                            return (
                              <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-md text-xs">
                                <div className="font-bold text-slate-900">{pt.entity}</div>
                                <div className="font-semibold mt-0.5" style={{ color: pt.clusterColor }}>
                                  {pt.clusterLabel}
                                </div>
                                <div className="mt-1 text-slate-600">
                                  Avg ETA: <strong>{pt.avgResolutionDays}d</strong> • Escalated:{' '}
                                  <strong>{pt.escalationRate}%</strong> • Volume: <strong>{pt.volume}</strong>
                                </div>
                              </div>
                            );
                          }}
                        />
                        <Scatter data={data.kmeans.points} name="Provinces">
                          {data.kmeans.points.map((pt) => (
                            <Cell key={pt.entity} fill={pt.clusterColor} />
                          ))}
                        </Scatter>
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Cluster Table */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                  <h3 className="font-display font-bold text-base text-slate-900 mb-3">
                    Discovered Cluster Assignments
                  </h3>
                  <div className="space-y-2.5">
                    {data.kmeans.points.map((pt) => (
                      <div
                        key={pt.entity}
                        className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900">{pt.entity}</div>
                          <div className="text-[11px] font-semibold mt-0.5" style={{ color: pt.clusterColor }}>
                            ● {pt.clusterLabel}
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <div className="font-bold text-slate-800">{pt.avgResolutionDays}d avg</div>
                          <div className="text-[11px] text-slate-500">
                            {pt.resolutionRate}% solved • {pt.volume} cases
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Apriori Association Rules */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                      <GitBranch className="w-5 h-5 text-emerald-700" />
                      Apriori Association Rule Mining (Support, Confidence &amp; Lift)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Automatically mines frequent co-occurring patterns linking province, sector, and
                      urgency to resolution outcomes.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2">
                    <Sliders className="w-4 h-4 text-emerald-700" />
                    <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                      Min Confidence: <span className="font-mono text-emerald-700">{minConfidence}%</span>
                    </label>
                    <input
                      type="range"
                      min={55}
                      max={90}
                      step={5}
                      value={minConfidence}
                      onChange={(e) => setMinConfidence(Number(e.target.value))}
                      className="w-24 accent-emerald-700"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Antecedent (IF Condition)</th>
                        <th className="px-4 py-3">Consequent (THEN Outcome)</th>
                        <th className="px-4 py-3 text-right">Support</th>
                        <th className="px-4 py-3 text-right">Confidence</th>
                        <th className="px-4 py-3 text-right">Lift</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRules.map((r, i) => (
                        <tr key={i} className="hover:bg-emerald-50/30">
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1.5">
                              {r.antecedent.map((a) => (
                                <span
                                  key={a}
                                  className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-medium text-slate-800"
                                >
                                  {a}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-semibold ${
                                r.consequent.includes('Resolved') || r.consequent.includes('Fast')
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-800 border border-rose-200'
                              }`}
                            >
                              ⇒ {r.consequent}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right font-mono">{r.support}%</td>
                          <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                            {r.confidence}%
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-bold text-emerald-700">
                            {r.lift}×
                          </td>
                        </tr>
                      ))}
                      {filteredRules.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-400">
                            No rules meet {minConfidence}% confidence threshold. Lower the slider to inspect more patterns.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              TAB 4: MODEL EVALUATION & CONFUSION MATRIX
             ================================================================ */}
          {activeTab === 'evaluation' && data?.modelEvaluation && (
            <div className="space-y-6">
              {/* Split Banner */}
              <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    Stratified Holdout Validation ({data.modelEvaluation.split.ratio})
                  </div>
                  <h3 className="font-display text-xl font-bold mt-1">
                    {data.modelEvaluation.classifier.algorithm}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Trained on {data.modelEvaluation.split.trainSize} complaints • Evaluated blindly on{' '}
                    {data.modelEvaluation.split.testSize} unseen test complaints • Vocabulary:{' '}
                    {data.modelEvaluation.classifier.vocabSize} stemmed terms
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-center px-4 py-2 rounded-xl bg-white/10">
                    <div className="text-[11px] text-emerald-300">Accuracy</div>
                    <div className="font-display text-2xl font-extrabold">
                      {data.modelEvaluation.classifier.accuracy}%
                    </div>
                  </div>
                  <div className="text-center px-4 py-2 rounded-xl bg-white/10">
                    <div className="text-[11px] text-emerald-300">Macro F1</div>
                    <div className="font-display text-2xl font-extrabold">
                      {data.modelEvaluation.classifier.macroF1}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                {[
                  { label: 'Macro Precision', val: `${data.modelEvaluation.classifier.macroPrecision}%` },
                  { label: 'Macro Recall', val: `${data.modelEvaluation.classifier.macroRecall}%` },
                  { label: 'Macro F1-Score', val: `${data.modelEvaluation.classifier.macroF1}%` },
                  { label: 'Regressor MAE', val: `${data.modelEvaluation.regressor.mae} days` },
                  { label: 'Regressor RMSE', val: `${data.modelEvaluation.regressor.rmse} days` },
                  {
                    label: 'Within ±3 Days Acc.',
                    val: `${data.modelEvaluation.regressor.within3DaysAccuracy}%`,
                  },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs"
                  >
                    <div className="text-[11px] font-medium text-slate-500">{m.label}</div>
                    <div className="font-display text-xl font-extrabold text-slate-900 mt-1">
                      {m.val}
                    </div>
                  </div>
                ))}
              </div>

              {/* Confusion Matrix Heatmap */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs overflow-x-auto">
                <div className="mb-4">
                  <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-emerald-700" />
                    8×8 Classification Confusion Matrix (Actual Rows vs Predicted Columns)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Emerald diagonal cells show correctly classified holdout complaints; rose cells
                    indicate misclassifications.
                  </p>
                </div>

                <table className="w-full text-center text-xs border-collapse">
                  <thead>
                    <tr>
                      <th className="p-2 text-left text-slate-500 font-semibold border-b border-slate-200">
                        Actual \ Pred
                      </th>
                      {CATEGORIES.map((cat) => (
                        <th
                          key={cat}
                          className="p-2 text-slate-600 font-semibold border-b border-slate-200 max-w-[90px] truncate"
                          title={cat}
                        >
                          {cat.split(' & ')[0]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {CATEGORIES.map((actual) => (
                      <tr key={actual}>
                        <td className="p-2 text-left font-semibold text-slate-800 border-b border-slate-100 whitespace-nowrap">
                          {actual.split(' & ')[0]}
                        </td>
                        {CATEGORIES.map((pred) => {
                          const val = data.modelEvaluation!.classifier.confusionMatrix[actual]?.[pred] || 0;
                          const isDiag = actual === pred;
                          return (
                            <td
                              key={pred}
                              className={`p-2 font-mono font-bold border border-slate-100 ${
                                isDiag && val > 0
                                  ? 'bg-emerald-600 text-white'
                                  : !isDiag && val > 0
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-slate-50/50 text-slate-300'
                              }`}
                            >
                              {val}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Per-Class Classification Report */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <h3 className="font-display font-bold text-base text-slate-900 mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  Per-Class Classification Report (Holdout Set)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2.5">Civic Category</th>
                        <th className="px-4 py-2.5 text-right">Precision</th>
                        <th className="px-4 py-2.5 text-right">Recall</th>
                        <th className="px-4 py-2.5 text-right">F1-Score</th>
                        <th className="px-4 py-2.5 text-right">Test Support</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.modelEvaluation.classifier.perClass.map((row) => (
                        <tr key={row.category}>
                          <td className="px-4 py-2.5 font-semibold text-slate-900">{row.category}</td>
                          <td className="px-4 py-2.5 text-right font-mono">{row.precision}%</td>
                          <td className="px-4 py-2.5 text-right font-mono">{row.recall}%</td>
                          <td className="px-4 py-2.5 text-right font-mono font-bold text-emerald-700">
                            {row.f1}%
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-slate-500">
                            {row.support}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
