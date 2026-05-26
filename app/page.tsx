"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { systemPrompt, starterMessages, suggestedPrompts } from "@/lib/data";
import ChatBubble from "@/lib/components/ChatBubble";
import TypingIndicator from "@/lib/components/TypingIndicator";
import SuggestedPrompts from "@/lib/components/SuggestedPrompts";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

let messageId = 0;
const genId = () => `msg-${++messageId}`;

export default function Home() {
  const [messages, setMessages] = useState<Message[]>(starterMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [puterReady, setPuterReady] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load Puter.js
  useEffect(() => {
    if (typeof window !== "undefined" && !(window as any).puter) {
      const script = document.createElement("script");
      script.src = "https://js.puter.com/v2/";
      script.async = true;
      script.onload = () => setPuterReady(true);
      script.onerror = () => setPuterReady(false);
      document.body.appendChild(script);
    } else {
      setPuterReady(true);
    }
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || loading) return;
      const userMsg: Message = {
        id: genId(),
        role: "user",
        content: text.trim(),
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setLoading(true);

      try {
        const history = messages
          .concat(userMsg)
          .map((m) => ({ role: m.role, content: m.content }));
        const reply = await (window as any).puter.ai.chat(
          [
            { role: "system", content: systemPrompt },
            ...history,
          ],
          { model: "gpt-3.5-turbo" }
        );
        const content = reply?.message?.content || reply?.text || "";
        if (!content) throw new Error("Empty reply");
        const assistantMsg: Message = {
          id: genId(),
          role: "assistant",
          content,
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        console.error("AI error:", err);
        const errorMsg: Message = {
          id: genId(),
          role: "assistant",
          content:
            "Sorry, something went wrong. Try again.",
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setLoading(false);
      }
    },
    [messages, loading, systemPrompt]
  );

  const handleSend = () => {
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggested = (prompt: string) => {
    sendMessage(prompt);
  };

  const clearChat = () => {
    setMessages(starterMessages);
    setInput("");
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <header className="flex items-center gap-3 px-5 py-4 bg-white/80 backdrop-blur-md border-b border-indigo-100 shadow-sm">
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-white text-lg font-bold shadow">
          📚
        </div>
        <div className="flex-1">
          <h1 className="text-lg font-semibold text-gray-800">StudyBuddy Match</h1>
          <p className="text-xs text-gray-500">
            Your accountability partner finder for college success
          </p>
        </div>
        <button
          onClick={clearChat}
          className="px-3 py-1.5 text-xs font-medium text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
        >
          Clear chat
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} />
        ))}
        {loading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompts */}
      {!loading && messages.length <= starterMessages.length + 1 && (
        <div className="px-4 pb-2">
          <SuggestedPrompts prompts={suggestedPrompts} onSelect={handleSuggested} />
        </div>
      )}

      {/* Input Bar */}
      <div className="border-t border-indigo-100 bg-white/90 backdrop-blur-md px-4 py-3">
        <div className="flex items-center gap-2 max-w-3xl mx-auto">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your study habits, goals, or questions..."
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-full border border-indigo-200 bg-white text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium shadow hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
// hmm
// idk
// hmm
// trying
