/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, User, RefreshCw, X, MessageSquare, AlertTriangle, Lightbulb } from 'lucide-react';
import Markdown from 'react-markdown';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
}

interface AIChatbotProps {
  onClose: () => void;
}

export default function AIChatbot({ onClose }: AIChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      content: 'Welcome! I am the **Celesté Smart AI Scholarly Advisor**. How can I help with your research today?\n\nI can:\n- **Match your skill set** to active projects on our explore platform\n- **Draft abstract proposals** for topological or biomedical studies\n- **Review publication criteria** and journal compliance policies\n- **Explain transaction structures** and developer ledger metrics',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isSending]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputValue;
    if (!text.trim() || isSending) return;

    if (!textToSend) {
      setInputValue('');
    }

    setErrorMessage(null);
    const userMessageId = `msg_usr_${Date.now()}`;
    const newMessages: Message[] = [
      ...messages,
      { id: userMessageId, role: 'user', content: text },
    ];
    setMessages(newMessages);
    setIsSending(true);

    try {
      // call server api
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: text,
          history: messages.slice(1).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.details || 'Server returned an error');
      }

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        { id: `msg_model_${Date.now()}`, role: 'model', content: data.text },
      ]);
    } catch (error: any) {
      console.error('Chat error:', error);
      setErrorMessage(error.message || 'Unable to reach the AI server. Verify your backend or environment variables.');
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          role: 'model',
          content: '⚠️ **Service Temporarily Unreachable**\n\nI encountered an issue contacting the Gemini backend. This typically occurs if the `GEMINI_API_KEY` is not set or has expired in your project secrets.\n\n*Would you like to try again or ask general questions about our platform guidelines?*',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const suggestionPills = [
    { label: 'Match my skills to open slots', query: 'I have experience in PyTorch and Qiskit. Which active research projects match my skills, and what are their duration and payout terms?' },
    { label: 'Draft a quantum project abstract', query: 'Draft a beautiful, academic abstract proposal for symmetric neural quantum error correction decoders suitable for submission.' },
    { label: 'Explain the 30% platform fee', query: 'Explain how payments work, how the 30% platform fee is used, and what guarantees collaborators have.' },
    { label: 'Review the authorship standard', query: 'What is Celesté’s authorship policy? Does paying for a collaboration slot guarantee publication or my name on a paper?' },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col h-[600px] overflow-hidden animate-in slide-in-from-bottom-6 duration-200">
      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-slate-900 to-blue-950 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-500 rounded-lg">
            <Sparkles className="w-4 h-4 text-white animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs font-bold font-display tracking-tight">Celesté AI Advisor</h3>
            <p className="text-[10px] text-slate-300 font-mono">LLM-POWERED SCHOLARLY ASSISTANT</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages List */}
      <div ref={listRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-slate-50/50">
        {messages.map((m) => {
          const isModel = m.role === 'model';
          return (
            <div key={m.id} className={`flex ${isModel ? 'justify-start' : 'justify-end'}`}>
              <div className={`flex gap-2 max-w-[85%] ${isModel ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 border ${
                  isModel ? 'bg-blue-50 border-blue-100 text-blue-600' : 'bg-slate-800 border-slate-700 text-white'
                }`}>
                  {isModel ? <Sparkles className="w-3 h-3" /> : <User className="w-3 h-3" />}
                </div>
                <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                  isModel 
                    ? 'bg-white text-slate-800 border border-slate-200/80 shadow-sm rounded-tl-sm' 
                    : 'bg-blue-600 text-white rounded-tr-sm shadow-sm'
                }`}>
                  <div className="markdown-body prose prose-slate max-w-none text-xs">
                    <Markdown>{m.content}</Markdown>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex justify-start">
            <div className="flex gap-2 items-center text-[11px] text-slate-400 font-mono pl-8">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-500" />
              <span>Synthesizing response from Gemini...</span>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex gap-2 items-start mt-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider font-mono">System API Alert</span>
              <p className="text-[10px] text-rose-700 mt-0.5">{errorMessage}</p>
            </div>
          </div>
        )}
      </div>

      {/* Suggestions and Input panel */}
      <div className="p-3 border-t border-slate-100 bg-white flex flex-col gap-3">
        {/* Quick Suggestion Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {suggestionPills.map((pill, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(pill.query)}
              disabled={isSending}
              className="flex-shrink-0 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 disabled:opacity-50 text-[10px] text-slate-600 font-medium rounded-full border border-slate-200 transition-colors cursor-pointer flex items-center gap-1"
            >
              <Lightbulb className="w-3 h-3 text-amber-500" />
              <span>{pill.label}</span>
            </button>
          ))}
        </div>

        {/* Input box */}
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder="Ask about active slots, write a proposal..."
            className="flex-1 px-3 py-2 bg-slate-50 hover:bg-slate-100 focus:bg-white text-xs text-slate-800 placeholder-slate-400 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all duration-150"
            disabled={isSending}
          />
          <button
            onClick={() => handleSend()}
            disabled={isSending || !inputValue.trim()}
            className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 text-white rounded-xl transition-all shadow-sm cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
