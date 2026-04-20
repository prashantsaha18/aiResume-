import React, { useState, useEffect, useRef } from 'react';
import { Btn, Card, Spinner } from '../components/UI';
import { getConversations, createConversation, sendMessage, deleteConversation, getConversation } from '../api';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const SUGGESTIONS = [
  'How do I improve my ATS score?',
  'What tech skills are most in demand in 2025?',
  'How to explain a 6-month career gap?',
  'Tips for negotiating a higher salary offer',
  'How to transition from backend to ML engineering?',
  'Should I include a photo on my resume?',
];

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={clsx('flex', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold mr-2 flex-shrink-0 mt-1">AI</div>
      )}
      <div className={clsx(
        'max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed',
        isUser
          ? 'bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/20 rounded-br-sm'
          : 'bg-[var(--bg3)] border border-[var(--border)] rounded-bl-sm'
      )}>
        {!isUser && <div className="text-[10px] text-[var(--text3)] font-semibold mb-1">ResumeAI Coach</div>}
        <div className="whitespace-pre-wrap">{msg.content}</div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const fetchConversations = async () => {
    setLoadingConvs(true);
    try {
      const res = await getConversations();
      setConversations(res.data);
      // Auto-load most recent
      if (res.data.length > 0 && !activeConvId) {
        loadConversation(res.data[0].id);
      }
    } catch (e) { console.error(e); }
    setLoadingConvs(false);
  };

  const loadConversation = async (id) => {
    setActiveConvId(id);
    try {
      const res = await getConversation(id);
      setMessages(res.data.messages || []);
    } catch (e) { toast.error('Failed to load conversation'); }
  };

  const newConversation = async () => {
    try {
      const res = await createConversation('New Conversation');
      const conv = res.data;
      setConversations((prev) => [conv, ...prev]);
      setActiveConvId(conv.id);
      setMessages([]);
      inputRef.current?.focus();
    } catch (e) { toast.error('Failed to create conversation'); }
  };

  const deleteConv = async (id, e) => {
    e.stopPropagation();
    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConvId === id) { setActiveConvId(null); setMessages([]); }
    } catch { toast.error('Delete failed'); }
  };

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');

    let convId = activeConvId;
    if (!convId) {
      try {
        const res = await createConversation(text.slice(0, 50));
        convId = res.data.id;
        setActiveConvId(convId);
        setConversations((prev) => [res.data, ...prev]);
      } catch { toast.error('Failed to start conversation'); return; }
    }

    // Optimistic user message
    setMessages((prev) => [...prev, { role: 'user', content: text, id: Date.now() }]);
    setLoading(true);

    try {
      const res = await sendMessage(convId, text);
      const aiMsg = res.data.ai_message;
      setMessages((prev) => [...prev, { role: 'assistant', content: aiMsg.content, id: aiMsg.id }]);
      // Update conv title
      setConversations((prev) => prev.map((c) => c.id === convId ? { ...c, title: text.slice(0, 50) } : c));
    } catch (e) {
      toast.error(e.message);
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', id: Date.now() }]);
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const useSuggestion = (s) => { setInput(s); inputRef.current?.focus(); };

  return (
    <div className="flex h-screen animate-fade-in" style={{ height: 'calc(100vh)' }}>
      {/* Sidebar */}
      <div className="w-64 flex-shrink-0 border-r border-[var(--border)] bg-[var(--bg2)] flex flex-col">
        <div className="p-4 border-b border-[var(--border)]">
          <Btn onClick={newConversation} className="w-full justify-center" size="sm">+ New Chat</Btn>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loadingConvs
            ? <div className="flex justify-center py-8"><Spinner /></div>
            : conversations.length === 0
              ? <p className="text-xs text-[var(--text3)] text-center py-8">No conversations yet</p>
              : conversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => loadConversation(conv.id)}
                  className={clsx(
                    'group flex items-center justify-between px-3 py-3 cursor-pointer border-b border-[var(--border)] transition-colors text-xs',
                    activeConvId === conv.id ? 'bg-blue-500/8 text-[var(--text)]' : 'hover:bg-[var(--bg3)] text-[var(--text2)]'
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{conv.title}</div>
                    {conv.last_message && <div className="text-[var(--text3)] truncate mt-0.5">{conv.last_message}</div>}
                  </div>
                  <button
                    onClick={(e) => deleteConv(conv.id, e)}
                    className="opacity-0 group-hover:opacity-100 ml-2 text-[var(--text3)] hover:text-[var(--red)] flex-shrink-0"
                  >✕</button>
                </div>
              ))
          }
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border)] flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold">AI</div>
          <div>
            <div className="font-syne font-semibold text-sm">Career Assistant</div>
            <div className="text-xs text-[var(--green)]">● Online · Powered by Gemini</div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-6">
              <div className="text-5xl">💬</div>
              <div className="text-center">
                <h3 className="font-syne font-bold text-lg mb-2">Your AI Career Coach</h3>
                <p className="text-sm text-[var(--text2)] max-w-sm">Ask me anything about resumes, job searching, interviews, salary negotiation, or career growth.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full max-w-lg">
                {SUGGESTIONS.map((s, i) => (
                  <button key={i} onClick={() => useSuggestion(s)}
                    className="text-left px-4 py-3 bg-[var(--bg3)] border border-[var(--border)] rounded-xl text-xs hover:border-[var(--border2)] hover:bg-[var(--bg4)] transition-all">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => <Message key={msg.id || i} msg={msg} />)}

          {loading && (
            <div className="flex justify-start">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold mr-2 mt-1">AI</div>
              <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-2xl rounded-bl-sm px-4 py-3">
                <div className="flex gap-1 items-center">
                  <div className="w-1.5 h-1.5 bg-[var(--blue)] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-[var(--blue)] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-[var(--blue)] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-6 pb-5 pt-3 border-t border-[var(--border)]">
          <div className="flex gap-3 items-end bg-[var(--bg3)] border border-[var(--border)] rounded-2xl px-4 py-3 focus-within:border-[var(--blue)] transition-colors">
            <textarea
              ref={inputRef}
              rows={1}
              className="flex-1 bg-transparent text-sm text-[var(--text)] outline-none resize-none placeholder:text-[var(--text3)] leading-relaxed"
              placeholder="Ask your career coach anything..."
              value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKey}
              style={{ maxHeight: 120 }}
            />
            <button
              onClick={send} disabled={!input.trim() || loading}
              className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm disabled:opacity-40 hover:opacity-90 transition-opacity flex-shrink-0"
            >
              ↑
            </button>
          </div>
          <p className="text-[10px] text-[var(--text3)] mt-2 text-center">Press Enter to send · Shift+Enter for new line</p>
        </div>
      </div>
    </div>
  );
}
