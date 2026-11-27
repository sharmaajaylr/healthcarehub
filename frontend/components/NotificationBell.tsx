import { useState, useEffect, useRef, useCallback } from "react";
import { Bell, X, Check, Loader2 } from "lucide-react";
import { getAuthBackend } from "@/lib/authClient";
import type { Notification } from "~backend/notifications/inapp";

interface Props {
  userId: string;
}

export default function NotificationBell({ userId }: Props) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const authBe = getAuthBackend();
      const resp = await authBe.notifications.listMyNotifications();
      setNotifications(resp.notifications);
      setUnreadCount(resp.unreadCount);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  useEffect(() => {
    if (open) fetchNotifications();
  }, [open, fetchNotifications]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleMarkRead = async (id: string) => {
    setMarkingId(id);
    try {
      const authBe = getAuthBackend();
      await authBe.notifications.markNotificationRead({ id });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      console.error(err);
    } finally {
      setMarkingId(null);
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-xl text-gray-400 hover:text-white transition-colors"
        style={{ background: open ? "rgba(43,92,255,0.15)" : "transparent" }}
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-[10px] font-bold text-white bg-red-500 px-1">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-80 rounded-2xl shadow-2xl z-50 overflow-hidden"
          style={{ background: "rgba(15,23,42,0.97)", border: "1px solid rgba(43,92,255,0.2)" }}
        >
          <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid rgba(43,92,255,0.15)" }}>
            <span className="text-white font-semibold text-sm">Notifications</span>
            <div className="flex items-center gap-2">
              {loading && <Loader2 className="w-3.5 h-3.5 text-gray-400 animate-spin" />}
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-gray-300 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="py-10 text-center text-gray-500 text-sm">No notifications yet.</div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`px-4 py-3 border-b flex items-start gap-3 transition-colors ${
                    n.isRead ? "opacity-60" : "bg-blue-500/5"
                  }`}
                  style={{ borderColor: "rgba(43,92,255,0.1)" }}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-medium leading-snug">{n.title}</p>
                    <p className="text-gray-400 text-xs mt-0.5 leading-relaxed">{n.message}</p>
                    <p className="text-gray-600 text-[10px] mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                  {!n.isRead && (
                    <button
                      onClick={() => handleMarkRead(n.id)}
                      disabled={markingId === n.id}
                      className="flex-shrink-0 text-blue-400 hover:text-blue-300 transition-colors mt-0.5"
                      title="Mark as read"
                    >
                      {markingId === n.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
