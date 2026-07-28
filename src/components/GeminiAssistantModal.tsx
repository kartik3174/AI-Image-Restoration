import React, { useState } from "react";
import { Sparkles, X, Send, Bot, User, Loader2, AlertCircle } from "lucide-react";

interface GeminiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GeminiAssistantModal: React.FC<GeminiAssistantModalProps> = ({ isOpen, onClose }) => {
  const [prompt, setPrompt] = useState<string>("");
  const [messages, setMessages] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    {
      sender: "ai",
      text: "Hello! I am your Applied Materials AI Engineering Copilot. Ask me anything about semiconductor SEM image restoration, DnCNN & SRCNN hyperparameter tuning, PSNR/SSIM evaluation, or pitch presentation strategies!"
    }
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    const userQuery = prompt.trim();
    setPrompt("");
    setMessages((prev) => [...prev, { sender: "user", text: userQuery }]);
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: userQuery })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to reach Gemini AI backend.");
      }

      setMessages((prev) => [...prev, { sender: "ai", text: data.analysis }]);
    } catch (err: any) {
      setErrorMessage(err.message || "An error occurred.");
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "I could not connect to Gemini API. Please make sure GEMINI_API_KEY is configured in your secrets."
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="gemini-modal-overlay" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div id="gemini-modal-container" className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col h-[550px]">
        
        {/* Modal Header */}
        <div id="gemini-modal-header" className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-indigo-950 border border-indigo-500/40 rounded-lg text-indigo-400">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Applied Materials AI Engineering Copilot</h3>
              <p className="text-[11px] text-slate-400">Powered by Gemini 2.5 • SEM Defect & AI Restoration Expert</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat History */}
        <div id="gemini-modal-history" className="flex-1 p-4 overflow-y-auto space-y-3 font-sans text-xs scrollbar-thin">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start space-x-2.5 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.sender === "ai" && (
                <div className="p-1.5 bg-indigo-950 border border-indigo-800 rounded-lg text-indigo-400 shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}
              <div
                className={`p-3 rounded-xl max-w-lg leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-emerald-600 text-white rounded-tr-none font-medium"
                    : "bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none whitespace-pre-line"
                }`}
              >
                {msg.text}
              </div>
              {msg.sender === "user" && (
                <div className="p-1.5 bg-emerald-950 border border-emerald-800 rounded-lg text-emerald-400 shrink-0">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center space-x-2 text-indigo-400 text-xs">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Gemini is analyzing semiconductor REST AI architecture...</span>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="p-3 bg-slate-950 border-t border-slate-800 flex items-center space-x-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask Copilot about DnCNN, speckle noise, PSNR loss, or hackathon tips..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded-lg transition-all cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
};
