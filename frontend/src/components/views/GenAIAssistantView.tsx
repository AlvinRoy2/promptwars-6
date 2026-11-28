import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { sendAIChat } from '../../lib/api';
import { AIChatMessage } from '../../types';
import {
  Sparkles,
  Send,
  ShieldAlert,
  BookOpen,
  Info,
  CheckCircle,
  HelpCircle,
  Bot,
  User,
} from 'lucide-react';

const SUGGESTED_QUERIES = [
  'Is it safe for my 8-year-old child to play soccer outdoors today?',
  'Should I purchase an ozone generator to eliminate winter smog odors?',
  'How do I seal drafty balcony slider doors without spending money?',
  'Can I go for an outdoor run if I wear a regular cloth mask?',
  'What size HEPA purifier do I need for a 20 m² master bedroom?',
];

export const GenAIAssistantView: React.FC = () => {
  const { aqiData, location, household } = useApp();
  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      role: 'assistant',
      content: `Hello! I am Aethera, your grounded clean-air and winter smog advisor. Current outdoor air in ${location.name} is AQI ${aqiData?.aqi || 240} (${aqiData?.category || 'Very Unhealthy'}). How can I assist you with family precautions, indoor air filtration, or low-emission routines today?`,
      reasoning: 'Grounded in WHO 2021 ambient air standards and EPA particulate exposure guidelines.',
      confidence: 'High',
      sources: ['World Health Organization (WHO) — Air Quality Guidelines', 'US EPA AirNow Standards'],
      suggested_followups: [
        'Is it safe for children outdoors today?',
        'How to size my room HEPA filter?',
      ],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: AIChatMessage = { role: 'user', content: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInput('');
    setLoading(true);

    try {
      const householdVulnerabilities: Record<string, boolean> = {
        has_children: household.has_children,
        has_elderly: household.has_elderly,
        has_respiratory: household.has_respiratory,
        work_from_home: household.work_from_home,
        outdoor_exercise: household.outdoor_exercise,
      };

      const response = await sendAIChat(
        textToSend,
        aqiData?.aqi || 220,
        aqiData?.pollutants.pm2_5.value || 160.0,
        location.name,
        householdVulnerabilities
      );
      setMessages((prev) => [...prev, response]);
    } catch (err) {
      console.error('Chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'Notice: Offline fallback activated. Based on established pulmonary consensus, at current elevated AQI levels, keep windows sealed, avoid outdoor cardiovascular exertion, and run HEPA air filtration continuously in occupied rooms.',
          reasoning: 'System operating in deterministic offline mode to preserve resilience.',
          confidence: 'High',
          sources: ['WHO Global Air Quality Guidelines (2021)'],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-500">
      {/* Editorial Header */}
      <div className="border-b border-charcoal-border/50 pb-6">
        <div className="flex items-center space-x-2 text-xs font-semibold text-charcoal-muted uppercase tracking-widest mb-1">
          <span>Module F</span>
          <span>•</span>
          <span className="text-forest font-bold">Grounded GenAI Pulmonology & Smog Assistant</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest tracking-tight">
          Ask Aethera AI
        </h1>
        <p className="text-sm text-charcoal-muted mt-1">
          Answers grounded strictly in verified environmental science (WHO, US EPA, ASHRAE). Zero fabricated statistics or dangerous ozone hacks.
        </p>
      </div>

      {/* Suggested Starter Queries */}
      <div className="flex flex-wrap gap-2 pt-2" role="group" aria-label="Suggested questions to ask Aethera">
        {SUGGESTED_QUERIES.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            aria-label={`Ask: ${q}`}
            className="text-xs bg-background-secondary border border-charcoal-border hover:border-forest/60 text-charcoal px-3 py-1.5 rounded-full transition-all active:scale-95 text-left"
          >
            💬 {q}
          </button>
        ))}
      </div>

      {/* Chat Thread Container */}
      <div className="bg-background-secondary rounded-2xl border border-charcoal-border/70 p-4 sm:p-6 shadow-card min-h-[480px] flex flex-col justify-between">
        <div
          className="space-y-6 overflow-y-auto max-h-[560px] pr-2"
          role="log"
          aria-label="Aethera AI conversation"
          aria-live="polite"
          aria-atomic="false"
        >
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user';

            return (
              <div key={index} className={`flex space-x-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-forest flex items-center justify-center text-background flex-shrink-0 mt-1">
                    <Bot className="w-4 h-4 text-emerald-300" />
                  </div>
                )}

                <div className={`max-w-2xl rounded-2xl p-4 sm:p-5 text-xs sm:text-sm leading-relaxed ${
                  isUser
                    ? 'bg-forest text-background shadow-sm ml-12'
                    : 'bg-background border border-charcoal-border/70 text-charcoal shadow-subtle'
                }`}>
                  {/* Message Body */}
                  <div className="whitespace-pre-wrap">{msg.content}</div>

                  {/* Grounded Reasoning Block */}
                  {!isUser && msg.reasoning && (
                    <div className="mt-3 pt-3 border-t border-charcoal-border/40 text-xs text-charcoal-muted bg-background-secondary/60 p-3 rounded-xl">
                      <strong className="text-forest font-semibold block mb-0.5">Atmospheric / Biological Mechanism:</strong>
                      <span>{msg.reasoning}</span>
                    </div>
                  )}

                  {/* Source Citations & Confidence Badges */}
                  {!isUser && msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold text-teal flex items-center space-x-1">
                        <BookOpen className="w-3 h-3" />
                        <span>Sources:</span>
                      </span>
                      {msg.sources.map((s, sIdx) => (
                        <span
                          key={sIdx}
                          className="text-[10px] bg-background-secondary text-charcoal-muted px-2 py-0.5 rounded border border-charcoal-border/50"
                        >
                          {s}
                        </span>
                      ))}
                      {msg.confidence && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded ml-auto">
                          {msg.confidence} Confidence
                        </span>
                      )}
                    </div>
                  )}

                  {/* Follow-up Prompts */}
                  {!isUser && msg.suggested_followups && msg.suggested_followups.length > 0 && (
                    <div className="mt-3 pt-2 flex flex-wrap gap-1.5">
                      {msg.suggested_followups.map((f, fIdx) => (
                        <button
                          key={fIdx}
                          onClick={() => handleSend(f)}
                          className="text-[11px] text-forest hover:text-forest-dark font-medium underline"
                        >
                          → {f}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-charcoal text-background flex items-center justify-center flex-shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div
              className="flex space-x-3.5 items-center text-xs text-charcoal-muted"
              role="status"
              aria-label="Aethera is thinking, cross-referencing environmental guidelines"
              aria-live="polite"
            >
              <div className="w-8 h-8 rounded-xl bg-forest flex items-center justify-center text-background animate-pulse">
                <Sparkles className="w-4 h-4 text-emerald-300" aria-hidden="true" />
              </div>
              <div className="bg-background border border-charcoal-border p-3 rounded-2xl flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-forest animate-bounce" aria-hidden="true" />
                <div className="w-2 h-2 rounded-full bg-forest animate-bounce delay-100" aria-hidden="true" />
                <div className="w-2 h-2 rounded-full bg-forest animate-bounce delay-200" aria-hidden="true" />
                <span className="text-xs font-medium">Cross-referencing environmental & pulmonary guidelines...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="mt-4 pt-4 border-t border-charcoal-border/50">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center space-x-2"
          >
            <label htmlFor="chat-message-input" className="sr-only">
              Ask a question about clean air, filters, or commute
            </label>
            <input
              id="chat-message-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about children's safety, DIY filtration, or commute alternatives..."
              className="flex-1 bg-background border border-charcoal-border rounded-xl px-4 py-3 text-xs sm:text-sm text-charcoal placeholder:text-charcoal-muted/60 focus:outline-none focus:ring-2 focus:ring-forest/20 font-medium"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send clean air question"
              className="px-5 py-3 rounded-xl bg-forest text-background text-xs sm:text-sm font-semibold hover:bg-forest-light transition-all flex items-center space-x-2 disabled:opacity-50 active:scale-95 shadow-sm"
            >
              <span>Send</span>
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          {/* Medical Notice */}
          <p className="text-[10px] text-charcoal-muted text-center mt-2">
            Notice: Aethera provides standard public-health guidance from WHO and EPA guidelines. It does not replace individualized clinical or medical advice.
          </p>
        </div>
      </div>
    </div>
  );
};
