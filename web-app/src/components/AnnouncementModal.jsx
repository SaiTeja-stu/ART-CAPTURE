import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Sparkles, ArrowRight, Check } from 'lucide-react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useTheme } from '../context/ThemeContext'

export const DEFAULT_ANNOUNCEMENT = {
  active: true,
  badge: 'Christmas Offer',
  title: 'Christmas Special Shoot',
  subtitle: '10 Edited High-Res Photos · Studio Session',
  imageUrl:
    'https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=1000&q=85',
  originalPrice: '₹8,500',
  offerPrice: '₹5,000',
  note: 'Limited holiday slots available across Visakhapatnam, Hyderabad & Tirupati.',
  ctaText: 'Claim Offer',
}

export function getStoredAnnouncement() {
  try {
    const raw = localStorage.getItem('art-capture-announcement-v2')
    if (raw) return { ...DEFAULT_ANNOUNCEMENT, ...JSON.parse(raw) }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_ANNOUNCEMENT
}

export default function AnnouncementModal({ onClaimOffer }) {
  const { isDark } = useTheme()
  const [data, setData] = useState(getStoredAnnouncement)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (data.active) {
      const t = setTimeout(() => setOpen(true), 500)
      return () => clearTimeout(t)
    }
  }, [data.active])

  useEffect(() => {
    try {
      const unsub = onSnapshot(
        doc(db, 'config', 'announcement'),
        (snap) => {
          if (snap.exists()) {
            const remote = { ...DEFAULT_ANNOUNCEMENT, ...snap.data() }
            setData(remote)
            localStorage.setItem('art-capture-announcement-v2', JSON.stringify(remote))
          }
        },
        () => {}
      )
      return () => unsub()
    } catch {
      return undefined
    }
  }, [])

  const handleClose = () => {
    setOpen(false)
  }

  const handleClaim = () => {
    handleClose()
    onClaimOffer?.()
  }

  if (!data.active || !open) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
        className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className={`relative w-full max-w-md rounded-3xl border shadow-2xl overflow-hidden ${
            isDark
              ? 'bg-[#111625] border-white/15 text-white'
              : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          {/* Pamphlet / Advertisement Header Image */}
          {data.imageUrl && (
            <div className="relative w-full h-44 sm:h-48 overflow-hidden bg-slate-900">
              <img
                src={data.imageUrl}
                alt={data.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close announcement"
                className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md text-white hover:bg-black/75 flex items-center justify-center border-0 outline-none cursor-pointer transition-colors"
              >
                <X size={17} />
              </button>

              {/* Offer Badge overlapping pamphlet */}
              <div className="absolute bottom-3.5 left-5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-rose-500 text-white shadow-lg">
                <Sparkles size={12} />
                <span>{data.badge}</span>
              </div>
            </div>
          )}

          <div className="p-6 sm:p-7 relative">
            {!data.imageUrl && (
              <>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close announcement"
                  className={`absolute top-5 right-5 p-1 bg-transparent border-0 outline-none cursor-pointer transition-colors ${
                    isDark ? 'text-zinc-400 hover:text-white' : 'text-slate-400 hover:text-slate-900'
                  }`}
                >
                  <X size={20} />
                </button>
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider mb-5 border ${
                    isDark
                      ? 'bg-rose-500/15 border-rose-400/30 text-rose-300'
                      : 'bg-rose-50 border-rose-200 text-rose-600'
                  }`}
                >
                  <Sparkles size={12} />
                  <span>{data.badge}</span>
                </div>
              </>
            )}

            <h3 className="font-sans text-2xl sm:text-3xl font-black tracking-tight mb-1.5">
              {data.title}
            </h3>
            <p className={`text-sm sm:text-base font-medium mb-5 ${isDark ? 'text-zinc-300' : 'text-slate-600'}`}>
              {data.subtitle}
            </p>

            {/* Pricing Block with Strikethrough Original Price & Highlighted Offer Price */}
            <div
              className={`rounded-2xl p-4 sm:p-5 mb-5 border flex items-center justify-between ${
                isDark
                  ? 'bg-[#0B0E14] border-white/10'
                  : 'bg-slate-50 border-slate-200/80'
              }`}
            >
              <div>
                <span
                  className={`block text-[11px] uppercase tracking-wider font-semibold mb-1 ${
                    isDark ? 'text-zinc-500' : 'text-slate-400'
                  }`}
                >
                  Special Offer Rate
                </span>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-rose-500">
                    {data.offerPrice}
                  </span>
                  {data.originalPrice && (
                    <span
                      className={`text-base sm:text-lg line-through font-medium ${
                        isDark ? 'text-zinc-500' : 'text-slate-400'
                      }`}
                    >
                      {data.originalPrice}
                    </span>
                  )}
                </div>
              </div>

              <div className="w-10 h-10 rounded-full bg-emerald-500/15 flex items-center justify-center shrink-0">
                <Check size={20} className="text-emerald-500" />
              </div>
            </div>

            {data.note && (
              <p className={`text-xs leading-relaxed mb-5 ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                {data.note}
              </p>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleClaim}
                className="flex-1 py-3.5 rounded-full bg-gradient-to-r from-blue-600 via-purple-600 to-rose-500 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:scale-[1.02] hover:shadow-[0_0_24px_rgba(168,85,247,0.4)] transition-all"
              >
                <span>{data.ctaText || 'Claim Offer'}</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                onClick={handleClose}
                className={`px-5 py-3.5 rounded-full text-xs font-semibold border transition-colors ${
                  isDark
                    ? 'bg-white/[0.05] border-white/10 text-zinc-300 hover:text-white'
                    : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                Later
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
