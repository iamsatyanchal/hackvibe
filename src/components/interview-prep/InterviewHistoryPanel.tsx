import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Loader, MessageSquare, NotepadText, Package, X, ChartPie, Speech, BicepsFlexed, MessageSquareWarning, Zap, ListStart, Telescope } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart as RePieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import Nohist from '../chat/nohist.svg?react';
import { cn } from '@/lib/utils';
import { SavedIdeaData } from '@/types/saved-ideas';
import { toast } from '@/hooks/use-toast';

const GROQ_API_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const viteEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
const GROQ_API_KEY = viteEnv?.VITE_GROQ_API_KEY || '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';

const PANEL_WIDTH = 360;

const ANALYSIS_SYSTEM_PROMPT = `You are an expert technical interview evaluator.
Read the full interview transcript and return objective, specific feedback.

Return ONLY valid JSON with this exact schema:
{
  "overallScore": number, // 0-100
  "hireReadiness": "Low" | "Medium" | "High",
  "summary": string,
  "strengths": string[],
  "mistakes": string[],
  "improvements": string[],
  "nextSteps": string[],
  "skillBreakdown": [
    { "skill": string, "score": number } // 0-100
  ],
  "communication": {
    "clarity": number, // 0-100
    "confidence": number, // 0-100
    "structure": number // 0-100
  }
}

Rules:
- Keep feedback grounded in what the candidate actually said.
- Provide 3-6 points in each array field.
- Make skillBreakdown contain 4-8 relevant interview skills.
- Do not include markdown or any extra text.`;

export interface InterviewPanelMessage {
  id: string;
  role: 'ai' | 'user';
  text: string;
}

interface SkillBreakdownItem {
  skill: string;
  score: number;
}

interface InterviewAnalysis {
  overallScore: number;
  hireReadiness: 'Low' | 'Medium' | 'High';
  summary: string;
  strengths: string[];
  mistakes: string[];
  improvements: string[];
  nextSteps: string[];
  skillBreakdown: SkillBreakdownItem[];
  communication: {
    clarity: number;
    confidence: number;
    structure: number;
  };
}

interface InterviewHistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  messages: InterviewPanelMessage[];
  projectData?: SavedIdeaData;
}

const clampScore = (value: unknown): number => {
  const parsed = Number(value);
  if (Number.isNaN(parsed)) return 0;
  return Math.max(0, Math.min(100, Math.round(parsed)));
};

const sanitizeAnalysis = (raw: unknown): InterviewAnalysis => {
  const source = (raw && typeof raw === 'object') ? (raw as Record<string, unknown>) : {};

  const rawSkills = Array.isArray(source.skillBreakdown) ? source.skillBreakdown : [];
  const skillBreakdown = rawSkills
    .map((item) => {
      const data = (item && typeof item === 'object') ? (item as Record<string, unknown>) : {};
      const skill = typeof data.skill === 'string' ? data.skill : 'Skill';
      const score = clampScore(data.score);
      return { skill, score };
    })
    .slice(0, 8);

  const communicationRaw = (source.communication && typeof source.communication === 'object')
    ? (source.communication as Record<string, unknown>)
    : {};

  return {
    overallScore: clampScore(source.overallScore),
    hireReadiness:
      source.hireReadiness === 'Low' || source.hireReadiness === 'Medium' || source.hireReadiness === 'High'
        ? source.hireReadiness
        : 'Medium',
    summary: typeof source.summary === 'string' ? source.summary : 'Interview analysis generated successfully.',
    strengths: Array.isArray(source.strengths) ? source.strengths.filter((item): item is string => typeof item === 'string').slice(0, 6) : [],
    mistakes: Array.isArray(source.mistakes) ? source.mistakes.filter((item): item is string => typeof item === 'string').slice(0, 6) : [],
    improvements: Array.isArray(source.improvements) ? source.improvements.filter((item): item is string => typeof item === 'string').slice(0, 6) : [],
    nextSteps: Array.isArray(source.nextSteps) ? source.nextSteps.filter((item): item is string => typeof item === 'string').slice(0, 6) : [],
    skillBreakdown: skillBreakdown.length ? skillBreakdown : [
      { skill: 'Problem Solving', score: 60 },
      { skill: 'System Design', score: 55 },
      { skill: 'Communication', score: 62 },
      { skill: 'Technical Depth', score: 58 },
    ],
    communication: {
      clarity: clampScore(communicationRaw.clarity),
      confidence: clampScore(communicationRaw.confidence),
      structure: clampScore(communicationRaw.structure),
    },
  };
};

const getReadinessColor = (value: InterviewAnalysis['hireReadiness']): string => {
  if (value === 'High') return 'text-emerald-600 dark:text-emerald-400';
  if (value === 'Medium') return 'text-amber-600 dark:text-amber-400';
  return 'text-rose-600 dark:text-rose-400';
};

