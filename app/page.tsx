
"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  Bot,
  Send,
  Folder,
  FileCode,
  Settings,
  Plus,
  Sparkles,
  PanelLeft,
  Check,
  Copy,
  Trash2
} from "lucide-react";

const Editor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false
});

type Message = {
  role: "user" | "assistant";
  content: string;
};

function extractCodeBlock(text: string): string | null {
  const match = text.match(
    /```(?:[\w+-]+)?[ \t]*\r?\n([\s\S]*?)```/
  );

  return match ? match[1].trim() : null;
}

export default function Home() {
  const [code, setCode] = useState(
`// Welcome to AI Coder Pro

function hello() {
  console.log("Hello World!");
}

hello();`
  );

  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function sendMessage() {
    if (!prompt.trim() || loading) return;

    const question = prompt.trim();

    const updatedMessages: Message[] = [
      ...messages,
      { role: "user", content: question }
    ];

    setMessages(updatedMessages);
    setPrompt("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [
            {
              role: "system",
              content:
                "You are an expert software engineer and coding assistant. " +
                "When asked to create or modify code, return the complete code " +
                "inside one fenced code block. Avoid incomplete snippets. " +
                "Explain the solution clearly. Never invent errors. " +
                "The current editor code is:\n\n" + code
            },
            ...updatedMessages
          ]
        })
      });

      const raw = await response.text();

      if (!raw.trim()) {
        throw new Error("The server returned an empty response.");
      }

      const data = JSON.parse(raw);

      if (!response.ok) {
        throw new Error(data.error || "API request failed");
      }

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: data.content || "The model returned an empty answer."
        }
      ]);

    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? "Error: " + error.message
              : "Connection error"
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function applyCode(text: string) {
    const generatedCode = extractCodeBlock(text);

    if (generatedCode !== null) {
      setCode(generatedCode);
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      alert("Could not copy code.");
    }
  }

  function clearChat() {
    if (loading) return;
    setMessages([]);
  }

  return (
    <main className="h-screen bg-[#090b10] text-white flex flex-col overflow-hidden">

      {/* Header */}
      <header className="h-14 shrink-0 border-b border-white/10 flex items-center justify-between px-5">
        <div className="flex items-center gap-3">
          <div className="bg-violet-600 p-2 rounded-lg">
            <Bot size={20} />
          </div>

          <span className="font-bold text-lg">AI Coder Pro</span>

          <span className="text-xs text-green-400 bg-green-400/10 px-3 py-1 rounded-full">
            Qwen 32B
          </span>
        </div>

        <div className="flex items-center gap-4 text-gray-400">
          <Settings size={19} />
          <PanelLeft size={19} />
        </div>
      </header>

      {/* Workspace */}
      <div className="flex flex-1 min-h-0">

        {/* Explorer */}
        <aside className="w-56 shrink-0 border-r border-white/10 p-4 hidden md:block">
          <div className="flex justify-between items-center mb-6">
            <span className="text-xs text-gray-400 font-bold">
              EXPLORER
            </span>
            <Plus size={17} />
          </div>

          <div className="flex items-center gap-2 text-sm mb-4">
            <Folder size={17} className="text-yellow-400" />
            project
          </div>

          <div className="flex items-center gap-2 text-sm text-violet-300 pr-4">
            <FileCode size={16} />
            main.js
          </div>

          <div className="mt-10 text-xs text-gray-500">
            LOCAL AI WORKSPACE
          </div>
        </aside>

        {/* Editor */}
        <section className="flex-1 min-w-0 flex flex-col">

          <div className="h-11 shrink-0 bg-[#10131c] border-b border-white/10 flex items-center justify-between px-4">
            <div className="flex items-center gap-2 text-sm">
              <FileCode size={16} className="text-blue-400" />
              main.js
            </div>

            <button
              onClick={copyCode}
              className="flex items-center gap-2 text-xs text-gray-400 hover:text-white"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? "Copied" : "Copy code"}
            </button>
          </div>

          <div className="flex-1 min-h-0" dir="ltr">
            <Editor
              height="100%"
              language="javascript"
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value || "")}
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                automaticLayout: true,
                padding: { top: 18 },
                scrollBeyondLastLine: false
              }}
            />
          </div>

          <div className="h-8 shrink-0 border-t border-white/10 px-4 flex items-center justify-between text-xs text-gray-500">
            <span>JavaScript</span>
            <span>UTF-8</span>
          </div>
        </section>

        {/* AI Chat */}
        <aside className="w-[360px] max-w-[40%] min-w-[280px] border-l border-white/10 flex flex-col">

          <div className="h-11 shrink-0 border-b border-white/10 flex items-center px-4 gap-2">
            <Sparkles size={18} className="text-violet-400" />

            <span className="font-semibold text-sm">
              AI Assistant
            </span>

            <span className="mr-auto text-xs text-green-400">
              Online
            </span>

            <button
              onClick={clearChat}
              disabled={loading}
              title="Clear chat"
              className="text-gray-500 hover:text-red-400 disabled:opacity-30"
            >
              <Trash2 size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4">

            {messages.length === 0 && (
              <div className="bg-[#171b27] rounded-xl p-4 text-sm leading-7 text-gray-300">
                مرحباً! أنا Qwen Coder، مساعدك البرمجي.

                <br />

                أخبرني ماذا تريد أن نبني اليوم؟
              </div>
            )}

            {messages.map((message, index) => {
              const hasCode =
                message.role === "assistant" &&
                extractCodeBlock(message.content) !== null;

              return (
                <div
                  key={index}
                  className={`mt-3 rounded-xl p-4 text-sm leading-7 break-words ${
                    message.role === "user"
                      ? "bg-violet-600/20 border border-violet-500/20"
                      : "bg-[#171b27]"
                  }`}
                >
                  <div className="text-xs text-gray-400 mb-2">
                    {message.role === "user" ? "You" : "Qwen Coder"}
                  </div>

                  <pre className="whitespace-pre-wrap font-sans">
                    {message.content}
                  </pre>

                  {hasCode && (
                    <button
                      onClick={() => applyCode(message.content)}
                      className="mt-4 w-full bg-green-600 hover:bg-green-500 rounded-lg p-3 flex justify-center items-center gap-2 text-sm font-bold transition"
                    >
                      <FileCode size={16} />
                      Apply Code to Editor
                    </button>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="mt-4 bg-[#171b27] rounded-xl p-4 text-violet-400 text-sm animate-pulse">
                <Sparkles size={16} className="inline ml-2" />
                Qwen is thinking...
              </div>
            )}

          </div>

          {/* Prompt */}
          <div className="p-3 border-t border-white/10">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask AI to build something..."
              rows={4}
              className="w-full bg-[#171b27] rounded-xl p-3 text-sm resize-none outline-none focus:ring-1 focus:ring-violet-500"
            />

            <button
              onClick={sendMessage}
              disabled={loading || !prompt.trim()}
              className="w-full mt-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 rounded-xl p-3 flex justify-center items-center gap-2 text-sm font-bold transition"
            >
              <Send size={16} />
              Send to Qwen
            </button>
          </div>

        </aside>
      </div>
    </main>
  );
}
