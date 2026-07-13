import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Headset, Square, X, PanelRightClose, PanelRightOpen, RotateCcw } from 'lucide-react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import ReactMarkdown from 'react-markdown';
import Comding from '../chat/aint.svg?react';
import InterviewHistoryPanel from './InterviewHistoryPanel';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { SavedIdeaData } from '@/types/saved-ideas';

interface AIInterviewPrepProps {
  projectData?: SavedIdeaData;
  isVisible: boolean;
}

interface ChatMessage {
  id: string;
  role: 'ai' | 'user';
  text: string;
}

interface OpenAIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface StreamOptions {
  allowBeforeSession?: boolean;
  userVisibleText?: string;
  autoMicFlow?: boolean;
  isRetry?: boolean;
}

const AUTO_SEND_SILENCE_MS = 5000;

const GROQ_API_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_API_KEY = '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';

const INWORLD_TTS_ENDPOINT = 'https://api.inworld.ai/tts/v1/voice:stream';
const viteEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
const INWORLD_TTS_KEY = viteEnv?.VITE_INWORLD_TTS_KEY || 'OTdTYXNoZmRYb21hY0pDRlBTdldTRlp0N01oc3RXUTE6dlV0V2puVGljRWdzeEdBekpsU2lQVFdQbmZKYjJRYU1UOUJmU1BOZTJrWEttU1VFSVNkeVpmeGxHeUN3WjlNQQ==';

const LANGUAGE_LOCALE_MAP: Record<string, string> = {
  en: 'en-US',
  hi: 'hi-IN',
};

const resolveRecognitionLanguage = (selectedLanguage: string): string => {
  return LANGUAGE_LOCALE_MAP[selectedLanguage] || `${selectedLanguage}-${selectedLanguage.toUpperCase()}`;
};

const getSpeechRecognitionError = (
  browserSupportsSpeechRecognition: boolean,
  isMicrophoneAvailable: boolean
): string => {
  if (!browserSupportsSpeechRecognition) return 'Speech recognition is not supported in this browser.';
  if (!isMicrophoneAvailable) return 'Microphone is unavailable. Please allow microphone access.';
  return '';
};

const getSystemInstruction = (projectData?: SavedIdeaData): string => {
  return `
  You are an expert technical interviewer evaluating a candidate's project. Your tone is confident, curious, and slightly fast-paced.

CRITICAL CONSTRAINTS:
- BREVITY: Keep your responses relatively concise (2-3 sentences max).
- MARKDOWN: You CAN use markdown for emphasis (**bold**), inline code (\`code\`), or short lists if explaining a concept.
- NO META-TALK: Do not announce your questions. Just react and ask.

TTS & VOICE DELIVERY RULES:
- EMPHASIS: Use single asterisks to stress key words.
- VOCALIZATIONS: Insert Inworld non-verbal tokens naturally: [breathe], [laugh], [clear_throat].

PROJECT CONTEXT:
Title: ${projectData?.title || 'N/A'}
Description: ${projectData?.description || 'N/A'}
Tech Stack: ${projectData?.techStack?.join(', ') || 'N/A'}
`;
};

const parseOpenAIStream = (line: string): string | null => {
  if (!line.startsWith('data: ')) return null;
  const data = line.slice(6);
  if (data === '[DONE]') return null;
  try {
    const parsed = JSON.parse(data);
    return parsed.choices?.[0]?.delta?.content || '';
  } catch {
    return null;
  }
};

