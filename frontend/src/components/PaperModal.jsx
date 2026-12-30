import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileText,
  GraduationCap,
  Info,
  Lightbulb,
  ListChecks,
  Loader2,
  MessageSquare,
  RefreshCw,
  Send,
  Sparkles,
  Target,
  Users,
  X,
  Calendar,
  Globe2,
  BookMarked,
} from 'lucide-react';
import {
  chatWithPaper,
  normalizeApiError,
  summarizePaper,
  understandPaper,
} from '../services/api';
import { SUGGESTED_CHAT_QUESTIONS } from '../utils/constants';
import { formatDate, getCategoryBadgeStyle } from '../utils/formatters';
import GeminiConfigNotice from './GeminiConfigNotice';

const TABS = [
  { id: 'understand', label: 'Understand This Research', icon: Sparkles },
  { id: 'summary', label: 'Quick Research Summary', icon: FileText },
  { id: 'chat', label: 'AI Research Assistant', icon: MessageSquare },
  { id: 'abstract', label: 'Abstract & Details', icon: BookOpen },
];

function SectionCard({ number, title, icon: Icon, children, accent = 'indigo' }) {
  const accentMap = {
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    purple: 'bg-purple-50 text-purple-700 border-purple-100',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <section className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(15,30,58,0.03)]">
      <div className="mb-3 flex items-center gap-3">
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${accentMap[accent]}`}>
          <Icon className="h-[18px] w-[18px]" />
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            Section {number}
          </p>
          <h4 className="text-[14.5px] font-bold tracking-tight text-[#0F1E3A]">{title}</h4>
        </div>
      </div>
      <div className="text-[14px] leading-[1.7] text-slate-700">{children}</div>
    </section>
  );
}

export default function PaperModal({
  paper,
  initialTab = 'understand',
  isSaved,
  onToggleSave,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);

  // Understand state
  const [understanding, setUnderstanding] = useState(null);
  const [understandLoading, setUnderstandLoading] = useState(false);
  const [understandError, setUnderstandError] = useState(null);

  // Summary state
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState(null);

  // Chat state (session-scoped per paper)
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, paper?.id]);

  // Lock body scroll while modal is open & support Escape
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, chatLoading, activeTab]);

  const loadUnderstanding = async () => {
    if (!paper) return;
    setUnderstandLoading(true);
    setUnderstandError(null);
    try {
      const data = await understandPaper(paper);
      setUnderstanding(data);
    } catch (err) {
      setUnderstandError(normalizeApiError(err));
    } finally {
      setUnderstandLoading(false);
    }
  };

  const loadSummary = async () => {
    if (!paper) return;
    setSummaryLoading(true);
    setSummaryError(null);
    try {
      const data = await summarizePaper(paper);
      setSummary(data);
    } catch (err) {
      setSummaryError(normalizeApiError(err));
    } finally {
      setSummaryLoading(false);
    }
  };

  // Auto-trigger AI generation when opening the corresponding tab the first time
  useEffect(() => {
    if (activeTab === 'understand' && !understanding && !understandLoading && !understandError) {
      loadUnderstanding();
    }
    if (activeTab === 'summary' && !summary && !summaryLoading && !summaryError) {
      loadSummary();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, paper?.id]);

  const handleSendQuestion = async (textOverride) => {
    const text = (textOverride ?? question).trim();
    if (!text || chatLoading || !paper) return;

    const historyForRequest = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setQuestion('');
    setChatError(null);
    setChatLoading(true);

    try {
      const data = await chatWithPaper(paper, text, historyForRequest);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.answer, model: data.model },
      ]);
    } catch (err) {
      setChatError(normalizeApiError(err));
    } finally {
      setChatLoading(false);
    }
  };

  if (!paper) return null;

  const badgeStyle = getCategoryBadgeStyle(paper.primary_category);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-xs md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paper-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-[#F6F8FC] shadow-2xl">
        {/* Modal Header */}
        <div className="shrink-0 border-b border-slate-200/80 bg-white px-6 pt-5 pb-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle}`}>
                  {paper.category_label || paper.primary_category || 'Research'}
                </span>
                <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  {paper.source || 'arXiv'}
                </span>
                <span className="inline-flex items-center gap-1 text-[12px] text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {formatDate(paper.published)}
                </span>
              </div>
              <h2
                id="paper-modal-title"
                className="font-serif text-[21px] font-semibold leading-snug text-[#0F1E3A] md:text-[24px]"
              >
                {paper.title}
              </h2>
              <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-slate-500">
                <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="truncate">
                  {(paper.authors || []).length > 0
                    ? paper.authors.slice(0, 6).join(', ') +
                      (paper.authors.length > 6 ? ` (+${paper.authors.length - 6} more)` : '')
                    : 'Authors not listed'}
                </span>
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleSave(paper)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[12.5px] font-semibold transition ${
                  isSaved
                    ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-indigo-600' : ''}`} />
                {isSaved ? 'Saved' : 'Save'}
              </button>
              {paper.url && (
                <a
                  href={paper.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden items-center gap-1.5 rounded-xl bg-[#0F1E3A] px-3 py-2 text-[12.5px] font-semibold text-white transition hover:bg-indigo-700 sm:inline-flex"
                >
                  Open Paper
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-[#0F1E3A]"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Tab Bar */}
          <div className="mt-4 flex gap-1 overflow-x-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex shrink-0 items-center gap-2 whitespace-nowrap px-4 py-3 text-[13px] font-semibold transition ${
                    active
                      ? 'text-indigo-700'
                      : 'text-slate-500 hover:text-[#0F1E3A]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                  {active && (
                    <span className="absolute inset-x-2 bottom-0 h-[2.5px] rounded-t-full bg-indigo-600" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6">
          {/* TAB 1: UNDERSTAND THIS RESEARCH */}
          {activeTab === 'understand' && (
            <div className="mx-auto max-w-4xl space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-[12.5px] leading-relaxed text-blue-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <span>
                  <strong>Abstract-based explanation:</strong> This guide is generated by Google Gemini using only the paper&apos;s real title and abstract — not the full PDF text. Always read the original paper for complete proofs and experimental results.
                </span>
              </div>

              {understandLoading && (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                  <h4 className="text-[15px] font-semibold text-[#0F1E3A]">
                    Analyzing paper with Gemini AI...
                  </h4>
                  <p className="mt-1 text-[13px] text-slate-500">
                    Translating the abstract into 9 clear, beginner-friendly sections.
                  </p>
                </div>
              )}

              {!understandLoading && understandError && (
                understandError.code === 'gemini_not_configured' ? (
                  <GeminiConfigNotice message={understandError.message} />
                ) : (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-center">
                    <AlertTriangle className="mx-auto mb-2 h-8 w-8 text-rose-600" />
                    <h4 className="text-[15px] font-semibold text-[#0F1E3A]">
                      Could not generate explanation
                    </h4>
                    <p className="mt-1 text-[13px] text-slate-600">{understandError.message}</p>
                    <button
                      type="button"
                      onClick={loadUnderstanding}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0F1E3A] px-4 py-2 text-[13px] font-semibold text-white hover:bg-indigo-700"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Retry Explanation
                    </button>
                  </div>
                )
              )}

              {!understandLoading && !understandError && understanding && (
                <div className="space-y-4">
                  <SectionCard number="1" title="Research in Simple Words" icon={Lightbulb} accent="indigo">
                    <p>{understanding.simple_words}</p>
                  </SectionCard>

                  <div className="grid gap-4 md:grid-cols-2">
                    <SectionCard number="2" title="Problem Being Solved" icon={Target} accent="blue">
                      <p>{understanding.problem_being_solved}</p>
                    </SectionCard>
                    <SectionCard number="3" title="How It Works" icon={Cpu} accent="purple">
                      <p>{understanding.how_it_works}</p>
                    </SectionCard>
                  </div>

                  <SectionCard number="4" title="Key Findings" icon={CheckCircle2} accent="emerald">
                    <p>{understanding.key_findings}</p>
                  </SectionCard>

                  <div className="grid gap-4 md:grid-cols-2">
                    <SectionCard number="5" title="Real-World Applications" icon={Globe2} accent="blue">
                      <p>{understanding.real_world_applications}</p>
                    </SectionCard>
                    <SectionCard number="6" title="Limitations & Uncertainties" icon={AlertTriangle} accent="amber">
                      <p>{understanding.limitations}</p>
                    </SectionCard>
                  </div>

                  <SectionCard number="7" title="Why Students Should Care" icon={GraduationCap} accent="purple">
                    <p>{understanding.why_students_should_care}</p>
                  </SectionCard>

                  <SectionCard number="8" title="Five Important Takeaways" icon={ListChecks} accent="indigo">
                    <ul className="space-y-2.5">
                      {(understanding.five_takeaways || []).map((point, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-700">
                            {idx + 1}
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </SectionCard>

                  <SectionCard number="9" title="Beginner Glossary" icon={BookMarked} accent="slate">
                    {(understanding.beginner_glossary || []).length > 0 ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {understanding.beginner_glossary.map((item, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5"
                          >
                            <dt className="text-[13.5px] font-bold text-[#0F1E3A]">{item.term}</dt>
                            <dd className="mt-1 text-[13px] leading-relaxed text-slate-600">
                              {item.definition}
                            </dd>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500">No glossary terms were returned.</p>
                    )}
                  </SectionCard>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[12px] text-slate-500">
                    <span>Generated using model <strong className="text-slate-700">{understanding.model}</strong></span>
                    <button
                      type="button"
                      onClick={loadUnderstanding}
                      className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Regenerate
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: QUICK RESEARCH SUMMARY */}
          {activeTab === 'summary' && (
            <div className="mx-auto max-w-4xl space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-[12.5px] text-blue-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <span>Quick summary generated strictly from the paper&apos;s title and abstract.</span>
              </div>

              {summaryLoading && (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-center">
                  <Loader2 className="mb-3 h-7 w-7 animate-spin text-indigo-600" />
                  <h4 className="text-[15px] font-semibold text-[#0F1E3A]">
                    Creating Quick Research Summary...
                  </h4>
                  <p className="mt-1 text-[13px] text-slate-500">
                    Distilling the core problem, solution, and key terminology.
                  </p>
                </div>
              )}

              {!summaryLoading && summaryError && (
                summaryError.code === 'gemini_not_configured' ? (
                  <GeminiConfigNotice message={summaryError.message} />
                ) : (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-center">
                    <AlertTriangle className="mx-auto mb-2 h-8 w-8 text-rose-600" />
                    <h4 className="text-[15px] font-semibold text-[#0F1E3A]">
                      Could not generate summary
                    </h4>
                    <p className="mt-1 text-[13px] text-slate-600">{summaryError.message}</p>
                    <button
                      type="button"
                      onClick={loadSummary}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0F1E3A] px-4 py-2 text-[13px] font-semibold text-white hover:bg-indigo-700"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Retry Summary
                    </button>
                  </div>
                )
              )}

              {!summaryLoading && !summaryError && summary && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-indigo-600">
                      One-Sentence Summary
                    </p>
                    <p className="mt-1.5 font-serif text-[19px] font-medium leading-relaxed text-[#0F1E3A]">
                      {summary.one_sentence_summary}
                    </p>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                      <h4 className="text-[13px] font-bold uppercase tracking-wide text-slate-500">
                        Main Problem
                      </h4>
                      <p className="mt-2 text-[14px] leading-relaxed text-slate-700">
                        {summary.main_problem}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                      <h4 className="text-[13px] font-bold uppercase tracking-wide text-slate-500">
                        Proposed Solution
                      </h4>
                      <p className="mt-2 text-[14px] leading-relaxed text-slate-700">
                        {summary.proposed_solution}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <h4 className="mb-3 text-[13px] font-bold uppercase tracking-wide text-slate-500">
                      Five Key Points
                    </h4>
                    <ul className="space-y-2">
                      {(summary.five_key_points || []).map((pt, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-[14px] text-slate-700">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                      <h4 className="mb-3 text-[13px] font-bold uppercase tracking-wide text-slate-500">
                        Important Terminology
                      </h4>
                      <dl className="space-y-2.5">
                        {(summary.important_terminology || []).map((item, i) => (
                          <div key={i}>
                            <dt className="text-[13.5px] font-bold text-[#0F1E3A]">{item.term}</dt>
                            <dd className="text-[13px] text-slate-600">{item.definition}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                      <h4 className="mb-3 text-[13px] font-bold uppercase tracking-wide text-slate-500">
                        Potential Applications
                      </h4>
                      <ul className="space-y-2">
                        {(summary.potential_applications || []).map((app, i) => (
                          <li key={i} className="flex items-start gap-2 text-[13.5px] text-slate-700">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-500" />
                            <span>{app}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: AI RESEARCH ASSISTANT */}
          {activeTab === 'chat' && (
            <div className="mx-auto flex h-full max-w-4xl flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3 text-[12.5px] text-slate-600">
                Ask anything about <strong className="text-[#0F1E3A]">{paper.title}</strong>. Answers are grounded strictly in the paper&apos;s title and abstract.
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {messages.length === 0 && (
                  <div className="py-4">
                    <div className="mb-4 text-center">
                      <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                        <MessageSquare className="h-5 w-5" />
                      </div>
                      <h4 className="text-[15px] font-semibold text-[#0F1E3A]">
                        Your Personal Research Tutor
                      </h4>
                      <p className="mt-1 text-[13px] text-slate-500">
                        Pick a suggested question below or ask your own.
                      </p>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {SUGGESTED_CHAT_QUESTIONS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => handleSendQuestion(q)}
                          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left text-[13px] font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-[#0F1E3A] text-white'
                          : 'border border-slate-200/80 bg-slate-50 text-slate-800'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}

                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[13px] text-slate-600">
                      <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                      Thinking based on the paper abstract...
                    </div>
                  </div>
                )}

                {chatError && (
                  chatError.code === 'gemini_not_configured' ? (
                    <GeminiConfigNotice message={chatError.message} />
                  ) : (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] text-rose-700">
                      {chatError.message}
                    </div>
                  )
                )}

                <div ref={chatEndRef} />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendQuestion();
                }}
                className="flex items-center gap-2 border-t border-slate-200/80 bg-white p-3.5"
              >
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask a question about this paper..."
                  disabled={chatLoading}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-[13.5px] text-[#0F1E3A] placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={!question.trim() || chatLoading}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-[13px] font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  Send
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: ABSTRACT & DETAILS */}
          {activeTab === 'abstract' && (
            <div className="mx-auto max-w-4xl space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h4 className="mb-3 text-[12px] font-bold uppercase tracking-[0.08em] text-slate-400">
                  Original Abstract ({paper.source || 'arXiv'})
                </h4>
                <p className="text-[15px] leading-[1.8] text-slate-700 whitespace-pre-line">
                  {paper.abstract}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h4 className="mb-4 text-[12px] font-bold uppercase tracking-[0.08em] text-slate-400">
                  Paper Metadata
                </h4>
                <dl className="grid gap-4 sm:grid-cols-2 text-[13.5px]">
                  <div>
                    <dt className="text-slate-400">Authors</dt>
                    <dd className="mt-1 font-medium text-[#0F1E3A]">
                      {(paper.authors || []).join(', ') || 'Not listed'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Publication Date</dt>
                    <dd className="mt-1 font-medium text-[#0F1E3A]">{formatDate(paper.published)}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Categories</dt>
                    <dd className="mt-1 flex flex-wrap gap-1.5">
                      {(paper.categories?.length ? paper.categories : [paper.primary_category || 'Research']).map(
                        (cat) => (
                          <span
                            key={cat}
                            className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11.5px] text-slate-700"
                          >
                            {cat}
                          </span>
                        )
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Identifier</dt>
                    <dd className="mt-1 font-mono text-[12.5px] text-slate-700">{paper.id}</dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                  {paper.url && (
                    <a
                      href={paper.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0F1E3A] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-indigo-700"
                    >
                      View Original Paper
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  {paper.pdf_url && (
                    <a
                      href={paper.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Download PDF
                      <ExternalLink className="h-4 w-4 text-slate-400" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
