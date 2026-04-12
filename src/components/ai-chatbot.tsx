import { Bot, Send, ShieldCheck, Sparkles, X } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requestChatReply, type ChatHistoryItemPayload } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
}

const initialMessage =
  "Hi there, I'm your EveryRupee Educational Assistant. I'm here to support your financial journey. I do not have access to your private data, so feel free to ask me general questions about savings, taxes, or managing credit safely.";

export function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "assistant-initial",
      role: "assistant",
      content: initialMessage,
    },
  ]);
  const [isReplying, setIsReplying] = useState(false);

  const canSend = useMemo(
    () => input.trim().length > 0 && !isReplying,
    [input, isReplying],
  );

  async function handleSend() {
    const question = input.trim();
    if (!question || isReplying) {
      return;
    }

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: question,
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsReplying(true);

    try {
      const historyPayload: ChatHistoryItemPayload[] = messages
        .filter((item) => item.id !== "assistant-initial")
        .slice(-8)
        .map((item) => ({
          role: item.role,
          content: item.content,
        }));

      const response = await requestChatReply(question, historyPayload);
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.reply,
      };

      setMessages((current) => [...current, assistantMessage]);
    } catch (error) {
      const assistantMessage: ChatMessage = {
        id: `assistant-error-${Date.now()}`,
        role: "assistant",
        content:
          error instanceof Error
            ? error.message
            : "The assistant is temporarily unavailable.",
      };

      setMessages((current) => [...current, assistantMessage]);
    } finally {
      setIsReplying(false);
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      {open ? (
        <Card className="w-[min(92vw,26rem)] overflow-hidden border-border/70 bg-card/95 shadow-fintech-sm ring-1 ring-border/40 backdrop-blur-xl">
          <CardHeader className="border-b border-border/60 bg-gradient-to-r from-primary/10 via-transparent to-chart-3/10 pb-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <Bot className="h-5 w-5" />
                  </span>
                  Copilot (sandbox)
                </CardTitle>
                <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  Educational only · No account data
                </div>
              </div>
              <Button
                onClick={() => setOpen(false)}
                size="icon"
                type="button"
                variant="ghost"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 p-4">
            <div className="max-h-[20rem] space-y-3 overflow-y-auto pr-1">
              {messages.map((message) => (
                <div
                  className={cn(
                    "rounded-2xl px-4 py-3 text-sm leading-6",
                    message.role === "assistant"
                      ? "border border-border/50 bg-background/70"
                      : "ml-7 border border-primary/25 bg-gradient-to-br from-primary to-primary/90 text-primary-foreground shadow-md shadow-primary/20",
                  )}
                  key={message.id}
                >
                  <p
                    className={cn(
                      "mb-1.5 text-[10px] font-semibold uppercase tracking-[0.22em]",
                      message.role === "assistant"
                        ? "text-primary"
                        : "text-primary-foreground/85",
                    )}
                  >
                    {message.role === "assistant" ? "Assistant" : "You"}
                  </p>
                  <p className="font-mono text-[13px] leading-relaxed">
                    {message.content}
                  </p>
                </div>
              ))}
              {isReplying ? (
                <div className="rounded-2xl border border-border/40 bg-muted/40 px-4 py-3 font-mono text-sm text-muted-foreground">
                  Assistant is typing…
                </div>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <Input
                className="font-mono text-[13px]"
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void handleSend();
                  }
                }}
                placeholder="Ask a general finance question…"
                value={input}
              />
              <Button
                disabled={!canSend}
                onClick={() => void handleSend()}
                size="icon"
                type="button"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Button
          className="h-14 gap-2 rounded-full px-6 shadow-fintech-sm ring-1 ring-primary/25"
          onClick={() => setOpen(true)}
          type="button"
        >
          <Sparkles className="h-4 w-4 opacity-90" />
          <Bot className="h-4 w-4" />
          Copilot
        </Button>
      )}
    </div>
  );
}
