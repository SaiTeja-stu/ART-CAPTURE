"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Plus, X, Check } from "lucide-react";
import {
  collection,
  addDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { BouncingDots } from "@/components/ui/bouncing-dots";
import { cn } from "@/lib/utils";

interface Review {
  id: string;
  name: string;
  shootType: string;
  rating: number;
  comment: string;
}

export const DEFAULT_REVIEWS: Review[] = [
  {
    id: "r1",
    name: "Ananya & Karthik",
    shootType: "Wedding Film & Stills",
    rating: 5,
    comment:
      "Every single frame felt like cinema. Prakash and the Visakhapatnam team captured emotions we didn't even notice in the moment.",
  },
  {
    id: "r2",
    name: "Meghana Rao",
    shootType: "Fashion Shoot",
    rating: 5,
    comment:
      "The lighting and color grade were magazine-ready straight out of the studio. Easily the best creative crew in Hyderabad.",
  },
  {
    id: "r3",
    name: "Srinivas & Divya",
    shootType: "Baby Shoot",
    rating: 5,
    comment:
      "So patient and gentle with our newborn. The handcrafted album looks like a museum piece.",
  },
  {
    id: "r4",
    name: "Rohith Varma",
    shootType: "Pre-Wedding Film",
    rating: 5,
    comment:
      "Our 8K teaser gave everyone goosebumps. Seamless direction and zero awkward posing.",
  },
  {
    id: "r5",
    name: "Lakshmi Narayana",
    shootType: "Traditional Photography",
    rating: 5,
    comment:
      "Covered every ritual in Tirupati with complete respect and timeless clarity.",
  },
];

const SHOOT_OPTIONS = [
  "Traditional Photography",
  "Wedding & Pre-Wedding",
  "Baby Shoot",
  "Fashion Shoot",
  "Albums",
];

export default function ReviewsMarquee({ isDark = false }: { isDark?: boolean }) {
  const [reviews, setReviews] = useState<Review[]>(DEFAULT_REVIEWS);
  const [hiddenDefaultIds, setHiddenDefaultIds] = useState<string[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    shootType: SHOOT_OPTIONS[1],
    rating: 5,
    comment: "",
  });

  useEffect(() => {
    try {
      const local = JSON.parse(localStorage.getItem("art-capture-reviews") || "[]");
      if (Array.isArray(local) && local.length > 0) {
        setReviews([...local, ...DEFAULT_REVIEWS]);
      }
    } catch {
      // ignore localStorage errors
    }

    try {
      const q = query(collection(db, "reviews"), orderBy("createdAt", "desc"));
      const unsub = onSnapshot(
        q,
        (snap) => {
          const remote = snap.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as Omit<Review, "id">),
          }));
          if (remote.length > 0) {
            setReviews([...remote, ...DEFAULT_REVIEWS]);
          }
        },
        () => {}
      );
      const unsubConfig = onSnapshot(
        doc(db, "config", "studio"),
        (snap) => {
          if (snap.exists()) {
            const ids = snap.data()?.hiddenDefaultReviews;
            setHiddenDefaultIds(Array.isArray(ids) ? ids : []);
          }
        },
        () => {}
      );
      return () => {
        unsub();
        unsubConfig();
      };
    } catch {
      return undefined;
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.comment.trim()) return;
    setSubmitting(true);

    const newReview: Review = {
      id: `local-${Date.now()}`,
      name: form.name.trim(),
      shootType: form.shootType,
      rating: form.rating,
      comment: form.comment.trim(),
    };

    try {
      await addDoc(collection(db, "reviews"), {
        name: newReview.name,
        shootType: newReview.shootType,
        rating: newReview.rating,
        comment: newReview.comment,
        createdAt: serverTimestamp(),
      });
    } catch {
      const existing = JSON.parse(localStorage.getItem("art-capture-reviews") || "[]");
      existing.unshift(newReview);
      localStorage.setItem("art-capture-reviews", JSON.stringify(existing));
      setReviews((prev) => [newReview, ...prev]);
    } finally {
      setSubmitting(false);
      setSubmitted(true);
      setForm({ name: "", shootType: SHOOT_OPTIONS[1], rating: 5, comment: "" });
      setTimeout(() => {
        setSubmitted(false);
        setShowForm(false);
      }, 1800);
    }
  };

  const hiddenSet = new Set(hiddenDefaultIds);
  const visibleReviews = reviews.filter((r) => !hiddenSet.has(r.id));
  const track = [...visibleReviews, ...visibleReviews];

  return (
    <section id="reviews" className="py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h3
            className={cn(
              "text-3xl sm:text-4xl font-sans font-bold tracking-tight mb-2",
              isDark ? "text-white" : "text-slate-900"
            )}
          >
            Client Stories
          </h3>
          <p className={cn("text-sm sm:text-base", isDark ? "text-zinc-400" : "text-slate-600")}>
            Words from couples, families, and brands we&apos;ve captured.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className={cn(
            "self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold border transition-all",
            isDark
              ? "bg-white/[0.06] border-white/10 text-white hover:bg-white/[0.12]"
              : "bg-white/85 border-slate-200 text-slate-900 hover:bg-white shadow-sm"
          )}
        >
          {showForm ? <X size={14} /> : <Plus size={14} />}
          <span>{showForm ? "Close" : "Leave a Review"}</span>
        </button>
      </div>

      {/* Inline Review Submission Drawer */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="max-w-2xl mx-auto px-6 mb-10 overflow-hidden"
          >
            <div
              className={cn(
                "rounded-3xl border p-6 sm:p-8 backdrop-blur-2xl shadow-xl",
                isDark
                  ? "bg-[#111625]/90 border-white/10 text-white"
                  : "bg-white/90 border-slate-200/80 text-slate-900"
              )}
            >
              {submitted ? (
                <div className="py-6 flex flex-col items-center text-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 flex items-center justify-center">
                    <Check size={24} className="text-emerald-500" />
                  </div>
                  <p className="font-semibold text-base m-0">Thank you for your review!</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className={cn(
                        "w-full rounded-xl px-4 py-2.5 text-sm border outline-none",
                        isDark
                          ? "bg-[#0B0E14] border-white/10 text-white placeholder:text-zinc-500"
                          : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400"
                      )}
                    />
                    <select
                      value={form.shootType}
                      onChange={(e) => setForm({ ...form, shootType: e.target.value })}
                      className={cn(
                        "w-full rounded-xl px-4 py-2.5 text-sm border outline-none",
                        isDark
                          ? "bg-[#0B0E14] border-white/10 text-white"
                          : "bg-slate-50 border-slate-200 text-slate-900"
                      )}
                    >
                      {SHOOT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className={isDark ? "bg-[#111625]" : "bg-white"}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Star Picker */}
                  <div className="flex items-center gap-2">
                    <span className={cn("text-xs font-medium", isDark ? "text-zinc-400" : "text-slate-500")}>
                      Rating:
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setForm({ ...form, rating: star })}
                          className="p-0.5 bg-transparent border-0"
                        >
                          <Star
                            size={18}
                            className={
                              star <= form.rating
                                ? "text-amber-400 fill-amber-400"
                                : isDark
                                ? "text-zinc-600"
                                : "text-slate-300"
                            }
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    required
                    rows={3}
                    placeholder="Share your experience with Art Capture..."
                    value={form.comment}
                    onChange={(e) => setForm({ ...form, comment: e.target.value })}
                    className={cn(
                      "w-full rounded-xl px-4 py-2.5 text-sm border outline-none resize-none",
                      isDark
                        ? "bg-[#0B0E14] border-white/10 text-white placeholder:text-zinc-500"
                        : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400"
                    )}
                  />

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center"
                  >
                    {submitting ? <BouncingDots className="text-white" /> : "Publish Review"}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Infinite Smooth Marquee */}
      <div className="relative w-full overflow-hidden">
        <div
          className="flex w-max gap-5 hover:[animation-play-state:paused]"
          style={{
            animation: "marquee-scroll 40s linear infinite",
          }}
        >
          {track.map((rev, i) => (
            <div
              key={`${rev.id}-${i}`}
              className={cn(
                "w-[310px] sm:w-[360px] shrink-0 rounded-3xl border p-6 backdrop-blur-xl flex flex-col justify-between",
                isDark
                  ? "bg-[#111625]/75 border-white/10 text-white"
                  : "bg-white/85 border-slate-200/80 text-slate-900 shadow-[0_10px_30px_rgba(15,23,42,0.05)]"
              )}
            >
              <div>
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p
                  className={cn(
                    "text-sm leading-relaxed mb-5",
                    isDark ? "text-zinc-300" : "text-slate-600"
                  )}
                >
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-current/10 flex items-center justify-between text-xs">
                <span className="font-semibold">{rev.name}</span>
                <span className={isDark ? "text-blue-400" : "text-blue-600"}>
                  {rev.shootType}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes marquee-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  );
}