const getConversationPayload = (messages: InterviewPanelMessage[]): string => {
  return messages
    .filter((message) => message.text !== 'Start interview.' && message.text !== '...')
    .map((message, index) => {
      const speaker = message.role === 'ai' ? 'Interviewer' : 'Candidate';
      return `${index + 1}. ${speaker}: ${message.text}`;
    })
    .join('\n');
};

const InterviewHistoryPanel: React.FC<InterviewHistoryPanelProps> = ({ isOpen, onClose, messages, projectData }) => {
  const [activeTab, setActiveTab] = useState<'history' | 'result'>('history');
  const [isGeneratingResult, setIsGeneratingResult] = useState(false);
  const [resultGenerated, setResultGenerated] = useState(false);
  const [analysis, setAnalysis] = useState<InterviewAnalysis | null>(null);
  const [resultError, setResultError] = useState('');
  const historyScrollRef = useRef<HTMLDivElement>(null);

  const visibleMessages = useMemo(
    () => messages.filter((message) => message.text !== 'Start interview.' && message.text !== '...'),
    [messages]
  );

  useEffect(() => {
    if (!isOpen || activeTab !== 'history' || !historyScrollRef.current) return;
    historyScrollRef.current.scrollTop = historyScrollRef.current.scrollHeight;
  }, [visibleMessages, isOpen, activeTab]);

  const generateResult = async () => {
    if (isGeneratingResult || !visibleMessages.length) return;

    setIsGeneratingResult(true);
    setResultError('');

    try {
      const transcript = getConversationPayload(visibleMessages);

      const response = await fetch(GROQ_API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'qwen/qwen3-32b',
          temperature: 0.2,
          max_completion_tokens: 4096,
          response_format: { type: 'json_object' },
          reasoning_effort: 'none',
          messages: [
            { role: 'system', content: ANALYSIS_SYSTEM_PROMPT },
            {
              role: 'user',
              content: `Project Context:\nTitle: ${projectData?.title || 'N/A'}\nDescription: ${projectData?.description || 'N/A'}\nTech Stack: ${projectData?.techStack?.join(', ') || 'N/A'}\n\nInterview Transcript:\n${transcript}`,
            },
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to generate result (status ${response.status}).`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;

      if (!content) {
        throw new Error('Empty response from analysis model.');
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(content);
      } catch {
        throw new Error('Invalid JSON returned from analysis model.');
      }

      const cleaned = sanitizeAnalysis(parsed);
      setAnalysis(cleaned);
      setResultGenerated(true);
      setActiveTab('result');

      toast({
        title: 'Result Ready',
        description: 'Interview performance summary generated successfully.',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to generate interview result.';
      setResultError(message);
      toast({
        title: 'Generation Failed',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingResult(false);
    }
  };

  const handleResultTabClick = () => {
    if (resultGenerated) {
      setActiveTab('result');
      return;
    }
    void generateResult();
  };

  const communicationChartData = analysis
    ? [
        { name: 'Clarity', score: analysis.communication.clarity },
        { name: 'Confidence', score: analysis.communication.confidence },
        { name: 'Structure', score: analysis.communication.structure },
      ]
    : [];

  const pieData = analysis
    ? [
        { name: 'Strengths', value: analysis.strengths.length || 1, color: '#16a34a' },
        { name: 'Focus Areas', value: (analysis.mistakes.length + analysis.improvements.length) || 1, color: '#f97316' },
      ]
    : [];

  return (
    <div
      className="fixed right-0 top-0 bottom-0 bg-background/95 backdrop-blur-xl border-border z-40 flex flex-col overflow-hidden"
      style={{
        width: isOpen ? PANEL_WIDTH : 0,
        opacity: isOpen ? 1 : 0,
        borderLeftWidth: isOpen ? 1 : 0,
        transition: 'width 260ms ease, opacity 260ms ease, border-width 260ms ease',
      }}
    >
      <div className="flex items-center justify-between p-5 border-b border-border/60 flex-shrink-0">
        <div className="flex items-center gap-2 text-foreground font-medium">
          <MessageSquare className="w-4 h-4 text-orange-500 dark:text-orange-400" />
          <span>Interview Panel</span>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground" title="Close panel">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="mt-9 flex items-center border-b border-border/60 px-4 gap-5 flex-shrink-0">
        <button
          onClick={() => setActiveTab('history')}
          className={cn(
            'text-sm bg-transparent border-b-2 transition-colors px-0 pb-3 pt-3',
            activeTab === 'history'
              ? 'border-foreground text-foreground'
              : 'border-transparent hover:border-muted-foreground text-muted-foreground hover:text-foreground'
          )}
        >
          History
        </button>
        <button
          onClick={handleResultTabClick}
          disabled={isGeneratingResult || !visibleMessages.length}
          className={cn(
            'text-sm bg-transparent border-b-2 transition-colors px-0 pb-3 pt-3 flex items-center gap-2',
            activeTab === 'result'
              ? 'border-foreground text-foreground'
              : 'border-transparent hover:border-muted-foreground text-muted-foreground hover:text-foreground',
            (isGeneratingResult || !visibleMessages.length) && 'opacity-60 cursor-not-allowed'
          )}
        >
          {isGeneratingResult ? <Loader className="h-4 w-4 animate-spin" /> : <NotepadText className="h-4 w-4" />}
          {isGeneratingResult ? 'Generating...' : 'Result'}
        </button>
      </div>

      {activeTab === 'history' && (
        <div ref={historyScrollRef} className="mt-0 flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {!visibleMessages.length ? (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <Nohist style={{ width: '200px', marginTop: '35px' }} />
              <span>No messages history yet</span>
            </div>
          ) : (
            visibleMessages.map((msg) => {
              const isAI = msg.role === 'ai';
              return (
                <div key={msg.id} className="flex flex-col w-full items-start">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">
                    {isAI ? 'Interviewer ~' : 'You ~'}
                  </span>
                  <div className="rounded-2xl text-sm leading-relaxed text-foreground">
                    {isAI ? (
                      <div className="prose prose-neutral dark:prose-invert prose-sm prose-p:leading-snug prose-p:m-0 max-w-none">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>
                    ) : (
                      msg.text
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'result' && (
        <div className="flex-1 overflow-y-auto space-y-4 scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {!analysis ? (
            <div className="h-full flex items-center justify-center text-center px-4">
              <div className="space-y-3">
                {isGeneratingResult ? (
                  <>
                    <Loader className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Analyzing interview conversation...</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground">Result will appear after analysis is generated.</p>
                    {resultError && <p className="text-xs text-rose-500">{resultError}</p>}
                  </>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="bg-card p-4 space-y-2 border-b">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Overall Score</p>
                  <p className={cn('text-sm font-semibold', getReadinessColor(analysis.hireReadiness))}>{analysis.hireReadiness}</p>
                </div>
                <p className="text-3xl font-semibold leading-none">{analysis.overallScore}<span className="text-base text-muted-foreground"> / 100</span></p>
                <p className="text-sm text-muted-foreground leading-relaxed">{analysis.summary}</p>
              </div>

              <div className="bg-card px-4 pb-4 py-0.5 border-b">
                <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><ChartPie className="h-4 w-4" />Strengths vs Focus Areas</h4>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={64} innerRadius={36}>
                        {pieData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RePieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex items-center gap-4 text-xs justify-center text-muted-foreground">
                  {pieData.map((entry) => (
                    <div key={entry.name} className="flex items-center gap-2 ">
                      <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                      <span>{entry.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-card px-4 pb-3 py-0.5 border-b">
                <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><Speech className="h-4 w-4" />Communication Metrics</h4>
                <div className="h-48 mt-7">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={communicationChartData} margin={{ left: 0, right: 12 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} />
                      <YAxis domain={[0, 99]} tickLine={false} axisLine={false} width={28} />
                      <Tooltip />
                      <Bar dataKey="score" radius={[8, 8, 0, 0]} fill="#0ea5e9" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-card px-4 pb-3 py-0.5 space-y-4.5 border-b">
                <div>
                  <h4 className="text-sm font-semibold mb-3 flex items-center gap-2"><BicepsFlexed className="h-4 w-4" />Top Strengths</h4>
                  <ul className="space-y-1 text-sm text-muted-foreground list-disc pl-5">
                    {analysis.strengths.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                   <h4 className="text-sm font-semibold mb-3 flex items-center gap-2"><MessageSquareWarning className="h-4 w-4" />Where You Missed</h4>
                 
                  <ul className="space-y-1 text-sm text-muted-foreground list-disc pl-5">
                    {analysis.mistakes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                 <h4 className="text-sm font-semibold mb-3 flex items-center gap-2"><Zap className="h-4 w-4" />Actionable Improvements</h4>
                  
                  <ul className="space-y-1 text-sm text-muted-foreground list-disc pl-5">
                    {analysis.improvements.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                   <h4 className="text-sm font-semibold mb-3 flex items-center gap-2"><ListStart className="h-4 w-4" />Next Steps</h4>
                
                  <ul className="space-y-1 text-sm text-muted-foreground list-disc pl-5">
                    {analysis.nextSteps.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-card px-4 pb-8 py-0.5 border-b">
                <h4 className="text-sm font-semibold mb-4 flex items-center gap-2"><Telescope className="h-4 w-4" />Skill Breakdown</h4>
               
                <div className="space-y-2">
                  {analysis.skillBreakdown.map((item) => (
                    <div key={item.skill}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span>{item.skill}</span>
                        <span>{item.score}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-foreground/80 rounded-full" style={{ width: `${item.score}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default InterviewHistoryPanel;