const normalizeForSpeech = (text: string): string => {
  return text
    .replace(/\[(sigh|laugh|breathe|cough|clear_throat|yawn)\]/gi, ' ')
    .replace(/\*/g, '')
    .replace(/`/g, '')
    .replace(/#/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

export default function RealtimeTranscriber({ projectData, isVisible }: AIInterviewPrepProps) {
  const [selectedLanguage] = useState<string>('en');
  const [sessionStarted, setSessionStarted] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isPanelOpen, setIsPanelOpen] = useState(true);

  const {
    finalTranscript,
    interimTranscript,
    listening,
    browserSupportsSpeechRecognition,
    isMicrophoneAvailable,
    resetTranscript,
  } = useSpeechRecognition();

  const sendDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const historyRef = useRef<OpenAIMessage[]>([]);
  const inflightRef = useRef<AbortController | null>(null);
  const isStreamingRef = useRef(false);
  const lastProcessedTranscriptRef = useRef('');
  const latestFinalTranscriptRef = useRef('');
  const latestInterimTranscriptRef = useRef('');
  const sessionStartedRef = useRef(false);
  const lastAttemptedTextRef = useRef(''); // Stores last input for retry logic

  useEffect(() => { isStreamingRef.current = isStreaming; }, [isStreaming]);
  useEffect(() => { sessionStartedRef.current = sessionStarted; }, [sessionStarted]);

  const stopRecognition = useCallback(() => {
    SpeechRecognition.stopListening();
  }, []);

  const startRecognition = useCallback(async () => {
    const speechError = getSpeechRecognitionError(browserSupportsSpeechRecognition, isMicrophoneAvailable);
    if (speechError) {
      setError(speechError);
      return false;
    }
    try {
      await SpeechRecognition.startListening({
        continuous: true,
        language: resolveRecognitionLanguage(selectedLanguage),
      });
      return true;
    } catch (err) {
      console.error('Recognition start error:', err);
      setError('Could not access microphone.');
      return false;
    }
  }, [browserSupportsSpeechRecognition, isMicrophoneAvailable, selectedLanguage]);

  const playTtsAudio = useCallback(async (text: string) => {
    const normalized = normalizeForSpeech(text);
    if (!normalized || !INWORLD_TTS_KEY) return;

    if (listening) stopRecognition();

    const controller = new AbortController();
    const audioChunks: Uint8Array[] = [];
    let buffer = '';
    let braceDepth = 0;
    let currentChunk = '';

    try {
      const response = await fetch(INWORLD_TTS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${INWORLD_TTS_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: normalized,
          voice_id: 'Arjun',
          audio_config: { audio_encoding: 'MP3', speaking_rate: 1 },
          temperature: 1,
          model_id: 'inworld-tts-1',
        }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) throw new Error('TTS request failed');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      const flushChunk = () => {
        if (!currentChunk.trim()) return;
        try {
          const parsed = JSON.parse(currentChunk);
          const audioContent = parsed?.result?.audioContent as string | undefined;
          if (audioContent) {
            const binary = Uint8Array.from(atob(audioContent), (c) => c.charCodeAt(0));
            audioChunks.push(binary);
          }
        } catch (err) {
          console.error('TTS chunk parse error', err);
        }
        currentChunk = '';
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        for (const char of buffer) {
          currentChunk += char;
          if (char === '{') braceDepth += 1;
          if (char === '}') braceDepth -= 1;
          if (braceDepth === 0 && currentChunk.trim()) flushChunk();
        }
        buffer = '';
      }
      flushChunk();

      if (!audioChunks.length) throw new Error('No audio returned from TTS');

      const totalLength = audioChunks.reduce((sum, chunk) => sum + chunk.length, 0);
      const merged = new Uint8Array(totalLength);
      let offset = 0;
      for (const chunk of audioChunks) {
        merged.set(chunk, offset);
        offset += chunk.length;
      }

      const blob = new Blob([merged], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);

      await new Promise<void>((resolve, reject) => {
        const audio = new Audio(url);
        audio.onended = () => resolve();
        audio.onerror = () => reject(new Error('Audio playback error'));
        audio.play().catch(reject);
      });

      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('TTS Error:', err);
      // Non-fatal error, we just don't play audio
    } finally {
      controller.abort();
    }
  }, [listening, stopRecognition]);

  const appendMessage = useCallback((role: ChatMessage['role'], text: string): string => {
    const id = `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setMessages((prev) => [...prev, { id, role, text }]);
    return id;
  }, []);

  const updateMessage = useCallback((id: string, text: string) => {
    setMessages((prev) => prev.map((item) => (item.id === id ? { ...item, text } : item)));
  }, []);

  const streamAssistantResponse = useCallback(async (inputText: string, options: StreamOptions = {}) => {
    if ((!sessionStarted && !options.allowBeforeSession) || !inputText.trim()) return;

    if (inflightRef.current) inflightRef.current.abort();
    if (options.autoMicFlow !== false && listening) stopRecognition();

    const userText = inputText.trim();
    lastAttemptedTextRef.current = userText; // Store for potential retry
    setError('');
    setIsStreaming(true);

    const visibleUserText = options.userVisibleText ?? userText;
    if (visibleUserText.trim() && visibleUserText !== 'Start interview.' && !options.isRetry) {
      appendMessage('user', visibleUserText);
    }

    // Prepare history payload
    let nextHistory = [...historyRef.current];
    if (!options.isRetry || nextHistory.length === 0 || nextHistory[nextHistory.length - 1].role !== 'user') {
       nextHistory.push({ role: 'user', content: userText });
    }
    historyRef.current = nextHistory;

    const aiMessageId = appendMessage('ai', '...');
    const controller = new AbortController();
    inflightRef.current = controller;

    try {
      const response = await fetch(GROQ_API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          messages: [{ role: 'system', content: getSystemInstruction(projectData) }, ...nextHistory],
          model: 'meta-llama/llama-4-scout-17b-16e-instruct',
          temperature: 0.7,
          max_completion_tokens: 8192,
          stream: true,
          // reasoning_effort: 'none',
        }),
        signal: controller.signal,
      });

      if (!response.ok) throw new Error('Network error from AI provider');

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let aiText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const text = parseOpenAIStream(line);
          if (!text) continue;
          aiText += text;
          updateMessage(aiMessageId, aiText);
        }
      }

      if (!aiText.trim()) {
        updateMessage(aiMessageId, 'I am ready. Please continue your answer.');
      } else {
        historyRef.current.push({ role: 'assistant', content: aiText });
        await playTtsAudio(aiText);
        
        // Auto resume mic
        if (sessionStartedRef.current) {
          setTimeout(() => { void startRecognition(); }, 300);
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      if (message !== 'The user aborted a request.') {
        setError('Connection issue. Please retry.');
        updateMessage(aiMessageId, 'Connection failed. Click retry to attempt again.');
      }
    } finally {
      inflightRef.current = null;
      setIsStreaming(false);
    }
  }, [appendMessage, listening, playTtsAudio, projectData, sessionStarted, startRecognition, stopRecognition, updateMessage]);

  const scheduleAutoSend = useCallback((stableFinalText: string, hasInterimText: boolean) => {
    const normalized = stableFinalText.trim();

    if (!sessionStarted || !normalized || isStreamingRef.current || normalized === lastProcessedTranscriptRef.current || hasInterimText) return;

    if (sendDebounceRef.current) clearTimeout(sendDebounceRef.current);

    sendDebounceRef.current = setTimeout(() => {
      const latestStableFinal = latestFinalTranscriptRef.current.trim();
      const hasOngoingSpeech = latestInterimTranscriptRef.current.trim().length > 0;
      
      if (!latestStableFinal || hasOngoingSpeech || latestStableFinal === lastProcessedTranscriptRef.current || isStreamingRef.current) return;

      stopRecognition();
      lastProcessedTranscriptRef.current = latestStableFinal;
      setLiveTranscript('');
      resetTranscript();
      streamAssistantResponse(latestStableFinal);
    }, AUTO_SEND_SILENCE_MS);
  }, [resetTranscript, sessionStarted, stopRecognition, streamAssistantResponse]);

  useEffect(() => {
    latestFinalTranscriptRef.current = finalTranscript;
    latestInterimTranscriptRef.current = interimTranscript;
    const mergedTranscript = `${finalTranscript} ${interimTranscript}`.trim();
    setLiveTranscript(mergedTranscript);
    scheduleAutoSend(finalTranscript, interimTranscript.trim().length > 0);
  }, [finalTranscript, interimTranscript, scheduleAutoSend]);

  const startInterview = useCallback(async () => {
    if (sessionStarted) return;
    setSessionStarted(true);
    setMessages([]);
    setError('');
    setLiveTranscript('');
    lastProcessedTranscriptRef.current = '';
    historyRef.current = [];
    resetTranscript();

    await streamAssistantResponse(
      `Begin the interview. Introduce yourself in one line, then ask the first question.`,
      { allowBeforeSession: true, userVisibleText: 'Start interview.', autoMicFlow: false }
    );
  }, [resetTranscript, sessionStarted, streamAssistantResponse]);

  const stopInterview = useCallback(() => {
    setSessionStarted(false);
    stopRecognition();
    if (inflightRef.current) inflightRef.current.abort();
    resetTranscript();
    setLiveTranscript('');
  }, [stopRecognition, resetTranscript]);

  const handleRetry = useCallback(() => {
    // Retry the last attempted user text
    const textToRetry = lastAttemptedTextRef.current || "Begin the interview.";
    
    // Clean up the last error message from the UI array if it was an AI failure
    setMessages(prev => {
      const lastMsg = prev[prev.length - 1];
      if (lastMsg && lastMsg.role === 'ai' && lastMsg.text.includes('Connection failed')) {
        return prev.slice(0, -1);
      }
      return prev;
    });

    streamAssistantResponse(textToRetry, { isRetry: true, allowBeforeSession: true });
  }, [streamAssistantResponse]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        stopInterview();
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setIsPanelOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stopInterview]);

  useEffect(() => {
    return () => {
      if (sendDebounceRef.current) clearTimeout(sendDebounceRef.current);
      if (inflightRef.current) inflightRef.current.abort();
      resetTranscript();
      stopRecognition();
    };
  }, [resetTranscript, stopRecognition]);

  if (!isVisible) return null;

  const latestAiMessage = messages.slice().reverse().find((m) => m.role === 'ai');

  return (
    <div className="relative mx-auto flex h-screen min-h-[680px] w-full overflow-hidden bg-background text-foreground font-sans">
      
      {/* Background Gradient */}
      <div className="pointer-events-none absolute bottom-0 inset-x-0 h-[60vh] z-0">
        <div
          className="absolute inset-0"
        //   style={{ background: 'radial-gradient(ellipse 100% 100% at 50% 100%, rgba(251, 146, 60, 0.30) 0%, rgba(14, 165, 233, 0.22) 40%, transparent 100%)' }}
        />
      </div>
      <div className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-transparent via-transparent to-muted/25 dark:to-muted/10" />

      {/* Main Center Area */}
      <div className={cn(
        "relative flex-1 flex flex-col items-center justify-center transition-all duration-500 z-10 px-6",
        isPanelOpen ? "mr-[360px]" : "mr-0"
      )}>
        
        {/* Top Right Controls */}
        <div className="absolute top-6 right-6 flex items-center gap-4 z-50">
          {error && (
            <Button variant="destructive" size="sm" onClick={handleRetry} className="rounded-full shadow-lg">
              <RotateCcw className="w-4 h-4 mr-2" /> Retry
            </Button>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsPanelOpen(!isPanelOpen)}
            className="rounded-full bg-background/70 hover:bg-muted text-muted-foreground border border-border"
            title="Toggle History (Ctrl+H)"
          >
            {isPanelOpen ? <PanelRightClose className="w-5 h-5" /> : <PanelRightOpen className="w-5 h-5" />}
          </Button>
        </div>

        {/* Start Button with Better Design */}
        {!sessionStarted && (
          <motion.div 
            className="mb-[12.85rem] flex flex-col items-center justify-center text-center px-4"
          >
            <div className="mb-">
              <Comding className="mx-auto w-[220px] md:w-[280px]" style={{ width: '280px' }} />
            </div>
            <h2 className="text-xl font-semibold mb-2" style={{ marginTop: '-20px' }}>
              Ready for the Interview?
            </h2>
            <p className="text-muted-foreground mb-8 text-base leading-relaxed">
              Start your AI-powered technical interview. Click below to begin.
            </p>
            <Button
              onClick={startInterview}
              className="gap-2 bg-foreground text-background hover:bg-foreground/90 default"
            >
              <Headset className="w-5 h-5" />
              Start Interview
            </Button>
          </motion.div>
        )}

        {/* Active AI Message (Dead Center) */}
        {sessionStarted && (
          <div className="relative flex h-full w-full max-w-5xl flex-col items-center justify-center pb-40">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full text-center flex flex-col items-center justify-center"
            >
              {latestAiMessage && (
                <div className={cn("w-full", latestAiMessage.text === '...' && "animate-pulse opacity-70")}>
                  {latestAiMessage.text === '...' ? (
                    <p className="text-foreground text-3xl md:text-4xl lg:text-4xl font-semibold leading-tight md:leading-[1.25] [text-wrap:balance] [&_p]:my-0 [&_strong]:font-bold [&_strong]:text-orange-600 dark:[&_strong]:text-orange-300 [&_code]:text-sky-700 dark:[&_code]:text-sky-300 [&_code]:bg-muted [&_code]:px-2 [&_code]:py-0.5 [&_code]:rounded-md">
                      Thinking...
                    </p>
                  ) : (
                    // Large markdown typography for center stage response text.
                    <div className="text-foreground text-2xl md:text-3xl lg:text-4xl font-semibold leading-tight md:leading-[1.25] [text-wrap:balance] [&_p]:my-0 [&_strong]:font-bold [&_strong]:text-orange-600 dark:[&_strong]:text-orange-300 [&_code]:text-sky-700 dark:[&_code]:text-sky-300 [&_code]:bg-muted [&_code]:px-2 [&_code]:py-0.5 [&_code]:rounded-md">
                      <ReactMarkdown>{latestAiMessage.text}</ReactMarkdown>
                    </div>
                  )}
                </div>
              )}
            </motion.div>

           {/* Floating Pill centered at the bottom */}
            <AnimatePresence>
              <motion.div 
                // initial={{ y: 20, opacity: 0 }}
                // animate={{ y: 0, opacity: 1 }}
                // exit={{ y: 20, opacity: 0 }}
                // YAHAN CHANGES KIYE HAIN 👇
                className="absolute bottom-[10rem] left-0 right-0 mx-auto z-50 flex items-center bg-background/90 dark:bg-background/85 border border-border rounded-full px-5 py-3 w-[min(92vw,420px)] transition-all"
              >
                {/* Left: Stop/Record Indicator */}
                {isStreaming ? (
                  <div className="w-3.5 h-3.5 rounded-sm bg-green-500 animate-pulse flex-shrink-0 mr-3" />
                ) : (
                  <button 
                    onClick={stopInterview}
                    className="group relative flex items-center justify-center flex-shrink-0 mr-3"
                    title="Stop Recording"
                  >
                    <Square className="w-4 h-4 text-rose-500 fill-rose-500 group-hover:scale-110 transition-transform" />
                  </button>
                )}

                {/* Middle: Transcript Text */}
                <div className="flex-1 overflow-hidden">
                  <p className={cn(
                    "whitespace-nowrap truncate text-base text-center font-medium transition-colors",
                    liveTranscript ? "text-foreground" : "text-muted-foreground"
                  )}>
                    {liveTranscript
                      ? liveTranscript
                      : (isStreaming ? "~ AI is Speaking..." : "~ AI is Listening...")}
                  </p>
                </div>

                {/* Right: Explicit close button */}
                <button 
                  onClick={stopInterview}
                  className="ml-3 p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
                  title="End Session (Ctrl+K)"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

        <InterviewHistoryPanel
          isOpen={isPanelOpen}
          onClose={() => setIsPanelOpen(false)}
          messages={messages}
          projectData={projectData}
        />

    </div>
  );
}
