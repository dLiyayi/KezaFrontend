"use client";
import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Minimize2, User, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useUiStore } from "@/lib/stores/uiStore";
import { useAuthStore } from "@/lib/stores/authStore";
import { aiApi } from "@/lib/api/ai";
import { AiChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";

export function ChatbotWidget() {
  const { chatbotOpen, toggleChatbot } = useUiStore();
  const { user } = useAuthStore();
  const pathname = usePathname();
  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hello! I'm Keza AI, your investment assistant. How can I help you today?",
      createdAt: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: AiChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      let activeSession = sessionId;
      if (!activeSession) {
        const session = await aiApi.createSession();
        activeSession = session.id;
        setSessionId(activeSession);
      }
      const response = await aiApi.sendMessage(activeSession, userMessage.content, pathname);
      const assistantMessage: AiChatMessage = {
        id: response?.id || (Date.now() + 1).toString(),
        role: "assistant",
        content: response?.content || "I'm sorry, I couldn't process that request. Please try again.",
        createdAt: response?.createdAt || new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "I'm having trouble connecting right now. Please try again later or contact support.",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!chatbotOpen) {
    return (
      <button
        onClick={toggleChatbot}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-keza-green-800 text-white shadow-lg hover:bg-keza-green-700 transition-colors"
        aria-label="Open chat"
      >
        <MessageCircle className="h-6 w-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-[380px] max-h-[520px] flex flex-col rounded-2xl border bg-white shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-keza-green-800 text-white rounded-t-2xl">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          <div>
            <p className="font-semibold text-sm">Keza AI Assistant</p>
            <p className="text-xs text-green-200">Online</p>
          </div>
        </div>
        <div className="flex gap-1">
          <button onClick={toggleChatbot} className="p-1 hover:bg-white/20 rounded">
            <Minimize2 className="h-4 w-4" />
          </button>
          <button onClick={toggleChatbot} className="p-1 hover:bg-white/20 rounded">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4 max-h-[360px]" ref={scrollRef}>
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={cn("flex gap-2", msg.role === "user" ? "justify-end" : "justify-start")}>
              {msg.role === "assistant" && (
                <Avatar className="h-7 w-7 shrink-0">
                  <AvatarFallback className="bg-keza-green-100 text-keza-green-800 text-xs">AI</AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  "max-w-[75%] rounded-2xl px-3 py-2 text-sm",
                  msg.role === "user"
                    ? "bg-keza-green-800 text-white rounded-br-md"
                    : "bg-gray-100 text-gray-900 rounded-bl-md"
                )}
              >
                {msg.content}
              </div>
              {msg.role === "user" && (
                <Avatar className="h-7 w-7 shrink-0">
                  <AvatarFallback className="bg-keza-navy-100 text-keza-navy-800 text-xs">
                    {user ? user.firstName.charAt(0) : <User className="h-3 w-3" />}
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-2 items-start">
              <Avatar className="h-7 w-7 shrink-0">
                <AvatarFallback className="bg-keza-green-100 text-keza-green-800 text-xs">AI</AvatarFallback>
              </Avatar>
              <div className="bg-gray-100 rounded-2xl rounded-bl-md px-3 py-2">
                <div className="flex gap-1">
                  <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="border-t p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything..."
            className="flex-1 rounded-full text-sm"
            disabled={isLoading}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || isLoading}
            className="rounded-full bg-keza-green-800 hover:bg-keza-green-700 shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
        <p className="text-[10px] text-muted-foreground text-center mt-2">
          Powered by Keza AI &bull; <button className="underline" type="button">Talk to a person</button>
        </p>
      </div>
    </div>
  );
}
