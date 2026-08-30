import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Search,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  ShieldCheck,
  BrainCircuit,
  User,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  DollarSign,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { AIService } from '../../services/aiService';
import { StudentService } from '../../services/studentService';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { AiInsightResult, AiStructuredQueryPlan, Student } from '../../types';

export const AiAnalyticsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [queryPlan, setQueryPlan] = useState<AiStructuredQueryPlan | null>(null);
  const [insight, setInsight] = useState<AiInsightResult | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [studentSummaryLoading, setStudentSummaryLoading] = useState(false);
  const [studentInsight, setStudentInsight] = useState<AiInsightResult | null>(null);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  useEffect(() => {
    const loadStudents = async () => {
      if (!currentUser) return;
      try {
        const list = await StudentService.getStudents(schoolId, currentUser);
        setStudents(list);
        if (list.length > 0) setSelectedStudentId(list[0].id);
      } catch (err) {
        console.error('Failed to load students:', err);
      }
    };
    loadStudents();
  }, [schoolId, currentUser]);

  const handleExecuteQuery = async (customQuery?: string) => {
    const q = customQuery || query;
    if (!q.trim()) return;

    setLoading(true);
    setInsight(null);
    setQueryPlan(null);

    try {
      const res = await AIService.answerAnalyticsQuestion(currentUser, schoolId, q);
      setQueryPlan(res.queryPlan);
      setInsight(res.insight);
    } catch (err: any) {
      console.error('AI Query failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateStudentInsight = async () => {
    if (!selectedStudentId) return;
    setStudentSummaryLoading(true);
    setStudentInsight(null);

    try {
      const res = await AIService.generateStudentAcademicSummary(currentUser, schoolId, selectedStudentId);
      setStudentInsight(res);
    } catch (err: any) {
      console.error('Student AI summary failed:', err);
    } finally {
      setStudentSummaryLoading(false);
    }
  };

  const sampleQueries = [
    'How did our classes perform in the last examination?',
    'Which cohorts or students have attendance below 80%?',
    'What is our total fee collection and outstanding dues this month?',
    'How is faculty workload and weekly period distribution balance?',
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="AI Intelligence & Natural-Language Analytics"
        description="Grounded, schema-validated decision-support engine. Translates conversational queries into sandboxed statistical metrics without database mutation."
        actions={
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 text-xs font-semibold border border-purple-200 dark:border-purple-800">
            <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>Read-Only Decision Support • No PII Exposed</span>
          </div>
        }
      />

      {/* Query Search Bar */}
      <Card className="border-purple-200 dark:border-purple-900/50 shadow-md">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
            <BrainCircuit className="w-4 h-4" />
            <span>Ask Any Institutional Metric Question</span>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleExecuteQuery()}
                placeholder="e.g. Which classes have low attendance this month? or Summarize total fee dues"
                className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-4" />
            </div>
            <button
              onClick={() => handleExecuteQuery()}
              disabled={loading || !query.trim()}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 shrink-0"
            >
              {loading ? (
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>Analyze</span>
            </button>
          </div>

          {/* Quick prompt pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-[11px] text-slate-400 font-medium">Quick Prompts:</span>
            {sampleQueries.map((sq, i) => (
              <button
                key={i}
                onClick={() => {
                  setQuery(sq);
                  handleExecuteQuery(sq);
                }}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-purple-100 dark:hover:bg-purple-950/60 text-slate-600 dark:text-slate-300 transition-colors text-left"
              >
                "{sq}"
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Query Execution Plan & Grounded Result Display */}
      {queryPlan && (
        <div className="space-y-6">
          {/* Query Schema Plan Validation Badge */}
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Validated Query Plan: Metric <Badge variant="blue">{queryPlan.metric}</Badge>
                </div>
                <div className="text-[11px] text-slate-500">{queryPlan.explanation}</div>
              </div>
            </div>
            <div className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
              <span>Allowlisted Query Engine</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            </div>
          </div>

          {/* AI Grounded Insight Card */}
          {insight && (
            <Card className="border-indigo-100 dark:border-indigo-950/50 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-purple-50/50 via-indigo-50/30 to-transparent dark:from-purple-950/20 dark:via-indigo-950/10 dark:to-transparent border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <CardTitle>{insight.title}</CardTitle>
                  </div>
                  <Badge variant="purple">AI-Generated Advisory</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* Executive Narrative */}
                <div className="p-4 rounded-xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40 text-xs text-purple-950 dark:text-purple-200 leading-relaxed font-medium">
                  {insight.summary}
                </div>

                {/* Empirical Findings */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Grounded Findings</span>
                  </h4>
                  <ul className="space-y-2">
                    {insight.keyFindings.map((finding, idx) => (
                      <li key={idx} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-purple-600 dark:bg-purple-400 mt-1.5 shrink-0" />
                        <span>{finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Interventions */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Recommended Administrative Interventions</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {insight.suggestedInterventions.map((action, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-snug font-medium flex items-start gap-2"
                      >
                        <span className="w-5 h-5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-bold text-[10px] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span>{action}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Source Context Metadata Footnote */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between text-[10px] text-slate-400">
                  <div className="flex items-center gap-3">
                    <span>Source Sample: {insight.groundedSourceContext.sampleSize} records</span>
                    <span>•</span>
                    <span>Confidence Score: {insight.groundedSourceContext.confidenceScore}%</span>
                    <span>•</span>
                    <span>Academic Year: {insight.groundedSourceContext.academicYear}</span>
                  </div>
                  <div>Generated at {new Date(insight.generatedAt).toLocaleTimeString()}</div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Individual Student Academic Profile Synthesizer */}
      <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
              <div>
                <CardTitle>Individual Student Academic Diagnostic Synthesizer</CardTitle>
                <p className="text-xs text-slate-500 mt-1">
                  Synthesize cumulative exam marks, attendance records, and assignment compliance into a tailored student profile.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="text-xs font-semibold py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                >
                  {students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.firstName} {st.lastName} ({st.admissionNumber})
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleGenerateStudentInsight}
                  disabled={studentSummaryLoading || !selectedStudentId}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 shrink-0"
                >
                  {studentSummaryLoading ? (
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Generate Summary</span>
                </button>
              </div>
            </div>
          </CardHeader>

          {studentInsight && (
            <CardContent className="space-y-6 pt-0">
              <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                {studentInsight.summary}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Performance Indicators</h4>
                  <div className="space-y-2">
                    {studentInsight.keyFindings.map((kf, i) => (
                      <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs text-slate-700 dark:text-slate-300">
                        {kf}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Intervention & Mentorship Recommendations</h4>
                  <div className="space-y-2">
                    {studentInsight.suggestedInterventions.map((si, i) => (
                      <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs text-slate-700 dark:text-slate-300">
                        {si}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
};
