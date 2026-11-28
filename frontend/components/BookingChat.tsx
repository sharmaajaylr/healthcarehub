import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { getAuthBackend } from "@/lib/authClient";
import type { BookingMessage } from "~backend/bookings/messages";
import { Loader2, Send, MessageSquare } from "lucide-react";

interface Props {
  bookingId: string;
  currentUserId: string;
  currentUserRole: string;
}

export default function BookingChat({ bookingId, currentUserId, currentUserRole }: Props) {
  const [messages, setMessages] = useState<BookingMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [inputText, setInputText] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { toast } = useToast();
  const authBe = getAuthBackend();

  const fetchMessages = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const resp = await authBe.bookings.listMessages({ id: bookingId });
      setMessages(resp.messages);
    } catch (err) {
      if (!silent) {
        console.error(err);
        toast({ title: "Error", description: "Failed to load messages.", variant: "destructive" });
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    fetchMessages();
    intervalRef.current = setInterval(() => fetchMessages(true), 10000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchMessages]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text) return;
    setSending(true);
    try {
      const msg = await authBe.bookings.sendMessage({ id: bookingId, message: text });
      setMessages((prev) => [...prev, msg]);
      setInputText("");
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to send message.", variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-gray-700 bg-gray-800/60">
        <MessageSquare className="w-3.5 h-3.5 text-teal-400" />
        <span className="text-xs font-medium text-teal-400">Chat</span>
        <span className="text-xs text-gray-500 ml-auto">Auto-refreshes every 10s</span>
      </div>

      <div
        ref={listRef}
        className="flex-1 overflow-y-auto p-3 space-y-2 max-h-48 min-h-32"
      >
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <Loader2 className="w-4 h-4 text-teal-400 animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <p className="text-xs text-gray-600 text-center py-4">No messages yet. Start the conversation.</p>
        ) : (
          messages.map((m) => {
            const isMine = m.senderId === currentUserId;
            return (
              <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] px-3 py-1.5 rounded-2xl text-xs ${
                  isMine
                    ? "bg-teal-600 text-white rounded-br-sm"
                    : "bg-gray-700 text-gray-200 rounded-bl-sm"
                }`}>
                  {!isMine && (
                    <p className="text-teal-400 font-medium text-[10px] mb-0.5 capitalize">{m.senderRole}</p>
                  )}
                  <p className="leading-relaxed">{m.message}</p>
                  <p className={`text-[10px] mt-0.5 ${isMine ? "text-teal-200" : "text-gray-500"}`}>
                    {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="flex items-center gap-2 px-3 py-2 border-t border-gray-700">
        <Input
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          disabled={sending}
          className="bg-gray-800 border-gray-600 text-white text-xs h-8 flex-1 placeholder:text-gray-600"
        />
        <Button
          size="sm"
          onClick={handleSend}
          disabled={sending || !inputText.trim()}
          className="h-8 w-8 p-0 bg-teal-600 hover:bg-teal-700 text-white"
        >
          {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
        </Button>
      </div>
    </div>
  );
}
