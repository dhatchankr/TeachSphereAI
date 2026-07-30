import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, RotateCcw } from 'lucide-react';

const SUGGESTED = [
  'How many at-risk students today?',
  'Generate a quiz on Data Structures',
  'Show attendance trend for this week',
  'Create a study plan for final exams',
];

const INITIAL_MSGS = [
  {
    id: 1,
    role: 'ai',
    text: "Hi! I'm TeachSphere AI. I can help you navigate the platform, generate content, or answer questions about your students. What would you like to do?",
  },
];

export default function AIChatPanel({ onClose }) {
  const [messages, setMessages] = useState(INITIAL_MSGS);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const sendMessage = async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg) return;
    setInput('');

    setMessages(prev => [...prev, { id: Date.now(), role: 'user', text: userMsg }]);
    setTyping(true);

    // Simulated response
    await new Promise(r => setTimeout(r, 1200));
    const replies = [
      "I'm analyzing your request. Based on the current data in your CSKG, I can see several insights worth sharing.",
      "Great question! Let me pull data from the Attendance Advisor agent and summarize it for you.",
      "I've noted that request. You can navigate to the relevant agent using the sidebar on the left, or I can help you directly here.",
      "Based on current performance metrics, there are 18 students at risk. The Mentorship Agent has already generated intervention plans for 12 of them.",
      "I can help you generate that! Head to the Classroom Assistant → AI Content Generation tab to get started.",
    ];
    const reply = replies[Math.floor(Math.random() * replies.length)];
    setTyping(false);
    setMessages(prev => [...prev, { id: Date.now() + 1, role: 'ai', text: reply }]);
  };

  return (
    <div className="chat-panel" style={{ bottom: 24, right: 24 }}>
      <div className="chat-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={16} />
          <span className="chat-header-title">TeachSphere AI</span>
          <span style={{ fontSize: 10, background: 'rgba(255,255,255,0.2)', padding: '1px 6px', borderRadius: 10, fontWeight: 600 }}>
            Online
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', borderRadius: 6, width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            onClick={() => setMessages(INITIAL_MSGS)}
          >
            <RotateCcw size={12} />
          </button>
          <button
            type="button"
            style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', borderRadius: 6, width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            onClick={onClose}
          >
            <X size={12} />
          </button>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map(msg => (
          <div key={msg.id} className={`chat-msg ${msg.role}`}>
            {msg.role === 'ai' && (
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'var(--brand-gradient)',
                color: 'white', fontSize: 12,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0
              }}>
                <Sparkles size={13} />
              </div>
            )}
            <div className="chat-bubble">{msg.text}</div>
          </div>
        ))}

        {typing && (
          <div className="chat-msg ai">
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--brand-gradient)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Sparkles size={13} />
            </div>
            <div className="chat-bubble">
              <div className="typing-dots">
                <div className="typing-dot" />
                <div className="typing-dot" />
                <div className="typing-dot" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length === 1 && (
        <div style={{ padding: '0 12px 8px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {SUGGESTED.map(s => (
            <button
              key={s}
              type="button"
              style={{
                fontSize: 11, padding: '4px 10px',
                borderRadius: 20, border: '1px solid var(--border-default)',
                background: 'var(--bg-app)', color: 'var(--text-secondary)',
                cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s'
              }}
              onClick={() => sendMessage(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="chat-input-row">
        <input
          className="chat-input"
          type="text"
          placeholder="Ask anything..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
        />
        <button
          type="button"
          className="btn btn-primary btn-icon-only btn-sm"
          onClick={() => sendMessage()}
          disabled={!input.trim() || typing}
        >
          <Send size={13} />
        </button>
      </div>
    </div>
  );
}
