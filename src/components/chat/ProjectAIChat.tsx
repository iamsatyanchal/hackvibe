import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowUp, Copy, Check } from 'lucide-react';
import rehypeRaw from "rehype-raw";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import Comding from './coding.svg?react';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: number;
  isStreaming?: boolean;
}

interface ProjectData {
  title?: string;
  description?: string;
  problem_solved?: string;
  core_features?: string[];
  techStack?: string[];
  free_apis?: Array<string | { name?: string; purpose?: string; link?: string }>;
  bonus_features?: string[];
  theme_match_percent?: number;
  project_prompt?: string;
  difficulty?: string;
  [key: string]: any; // For additional properties
}

interface ProjectAIChatProps {
  projectData?: ProjectData;
}

// const CodeBlock = ({ inline, className, children, ...props }: any) => {
//   // If it's inline code, don't handle it - let markdown handle it naturally
//    if (inline) {
//         // Inline code => normal <code> chhod do
//         return (
//           <code className={className} {...props}>
//             {children}
//           </code>
//         );
//       }

//   const [copied, setCopied] = useState(false);
//   const [isDark, setIsDark] = useState(false);

const CodeBlock = ({ inline, className, children, ...props }: any) => {

  const [copied, setCopied] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const match = /language-(\w+)/.exec(className ?? "");
  const language = match?.[1] ?? "text";
  const code = String(children ?? "").replace(/\n$/, "");

  useEffect(() => {
    const html = document.documentElement;

    const updateTheme = () => {
      setIsDark(html.classList.contains("dark"));
    };

    updateTheme();

    const observer = new MutationObserver(updateTheme);

    observer.observe(html, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  if (inline) {
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  }

  // const match = /language-(\w+)/.exec(className || "");
  // const language = match ? match[1] : "text";
  // const code = String(children).replace(/\n$/, "");

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  // If it's just plain text or no specific language, use simple code block
  if (!language || language === "text" || language === "") {
    return (
     <code className="text-sm font-mono whitespace-pre">{code}</code>
    );
  }

  // Detect theme from <html class="dark"> or <html class="light">
  // useEffect(() => {
  //   const html = document.documentElement;

  //   const checkTheme = () => {
  //     setIsDark(html.classList.contains("dark"));
  //   };

  //   checkTheme(); // initial check

  //   // In case you toggle theme dynamically
  //   const observer = new MutationObserver(checkTheme);
  //   observer.observe(html, { attributes: true, attributeFilter: ["class"] });

  //   return () => observer.disconnect();
  // }, []);

  // Custom themes
  const lightTheme = {
    ...oneLight,
    'pre[class*="language-"]': {
      ...oneLight['pre[class*="language-"]'],
      background: "#fdfdfd",
      color: "#24292f",
    },
    'code[class*="language-"]': {
      ...oneLight['code[class*="language-"]'],
      background: "#fdfdfd",
      color: "#24292f",
    },
  };

  const darkTheme = {
    ...oneDark,
    'pre[class*="language-"]': {
      ...oneDark['pre[class*="language-"]'],
      background: "#0a0a0a",
      color: "#f0f6fc",
    },
    'code[class*="language-"]': {
      ...oneDark['code[class*="language-"]'],
      background: "#0a0a0a",
      color: "#f0f6fc",
    },
  };
try{
  return (
    <div className="relative group my-4">
      {/* Header bar */}
      <div className="flex items-center justify-between bg-muted/30 px-4 py-2 rounded-t-lg border border-border">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          {language}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={copyToClipboard}
          className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-muted/80"
          title={copied ? "Copied!" : "Copy code"}
        >
          {copied ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Syntax highlighter */}
      <SyntaxHighlighter
        language={language}
        style={isDark ? darkTheme : lightTheme}
        customStyle={{
          margin: 0,
          borderRadius: "0 0 0.5rem 0.5rem",
          border: "1px solid hsl(var(--border))",
          borderTop: "none",
          background: isDark ? "#0a0a0a" : "#fdfdfdff",
          fontSize: "0.875rem",
          lineHeight: "1.5",
          padding: "1rem",
        }}
        {...props}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}catch(err){

    console.error(err);

    return (
        <pre className="rounded-md p-4 overflow-auto border bg-muted">
            <code>{code}</code>
        </pre>
    );
}
};

// Quick Actions Component
const QuickActions = ({ onQuickAction }: { onQuickAction: (action: string) => void }) => {
  const actions = [
    { 
      label: "🚀 Getting started", 
      action: "Give me a complete step-by-step guide to start building this project from scratch"
    },
     { 
      label: "🏗️ Project structure", 
      action: "Create a detailed project structure with all necessary files and folders for this project"
    },
    { 
      label: "⚡ Features breakdown", 
      action: "Explain each feature of this project in detail and how to implement them step by step"
    },
    { 
      label: "🛠️ Tech stack guide", 
      action: "Provide a comprehensive guide on the chosen tech stack and why these technologies are perfect for this project"
    },
    { 
      label: "📝 Code templates", 
      action: "Generate starter code templates and boilerplate for the main components of this project"
    },
    { 
      label: "🔧 Improvements", 
      action: "Suggest specific improvements and optimizations I can make to enhance this project"
    },
    { 
      label: "🎯 Challenges", 
      action: "What are the potential challenges I might face while building this project and how to solve them?"
    }
  ];

  return (
    <div className="flex flex-wrap gap-2 px-3 py-3 bg-background/95 backdrop-blur-sm">
      {actions.map((action, index) => (
        <button
          key={index}
          onClick={() => onQuickAction(action.action)}
          className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-full 
                     bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground
                     border border-border/50 hover:border-border/80
                     transition-all ease-in-out
                     hover:scale-105 hover:shadow-sm
                     cursor-pointer select-none"
        >
          {action.label}
        </button>
      ))}
    </div>
  );
};

// Memoized Message Component for performance
const MessageComponent = React.memo(({ message }: { message: Message }) => (
  <div
    className={`flex gap-3 ${
      message.isUser ? 'justify-end' : 'justify-start'
    }`}
  >
    <div className={`${message.isUser ? 'border-1 max-w-[80%] mb-3' : 'max-w-[100%]'}`}>
      <Card className={`${
        message.isUser 
          ? 'bg-muted/50' 
          : ''
      }`} style={{
        borderWidth: message.isUser ? '1px' : '0px',
        boxShadow: "none",
        borderRadius: message.isUser ? '0.75rem 0.75rem 0 0.75rem' : ''}}>
        <CardContent className={`${
        message.isUser 
          ? 'p-2.5' 
          : 'p-0'
      }`}>
          {message.isUser ? (
            <div className="text-sm whitespace-pre-wrap">
              {message.content}
            </div>
          ) : (
            <div className="text-[0.9rem] markdown-body prose prose-gray dark:prose-invert max-w-none">
              {message.isStreaming ? (

<pre className="whitespace-pre-wrap text-sm font-mono">
    {message.content}
</pre>

) : (

<ReactMarkdown
             
                remarkPlugins={[remarkGfm]} 
                // rehypePlugins={[rehypeRaw]} 
                skipHtml={false}
               components={{
    code(props) {
        return <CodeBlock {...props} />;
    },
}}
              >
                {message.content}
              </ReactMarkdown>

)}

{message.isStreaming &&  <span className="animate-pulse ml-1">|</span>}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  </div>
));

MessageComponent.displayName = 'MessageComponent';

const ProjectAIChat = ({ projectData }: ProjectAIChatProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
                            const streamBuffer = useRef("");
const rafPending = useRef(false);

  // Performance: Only render visible messages (virtual scrolling for very long chats)
  const visibleMessages = useMemo(() => {
    // Limit to last 50 messages to prevent lag with very long conversations
    return messages.slice(-50);
  }, [messages]);

  // Hide quick actions when user starts typing or when there are messages
  useEffect(() => {
    setShowQuickActions(messages.length === 0 && input.trim() === '');
  }, [messages.length, input]);

  // Handle quick action click
  const handleQuickAction = useCallback((actionText: string) => {
    setInput(actionText);
    setShowQuickActions(false);
  }, []);

  // Debounced scroll to bottom to prevent excessive scrolling during streaming
  const scrollToBottom = useCallback(() => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        requestAnimationFrame(() => {
          scrollElement.scrollTop = scrollElement.scrollHeight;
        });
      }
    }
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages.length, scrollToBottom]); // Only trigger on message count change, not content updates

  const callGroqAPI = async (messages: Message[]): Promise<void> => {
    const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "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";
    
    if (!GROQ_API_KEY) {
      throw new Error('Please set your GROQ_API_KEY in environment variables');
    }

    abortControllerRef.current = new AbortController();

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      signal: abortControllerRef.current.signal,
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: `You are a helpful AI assistant that specializes in project development, architecture, and coding questions. You provide clear, concise, and actionable advice.

${projectData ? 
`CURRENT PROJECT CONTEXT:
${JSON.stringify(projectData, null, 2)}

Based on this project data, please:
- Provide specific, relevant advice for this particular project
- Reference the project's tech stack, features, and requirements when applicable
- Help with implementation details related to the chosen technologies
- Suggest improvements or optimizations specific to this project
- Answer questions in the context of this project's goals and constraints

Always keep your responses focused on this project unless the user specifically asks about something else.`
: 
`You are helping with general project development questions. Feel free to ask about any programming, architecture, or development topics.`}`,
          },
          ...messages.map(msg => ({
            role: msg.isUser ? 'user' : 'assistant',
            content: msg.content,
          })),
        ],
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',//'openai/gpt-oss-120b',
        temperature: 0.6,
        max_completion_tokens: 8192,
        top_p: 1,
        stream: true,
        // reasoning_effort: "none",
        stop: null,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    if (!response.body) {
      throw new Error('No response body');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    // Create AI message for streaming
    const aiMessageId = `ai-${Date.now()}`;
    setMessages(prev => [...prev, {
      id: aiMessageId,
      content: '',
      isUser: false,
      timestamp: Date.now(),
      isStreaming: true,
    }]);

    try {
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            
if (streamBuffer.current.length) {

    const remaining = streamBuffer.current;

    streamBuffer.current = "";

    setMessages(prev =>
        prev.map(msg =>
            msg.id === aiMessageId
                ? {
                      ...msg,
                      content: msg.content + remaining,
                  }
                : msg
        )
    );
}
            
            if (data === '[DONE]') {
              // Mark streaming as complete
              setMessages(prev => prev.map(msg => 
                msg.id === aiMessageId 
                  ? { ...msg, isStreaming: false }
                  : msg
              ));
              return;
            }

            try {
              const parsed = JSON.parse(data);
              const delta = parsed.choices?.[0]?.delta?.content;
              
              // if (delta) {
              //   setMessages(prev => prev.map(msg => 
              //     msg.id === aiMessageId 
              //       ? { ...msg, content: msg.content + delta }
              //       : msg
              //   ));
              // }
              if (delta) {

    streamBuffer.current += delta;

    if (!rafPending.current) {

        rafPending.current = true;

        requestAnimationFrame(() => {

            const text = streamBuffer.current;

            streamBuffer.current = "";

            setMessages(prev =>
                prev.map(msg =>
                    msg.id === aiMessageId
                        ? {
                              ...msg,
                              content: msg.content + text,
                          }
                        : msg
                )
            );

            rafPending.current = false;

        });

    }

}
            } catch (e) {
              // Ignore parsing errors for malformed JSON
              console.warn('Failed to parse streaming data:', e);
            }
          }
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('Request was aborted');
        return;
      }
      throw error;
    } finally {
      reader.releaseLock();
    }
  };

  const handleSend = useCallback(async () => {
    if (!input.trim() || isLoading) return;
    
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      content: input.trim(),
      isUser: true,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      await callGroqAPI([...messages, userMessage]);
    } catch (error) {
      console.error('Error calling Groq API:', error);
      
      // Add error message
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        isUser: false,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [input, isLoading, messages]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return (
    <div className="flex flex-col h-full bg-background overflow-hidden relative">
      {/* Messages area */}
      <ScrollArea ref={scrollAreaRef} className="flex-1 bg-background pb-22">
        <div className="space-y-3 p-4">
          {visibleMessages.length === 0 && (
            <div className="p-2 text-center">
                         <Comding className="mx-auto w-[280px]" style={{width: '280px'}} />
                          <h3 className="text-xl font-semibold mb-2" style={{marginTop: '-22px'}}>
                            No messages yet
                          </h3>
                          <p className="text-muted-foreground mb-4">
                            Start a conversation with the AI assistant
                          </p>
                        </div>
          )}
          
          {visibleMessages.map((message) => (
            <MessageComponent key={message.id} message={message} />
          ))}
          
          {isLoading && visibleMessages.length > 0 && !visibleMessages[visibleMessages.length - 1]?.isStreaming && (
            <div className="flex justify-start">
              <div className="max-w-[80%]">
                <Card className="shadow-sm">
                  <CardContent className="p-0">
                    <div className="text-sm p-2.5 text-muted-foreground">
                      AI is thinking<span className="animate-pulse">...</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
      
      {/* Sticky Input area - Modern Design */}
<div 
  className="fixed bottom-0 bg-background"
  style={{ width: "-webkit-fill-available" }}
>
  {/* Quick Actions - Show above input when no messages */}
  {showQuickActions && (
    <QuickActions onQuickAction={handleQuickAction} />
  )}
  
  <div className="relative w-full pl-1 pr-[2rem]">
    <form 
      className="w-full text-sm flex flex-col gap-2 items-center justify-center relative z-10"
      onSubmit={(e) => {
        e.preventDefault();
        handleSend();
      }}
    >
      <div className="flex flex-col gap-0 justify-center w-full relative items-center">
        <div 
          className="query-bar group z-10 border-t border-r border-l bg-card relative w-full overflow-hidden max-w-full pb-2 px-3"
          style={{ borderRadius: "0.75rem 0.75rem 0px 0px" }}
        >
          <div className="relative z-10">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="How can I help with your project?"
              className="w-full px-0 pl-1 pt-4 bg-transparent focus:outline-none text-foreground align-bottom resize-none"
              style={{ minHeight: "44px" }}
              disabled={isLoading}
              rows={1}
            />
          </div>

          <div className="flex gap-1.5 absolute inset-x-0 bottom-0 border-2 border-transparent p-1 max-w-full">
            <div className="ml-auto flex flex-row items-end gap-1">
              <Button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="group flex flex-col justify-center rounded-full focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring h-8 w-8 p-0 mb-1 mr-1"
                variant={input.trim() && !isLoading ? "default" : "secondary"}
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                ) : (
                  <ArrowUp style={{ width: "1.35rem", height: "1.35rem" }} />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </form>
  </div>
</div>

    </div>
  );
};

export default ProjectAIChat;
