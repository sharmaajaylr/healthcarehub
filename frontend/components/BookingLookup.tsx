import { useState } from "react";
import type { Booking } from "~backend/bookings/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2, CalendarDays, Video, Building2, CheckCircle2, XCircle, Clock, LogIn } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { getAuthBackend } from "@/lib/authClient";
import { getSavedUser } from "@/lib/auth";

function statusIcon(status: string) {
  switch (status) {
    case "confirmed": return <CheckCircle2 className="w-4 h-4 text-green-400" />;
    case "cancelled": return <XCircle className="w-4 h-4 text-red-400" />;
    default: return <Clock className="w-4 h-4 text-amber-400" />;
  }
}

function statusClass(status: string): string {
  switch (status) {
    case "confirmed": return "bg-green-500/15 text-green-400 border border-green-500/25";
    case "cancelled": return "bg-red-500/15 text-red-400 border border-red-500/25";
    default: return "bg-amber-500/15 text-amber-400 border border-amber-500/25";
  }
}

interface ProfName {
  id: string;
  name: string;
}

interface Props {
  onBack: () => void;
}

export default function BookingLookup({ onBack }: Props) {
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [profNames, setProfNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const { toast } = useToast();

  const currentUser = getSavedUser();
  const authBe = getAuthBackend();

  const handleSearch = async () => {
    if (!currentUser) {
      toast({ title: "Login required", description: "Please sign in to view your bookings.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const resp = await authBe.bookings.listBookings({ contactEmail: email.trim() || undefined });
      setBookings(resp.bookings);
      setSearched(true);

      const uniqueProfIds = [...new Set(resp.bookings.map((b) => b.professionalId))];
      const names: Record<string, string> = {};
      await Promise.all(
        uniqueProfIds.map(async (id) => {
          try {
            const prof = await authBe.healthcare.getProfessional({ id });
            names[id] = prof.name;
          } catch {
            names[id] = id;
          }
        })
      );
      setProfNames(names);
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Failed to load bookings.";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-purple-500/10 rounded-lg">
            <CalendarDays className="w-5 h-5 text-purple-400" />
          </div>
          <h2 className="text-2xl font-bold text-white">My Bookings</h2>
        </div>
        <p className="text-gray-400 text-sm">Enter your email address to look up all your appointments.</p>
      </div>

      {!currentUser ? (
        <div className="bg-purple-500/10 border border-purple-500/20 rounded-2xl p-6 text-center space-y-3 mb-8">
          <LogIn className="w-8 h-8 text-purple-400 mx-auto" />
          <p className="text-white font-medium">Sign in to view your bookings</p>
          <p className="text-gray-400 text-sm">Your booking history is protected. Please log in to access it securely.</p>
        </div>
      ) : (
        <div className="flex gap-3 mb-8">
          <Input
            type="email"
            placeholder={currentUser.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="bg-gray-900 border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500 flex-1"
          />
          <Button
            onClick={handleSearch}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700 text-white gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Search
          </Button>
        </div>
      )}

      {searched && (
        bookings.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-white mb-2">No bookings found</h3>
            <p className="text-gray-400">No appointments found for <span className="text-purple-400">{email}</span>.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-gray-400 text-sm mb-4">{bookings.length} booking{bookings.length !== 1 ? "s" : ""} found for <span className="text-purple-400">{email}</span></p>
            {bookings.map((b) => (
              <div key={b.id} className="bg-gray-900 border border-gray-700 rounded-2xl p-4 hover:border-gray-600 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm">{profNames[b.professionalId] ?? b.professionalId}</p>
                    <p className="text-gray-400 text-xs mt-1">{b.patientName}</p>
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <span className="flex items-center gap-1 text-gray-400 text-xs">
                        <CalendarDays className="w-3.5 h-3.5" />
                        {new Date(b.requestedAt).toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1 text-gray-400 text-xs">
                        {b.consultationMode === "online"
                          ? <Video className="w-3.5 h-3.5 text-blue-400" />
                          : <Building2 className="w-3.5 h-3.5 text-purple-400" />}
                        {b.consultationMode === "online" ? "Online" : "In-Clinic"}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${statusClass(b.status)}`}>
                      {statusIcon(b.status)}
                      {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                    </span>
                    <p className="text-gray-600 text-xs">Booked {new Date(b.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      <div className="mt-8 pt-6 border-t border-gray-800">
        <Button variant="ghost" onClick={onBack} className="text-gray-400 hover:text-white">
          ← Back to Directory
        </Button>
      </div>
    </div>
  );
}
