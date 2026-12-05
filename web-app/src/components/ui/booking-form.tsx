"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Loader2,
  User,
  Phone,
  Calendar,
  Camera,
  MapPin,
} from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { BouncingDots } from "@/components/ui/bouncing-dots";
import { cn } from "@/lib/utils";

const SHOOT_TYPES = [
  "Traditional Photography",
  "Wedding & Pre-Wedding Shoots & Films",
  "Baby Shoots",
  "Fashion Shoots",
  "Albums",
];

const BRANCHES = ["Visakhapatnam", "Hyderabad", "Tirupati"];
const INSTAGRAM_URL = "https://www.instagram.com/art_capture_?dmpr=amJyZnppc3h1OGpy";
const YOUTUBE_URL = "https://youtube.com/@artcapture1948?feature=shared";

export interface BookingFormProps {
  isDark?: boolean;
  defaultBranch?: string;
  onClose?: () => void;
}

export default function BookingForm({ isDark = false, defaultBranch, onClose }: BookingFormProps) {
  const [step, setStep] = useState<1 | 2 | "done">(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Local today's date (YYYY-MM-DD) so past days are visible & frozen in the calendar
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;

  const [form, setForm] = useState({
    name: "",
    phone: "",
    eventDate: "",
    shootType: SHOOT_TYPES[1],
    branch: defaultBranch && BRANCHES.includes(defaultBranch) ? defaultBranch : BRANCHES[0],
    notes: "",
  });

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      setError("Please enter a valid phone number.");
      return;
    }
    setError("");
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      eventDate: form.eventDate || "Flexible",
      shootType: form.shootType,
      branch: form.branch,
      notes: form.notes.trim(),
      status: "new",
    };

    try {
      await addDoc(collection(db, "bookings"), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Fallback persistence if Firebase env keys are not yet configured locally
      const existing = JSON.parse(localStorage.getItem("art-capture-bookings") || "[]");
      existing.push({ ...payload, createdAt: new Date().toISOString() });
      localStorage.setItem("art-capture-bookings", JSON.stringify(existing));
    } finally {
      setSubmitting(false);
      setStep("done");
    }
  };

  const resetForm = () => {
    setForm({
      name: "",
      phone: "",
      eventDate: "",
      shootType: SHOOT_TYPES[1],
      branch: BRANCHES[0],
      notes: "",
    });
    setError("");
    setStep(1);
  };

  const inputClass = cn(
    "w-full rounded-xl px-4 py-3 text-sm transition-all outline-none border",
    isDark
      ? "bg-[#0B0E14]/80 border-white/10 text-white placeholder:text-zinc-500 focus:border-blue-400"
      : "bg-slate-50/90 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white"
  );

  const labelClass = cn(
    "text-xs font-semibold tracking-wide flex items-center gap-1.5 mb-1.5",
    isDark ? "text-zinc-300" : "text-slate-700"
  );

  return (
    <div
      className={cn(
        "backdrop-blur-2xl border rounded-3xl p-7 sm:p-10 shadow-2xl overflow-hidden relative transition-colors",
        isDark
          ? "bg-[#111625]/85 border-white/10 text-white"
          : "bg-white/90 border-slate-200/80 text-slate-900"
      )}
    >
      {/* Header & Stepper */}
      {step !== "done" && (
        <div className={cn("mb-7", onClose && "pr-8")}>
          <div className="flex items-center justify-between mb-3">
            <span
              className={cn(
                "text-[11px] font-semibold uppercase tracking-[0.2em]",
                isDark ? "text-blue-400" : "text-blue-600"
              )}
            >
              Step {step} of 2
            </span>
            <span className={cn("text-xs", isDark ? "text-zinc-400" : "text-slate-500")}>
              {step === 1 ? "Contact Info" : "Shoot Preferences"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
            <div
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                step === 2
                  ? "bg-gradient-to-r from-blue-500 to-purple-500"
                  : isDark
                    ? "bg-white/10"
                    : "bg-slate-200"
              )}
            />
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.form
            key="step-1"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleNext}
            className="space-y-4"
          >
            <div>
              <label className={labelClass}>
                <User size={13} className="text-blue-500" />
                <span>Full Name</span>
              </label>
              <input
                type="text"
                placeholder="Enter your name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                <Phone size={13} className="text-blue-500" />
                <span>Phone Number</span>
              </label>
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                <Calendar size={13} className="text-blue-500" />
                <span>Preferred Date (Optional)</span>
              </label>
              <input
                type="date"
                min={todayStr}
                value={form.eventDate}
                onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                className={inputClass}
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-red-500 m-0">{error}</p>
            )}

            <button
              type="submit"
              className="w-full mt-2 py-3.5 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all"
            >
              <span>Continue</span>
              <ArrowRight size={16} />
            </button>
          </motion.form>
        )}

        {step === 2 && (
          <motion.form
            key="step-2"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <div>
              <label className={labelClass}>
                <Camera size={13} className="text-purple-500" />
                <span>Type of Shoot</span>
              </label>
              <select
                value={form.shootType}
                onChange={(e) => setForm({ ...form, shootType: e.target.value })}
                className={inputClass}
              >
                {SHOOT_TYPES.map((t) => (
                  <option key={t} value={t} className={isDark ? "bg-[#111625]" : "bg-white"}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>
                <MapPin size={13} className="text-purple-500" />
                <span>Preferred Branch</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {BRANCHES.map((b) => {
                  const selected = form.branch === b;
                  return (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setForm({ ...form, branch: b })}
                      className={cn(
                        "py-2.5 px-2 rounded-xl text-xs font-semibold border transition-all truncate",
                        selected
                          ? "bg-gradient-to-r from-blue-600 to-purple-600 border-transparent text-white shadow-md"
                          : isDark
                            ? "bg-[#0B0E14]/70 border-white/10 text-zinc-300 hover:border-white/25"
                            : "bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300"
                      )}
                    >
                      {b}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={labelClass}>
                <span>Additional Details (Optional)</span>
              </label>
              <textarea
                rows={2}
                placeholder="Venue, mood, or any special notes..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className={cn(inputClass, "resize-none")}
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-red-500 m-0">{error}</p>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={cn(
                  "px-5 py-3.5 rounded-full text-sm font-medium border flex items-center justify-center gap-1.5 transition-all",
                  isDark
                    ? "bg-white/[0.05] border-white/10 text-zinc-300 hover:text-white"
                    : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                )}
              >
                <ArrowLeft size={15} />
                <span>Back</span>
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3.5 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all disabled:opacity-60"
              >
                {submitting ? (
                  <BouncingDots className="text-white" />
                ) : (
                  <>
                    <span>Confirm Booking</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </motion.form>
        )}

        {step === "done" && (
          <motion.div
            key="step-done"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="py-8 flex flex-col items-center text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 280, damping: 18, delay: 0.1 }}
              className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-5"
            >
              <Check size={32} className="text-emerald-500" strokeWidth={2.5} />
            </motion.div>

            <h3 className="text-2xl font-bold tracking-tight mb-2">
              Booking Received!
            </h3>
            <p
              className={cn(
                "text-sm max-w-xs leading-relaxed mb-6",
                isDark ? "text-zinc-400" : "text-slate-600"
              )}
            >
              Thank you, <span className="font-semibold">{form.name}</span>. Your{" "}
              <span className="font-semibold">{form.shootType}</span> inquiry for{" "}
              <span className="font-semibold">{form.branch}</span> has been saved. Our studio team will call you on{" "}
              <span className="font-semibold">{form.phone}</span> shortly.
            </p>

            {/* Follow on Instagram & YouTube */}
            <div className="w-full max-w-xs mb-6">
              <p
                className={cn(
                  "text-[11px] font-semibold uppercase tracking-[0.2em] mb-3",
                  isDark ? "text-zinc-500" : "text-slate-400"
                )}
              >
                Follow Our Latest Work
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    "py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all no-underline",
                    isDark
                      ? "bg-[#0B0E14] border-white/10 text-zinc-200 hover:border-fuchsia-400/50 hover:text-fuchsia-300"
                      : "bg-slate-50 border-slate-200 text-slate-800 hover:border-fuchsia-400 hover:text-fuchsia-600"
                  )}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                  <span>Instagram</span>
                </a>
                <a
                  href={YOUTUBE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    "py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all no-underline",
                    isDark
                      ? "bg-[#0B0E14] border-white/10 text-zinc-200 hover:border-red-400/50 hover:text-red-300"
                      : "bg-slate-50 border-slate-200 text-slate-800 hover:border-red-400 hover:text-red-600"
                  )}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="currentColor" />
                  </svg>
                  <span>YouTube</span>
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={resetForm}
              className={cn(
                "px-6 py-2.5 rounded-full text-xs font-semibold border transition-all",
                isDark
                  ? "bg-white/[0.06] border-white/10 text-zinc-200 hover:bg-white/10"
                  : "bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200"
              )}
            >
              Book Another Session
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
