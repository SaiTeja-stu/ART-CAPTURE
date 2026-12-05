import { motion, AnimatePresence } from 'framer-motion'
import { X, Phone, MessageSquare, MapPin, ExternalLink } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export default function BranchModal({ branch, onClose, onBookSession }) {
  const { isDark } = useTheme()
  if (!branch) return null

  const CALL_URL = 'tel:+919703760419'
  const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.address)}`

  const options = [
    {
      title: 'Contact Studio',
      icon: Phone,
      href: CALL_URL,
      target: '_self',
      iconHover: isDark ? 'group-hover:text-white' : 'group-hover:text-slate-900',
      arrowHover: 'group-hover:text-blue-500',
    },
    {
      title: 'Book a Session',
      icon: MessageSquare,
      isBooking: true,
      iconHover: 'group-hover:text-blue-500',
      arrowHover: 'group-hover:text-blue-500',
    },
    {
      title: 'Studio Location',
      icon: MapPin,
      href: MAPS_URL,
      target: '_blank',
      iconHover: 'group-hover:text-emerald-500',
      arrowHover: 'group-hover:text-emerald-500',
    },
  ]

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className={`p-8 rounded-3xl shadow-2xl max-w-sm w-full relative overflow-hidden border transition-colors ${
            isDark
              ? 'bg-[#161B22] border-white/[0.1] text-white'
              : 'bg-white border-slate-200 text-slate-900'
          }`}
          style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[50px] pointer-events-none" />

          <button
            type="button"
            onClick={onClose}
            className={`absolute top-4 right-4 transition-colors bg-transparent border-0 outline-none cursor-pointer p-0 ${
              isDark ? 'text-zinc-400 hover:text-white' : 'text-slate-400 hover:text-slate-900'
            }`}
          >
            <X size={20} />
          </button>

          <h3 className="text-2xl font-bold mb-2 tracking-wide pr-8">
            {branch.city}
          </h3>
          <p className={`text-sm mb-8 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
            Where would you like to connect?
          </p>

          <div className="flex flex-col gap-4">
            {options.map((opt) =>
              opt.isBooking ? (
                <button
                  key={opt.title}
                  type="button"
                  onClick={() => {
                    onClose()
                    onBookSession?.(branch.city)
                  }}
                  className={`w-full flex items-center justify-between p-4 rounded-xl group transition-all text-left border cursor-pointer ${
                    isDark
                      ? 'bg-[#0B0E14] border-white/5 hover:border-white/20 text-white'
                      : 'bg-slate-50 border-slate-200/80 hover:border-slate-300 text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <opt.icon
                      size={24}
                      className={`${isDark ? 'text-zinc-400' : 'text-slate-500'} ${opt.iconHover} transition-colors`}
                    />
                    <span className="font-medium text-[15px]">
                      {opt.title}
                    </span>
                  </div>
                  <ExternalLink
                    size={18}
                    className={`${isDark ? 'text-zinc-600' : 'text-slate-400'} ${opt.arrowHover} transition-colors`}
                  />
                </button>
              ) : (
                <a
                  key={opt.title}
                  href={opt.href}
                  target={opt.target}
                  rel="noreferrer"
                  className={`flex items-center justify-between p-4 rounded-xl group transition-all no-underline border ${
                    isDark
                      ? 'bg-[#0B0E14] border-white/5 hover:border-white/20 text-white'
                      : 'bg-slate-50 border-slate-200/80 hover:border-slate-300 text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <opt.icon
                      size={24}
                      className={`${isDark ? 'text-zinc-400' : 'text-slate-500'} ${opt.iconHover} transition-colors`}
                    />
                    <span className="font-medium text-[15px]">
                      {opt.title}
                    </span>
                  </div>
                  <ExternalLink
                    size={18}
                    className={`${isDark ? 'text-zinc-600' : 'text-slate-400'} ${opt.arrowHover} transition-colors`}
                  />
                </a>
              )
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
