import { useState, useEffect, useCallback } from "react";
import backend from "~backend/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { getAuthBackend } from "@/lib/authClient";
import {
  Settings, IndianRupee, CalendarDays, Loader2, CheckCircle2, Star,
  BarChart3, RefreshCw, Shield, XCircle, Download, Tag, Plus, ToggleLeft, ToggleRight,
} from "lucide-react";

type AdminTab = "bookings" | "earnings" | "coupons" | "config";

interface Coupon {
  code: string;
  discountPct: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

interface Booking {
  id: string;
  professionalId: string;
  patientName: string;
  contactEmail: string;
  consultationMode: string;
  requestedAt: string;
  status: string;
  createdAt: string;
}

interface Earning {
  id: string;
  professionalId: string;
  professionalName: string;
  bookingId: string;
  grossAmount: number;
  platformFee: number;
  doctorPayout: number;
  settled: boolean;
  createdAt: string;
}

interface Config {
  platformFeePct: number;
  doctorPayoutPct: number;
  currency: string;
  minConsultationFee: number;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>("bookings");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [earnings, setEarnings] = useState<Earning[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [config, setConfig] = useState<Config | null>(null);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [loadingEarnings, setLoadingEarnings] = useState(false);
  const [loadingCoupons, setLoadingCoupons] = useState(false);
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [settlingId, setSettlingId] = useState<string | null>(null);
  const [featuringId, setFeaturingId] = useState<string | null>(null);
  const [savingConfig, setSavingConfig] = useState(false);
  const [bookingActionId, setBookingActionId] = useState<string | null>(null);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [togglingCoupon, setTogglingCoupon] = useState<string | null>(null);
  const [creatingCoupon, setCreatingCoupon] = useState(false);
  const [couponForm, setCouponForm] = useState({ code: "", discountPct: "", maxUses: "", expiresAt: "" });
  const [configForm, setConfigForm] = useState({ platformFeePct: "", doctorPayoutPct: "", currency: "", minConsultationFee: "" });
  const { toast } = useToast();

  const authBe = getAuthBackend();

  const fetchBookings = useCallback(async () => {
    setLoadingBookings(true);
    try {
      const resp = await authBe.bookings.listAllBookings();
      setBookings(resp.bookings);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to load bookings.", variant: "destructive" });
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  const fetchEarnings = useCallback(async () => {
    setLoadingEarnings(true);
    try {
      const resp = await authBe.platform.listAllEarnings();
      setEarnings(resp.earnings);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to load earnings.", variant: "destructive" });
    } finally {
      setLoadingEarnings(false);
    }
  }, []);

  const fetchConfig = useCallback(async () => {
    setLoadingConfig(true);
    try {
      const cfg = await backend.platform.getConfig();
      setConfig(cfg);
      setConfigForm({
        platformFeePct: String(cfg.platformFeePct),
        doctorPayoutPct: String(cfg.doctorPayoutPct),
        currency: cfg.currency,
        minConsultationFee: String(cfg.minConsultationFee),
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingConfig(false);
    }
  }, []);

  const fetchCoupons = useCallback(async () => {
    setLoadingCoupons(true);
    try {
      const resp = await authBe.platform.listCoupons();
      setCoupons(resp.coupons);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to load coupons.", variant: "destructive" });
    } finally {
      setLoadingCoupons(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "bookings") fetchBookings();
    if (activeTab === "earnings") fetchEarnings();
    if (activeTab === "coupons") fetchCoupons();
    if (activeTab === "config") fetchConfig();
  }, [activeTab]);

  const handleToggleCoupon = async (code: string) => {
    setTogglingCoupon(code);
    try {
      const updated = await authBe.platform.toggleCoupon({ code });
      setCoupons((prev) => prev.map((c) => (c.code === code ? { ...c, isActive: updated.isActive } : c)));
      toast({ title: `Coupon ${updated.isActive ? "activated" : "deactivated"}.` });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to toggle coupon.", variant: "destructive" });
    } finally {
      setTogglingCoupon(null);
    }
  };

  const handleCreateCoupon = async () => {
    if (!couponForm.code.trim() || !couponForm.discountPct) {
      toast({ title: "Error", description: "Code and discount % are required.", variant: "destructive" });
      return;
    }
    setCreatingCoupon(true);
    try {
      const newCoupon = await authBe.platform.createCoupon({
        code: couponForm.code.trim(),
        discountPct: parseFloat(couponForm.discountPct),
        maxUses: couponForm.maxUses ? parseInt(couponForm.maxUses, 10) : undefined,
        expiresAt: couponForm.expiresAt || undefined,
      });
      setCoupons((prev) => [newCoupon, ...prev]);
      setCouponForm({ code: "", discountPct: "", maxUses: "", expiresAt: "" });
      toast({ title: "Coupon created!" });
    } catch (err: any) {
      console.error(err);
      toast({ title: "Error", description: err?.message ?? "Failed to create coupon.", variant: "destructive" });
    } finally {
      setCreatingCoupon(false);
    }
  };

  const handleSettle = async (earningId: string) => {
    setSettlingId(earningId);
    try {
      const updated = await authBe.platform.settleEarning({ id: earningId });
      setEarnings((prev) => prev.map((e) => (e.id === earningId ? { ...e, settled: updated.settled } : e)));
      toast({ title: "Settled!", description: "Earning marked as settled." });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to settle earning.", variant: "destructive" });
    } finally {
      setSettlingId(null);
    }
  };

  const handleToggleFeatured = async (professionalId: string, currentFeatured: boolean) => {
    setFeaturingId(professionalId);
    try {
      await authBe.healthcare.setFeatured({ id: professionalId, isFeatured: !currentFeatured });
      toast({ title: "Updated!", description: `Featured status toggled.` });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to update featured status.", variant: "destructive" });
    } finally {
      setFeaturingId(null);
    }
  };

  const handleBookingStatusUpdate = async (bookingId: string, status: "confirmed" | "cancelled") => {
    setBookingActionId(bookingId);
    try {
      const updated = await authBe.bookings.updateBookingStatus({ id: bookingId, status });
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status: updated.status } : b)));
      toast({ title: status === "confirmed" ? "Booking confirmed!" : "Booking cancelled." });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: `Failed to ${status} booking.`, variant: "destructive" });
    } finally {
      setBookingActionId(null);
    }
  };

  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      const resp = await authBe.platform.exportEarnings();
      if (!resp.ok) throw new Error("Export failed");
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `earnings-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to export earnings.", variant: "destructive" });
    } finally {
      setExportingCsv(false);
    }
  };

  const handleSaveConfig = async () => {
    setSavingConfig(true);
    try {
      const updated = await authBe.platform.updateConfig({
        platformFeePct: parseFloat(configForm.platformFeePct),
        doctorPayoutPct: parseFloat(configForm.doctorPayoutPct),
        currency: configForm.currency,
        minConsultationFee: parseFloat(configForm.minConsultationFee),
      });
      setConfig(updated);
      toast({ title: "Config saved!" });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to save config.", variant: "destructive" });
    } finally {
      setSavingConfig(false);
    }
  };

  const statusColor = (s: string) =>
    s === "confirmed" ? "text-green-400 bg-green-500/10" :
    s === "cancelled" ? "text-red-400 bg-red-500/10" :
    "text-amber-400 bg-amber-500/10";

  const TABS: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: "bookings", label: "All Bookings", icon: CalendarDays },
    { id: "earnings", label: "Earnings", icon: IndianRupee },
    { id: "coupons", label: "Coupons", icon: Tag },
    { id: "config", label: "Platform Config", icon: Settings },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex items-center gap-3">
        <div className="p-2.5 bg-amber-500/10 rounded-xl">
          <Shield className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-gray-400 text-sm mt-0.5">Platform management console</p>
        </div>
      </div>

      <div className="flex gap-1 mb-6 bg-gray-900 border border-gray-800 p-1 rounded-xl">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === id ? "bg-amber-500 text-white shadow" : "text-gray-400 hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {activeTab === "bookings" && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-amber-400" /> All Bookings
            </h3>
            <Button size="sm" variant="ghost" onClick={fetchBookings} className="text-gray-400 hover:text-white gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </Button>
          </div>
          {loadingBookings ? (
            <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-amber-400 animate-spin" /></div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-16 text-gray-500">No bookings found.</div>
          ) : (
            <div className="divide-y divide-gray-800 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                    <th className="px-5 py-3">Patient</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Mode</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-gray-800/30 transition-colors">
                      <td className="px-5 py-3 text-white font-medium">{b.patientName}</td>
                      <td className="px-5 py-3 text-gray-400">{b.contactEmail}</td>
                      <td className="px-5 py-3 text-gray-400">{b.consultationMode}</td>
                      <td className="px-5 py-3 text-gray-400">{new Date(b.requestedAt).toLocaleDateString()}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor(b.status)}`}>{b.status}</span>
                      </td>
                      <td className="px-5 py-3">
                        {b.status === "pending" && (
                          <div className="flex items-center gap-1.5">
                            <Button
                              size="sm"
                              onClick={() => handleBookingStatusUpdate(b.id, "confirmed")}
                              disabled={bookingActionId === b.id}
                              className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white gap-1"
                            >
                              {bookingActionId === b.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                              Confirm
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleBookingStatusUpdate(b.id, "cancelled")}
                              disabled={bookingActionId === b.id}
                              className="h-7 text-xs bg-red-700 hover:bg-red-800 text-white gap-1"
                            >
                              {bookingActionId === b.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                              Cancel
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "earnings" && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-amber-400" /> Earnings & Settlements
            </h3>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={handleExportCsv}
                disabled={exportingCsv}
                className="h-8 text-xs bg-teal-600 hover:bg-teal-700 text-white gap-1.5"
              >
                {exportingCsv ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                Export CSV
              </Button>
              <Button size="sm" variant="ghost" onClick={fetchEarnings} className="text-gray-400 hover:text-white gap-1.5">
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </Button>
            </div>
          </div>
          {loadingEarnings ? (
            <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-amber-400 animate-spin" /></div>
          ) : earnings.length === 0 ? (
            <div className="text-center py-16 text-gray-500">No earnings found.</div>
          ) : (
            <div className="divide-y divide-gray-800">
              {earnings.map((e) => (
                <div key={e.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{e.professionalName}</p>
                    <p className="text-xs text-gray-500">Booking #{e.bookingId.slice(-6)} · {new Date(e.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-teal-400">₹{e.doctorPayout}</p>
                    <p className="text-xs text-gray-500">Platform: ₹{e.platformFee}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2.5 py-1 rounded-full ${e.settled ? "bg-green-500/10 text-green-400" : "bg-amber-500/10 text-amber-400"}`}>
                      {e.settled ? "Settled" : "Pending"}
                    </span>
                    {!e.settled && (
                      <Button
                        size="sm"
                        onClick={() => handleSettle(e.id)}
                        disabled={settlingId === e.id}
                        className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white gap-1"
                      >
                        {settlingId === e.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                        Settle
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "coupons" && (
        <div className="space-y-6">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-400" /> Create New Coupon
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Code</label>
                <Input
                  placeholder="SAVE20"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                  className="bg-gray-800 border-gray-700 text-white text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Discount %</label>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  placeholder="20"
                  value={couponForm.discountPct}
                  onChange={(e) => setCouponForm((f) => ({ ...f, discountPct: e.target.value }))}
                  className="bg-gray-800 border-gray-700 text-white text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Max Uses (0 = unlimited)</label>
                <Input
                  type="number"
                  min={0}
                  placeholder="0"
                  value={couponForm.maxUses}
                  onChange={(e) => setCouponForm((f) => ({ ...f, maxUses: e.target.value }))}
                  className="bg-gray-800 border-gray-700 text-white text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Expires At (optional)</label>
                <Input
                  type="date"
                  value={couponForm.expiresAt}
                  onChange={(e) => setCouponForm((f) => ({ ...f, expiresAt: e.target.value }))}
                  className="bg-gray-800 border-gray-700 text-white text-sm"
                />
              </div>
            </div>
            <Button
              onClick={handleCreateCoupon}
              disabled={creatingCoupon}
              className="bg-amber-500 hover:bg-amber-600 text-white flex items-center gap-2"
            >
              {creatingCoupon && <Loader2 className="w-4 h-4 animate-spin" />}
              {creatingCoupon ? "Creating..." : "Create Coupon"}
            </Button>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
              <h3 className="font-semibold text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-amber-400" /> All Coupons
              </h3>
              <Button size="sm" variant="ghost" onClick={fetchCoupons} className="text-gray-400 hover:text-white gap-1.5">
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </Button>
            </div>
            {loadingCoupons ? (
              <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-amber-400 animate-spin" /></div>
            ) : coupons.length === 0 ? (
              <div className="text-center py-16 text-gray-500">No coupons yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                      <th className="px-5 py-3">Code</th>
                      <th className="px-5 py-3">Discount</th>
                      <th className="px-5 py-3">Usage</th>
                      <th className="px-5 py-3">Expires</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Toggle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {coupons.map((c) => (
                      <tr key={c.code} className="hover:bg-gray-800/30 transition-colors">
                        <td className="px-5 py-3 font-mono text-white font-semibold">{c.code}</td>
                        <td className="px-5 py-3 text-amber-400 font-semibold">{c.discountPct}%</td>
                        <td className="px-5 py-3 text-gray-400">
                          {c.usedCount}{c.maxUses > 0 ? ` / ${c.maxUses}` : " / ∞"}
                        </td>
                        <td className="px-5 py-3 text-gray-400">
                          {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : "Never"}
                        </td>
                        <td className="px-5 py-3">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                            c.isActive ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
                          }`}>
                            {c.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <button
                            onClick={() => handleToggleCoupon(c.code)}
                            disabled={togglingCoupon === c.code}
                            className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors disabled:opacity-40"
                          >
                            {togglingCoupon === c.code ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : c.isActive ? (
                              <ToggleRight className="w-5 h-5 text-green-400" />
                            ) : (
                              <ToggleLeft className="w-5 h-5 text-gray-500" />
                            )}
                            {c.isActive ? "Deactivate" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "config" && (
        <div className="space-y-6">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <Settings className="w-4 h-4 text-amber-400" /> Platform Configuration
            </h3>
            {loadingConfig ? (
              <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 text-amber-400 animate-spin" /></div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Platform Fee %</label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={configForm.platformFeePct}
                    onChange={(e) => setConfigForm((f) => ({ ...f, platformFeePct: e.target.value }))}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Doctor Payout %</label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={configForm.doctorPayoutPct}
                    onChange={(e) => setConfigForm((f) => ({ ...f, doctorPayoutPct: e.target.value }))}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Currency</label>
                  <Input
                    value={configForm.currency}
                    onChange={(e) => setConfigForm((f) => ({ ...f, currency: e.target.value }))}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Min Consultation Fee</label>
                  <Input
                    type="number"
                    min={0}
                    value={configForm.minConsultationFee}
                    onChange={(e) => setConfigForm((f) => ({ ...f, minConsultationFee: e.target.value }))}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Button
                    onClick={handleSaveConfig}
                    disabled={savingConfig}
                    className="bg-amber-500 hover:bg-amber-600 text-white flex items-center gap-2"
                  >
                    {savingConfig && <Loader2 className="w-4 h-4 animate-spin" />}
                    {savingConfig ? "Saving..." : "Save Configuration"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
