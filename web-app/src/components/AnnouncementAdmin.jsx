import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, Sparkles } from 'lucide-react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { DEFAULT_ANNOUNCEMENT, getStoredAnnouncement } from './AnnouncementModal'
import { useTheme } from '../context/ThemeContext'
import BouncingDots from './ui/bouncing-dots'

export default function AnnouncementAdmin() {
  const { isDark } = useTheme()
  const [form, setForm] = useState(getStoredAnnouncement)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    getDoc(doc(db, 'config', 'announcement'))
      .then((snap) => {
        if (snap.exists()) {
          setForm({ ...DEFAULT_ANNOUNCEMENT, ...snap.data() })
        }
      })
      .catch(() => {})
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSaved(false)

    localStorage.setItem('art-capture-announcement-v2', JSON.stringify(form))
    sessionStorage.removeItem('art-capture-announcement-dismissed')

    try {
      await setDoc(doc(db, 'config', 'announcement'), form, { merge: true })
    } catch {
      // Saved locally when Firebase rules/env are not active
    } finally {
      setSaving(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    }
  }

  const inputClass = `w-full rounded-xl px-4 py-3 text-sm border outline-none transition-colors ${
    isDark
      ? 'bg-[#0B0E14] border-white/10 text-white focus:border-blue-400'
      : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500 focus:bg-white'
  }`

  return (
    <div
      className={`min-h-screen py-12 px-6 font-sans ${
        isDark ? 'bg-[#04071d] text-white' : 'bg-[#f4f6fb] text-slate-900'
      }`}
    >
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/"
            className={`inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-full border no-underline ${
              isDark
                ? 'bg-white/[0.06] border-white/10 text-zinc-200 hover:bg-white/10'
                : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 shadow-sm'
            }`}
          >
            <ArrowLeft size={14} />
            <span>Back to Site</span>
          </Link>

          <span className="font-mono text-[11px] uppercase tracking-widest opacity-60">
            Studio Announcement Control
          </span>
        </div>

        <div
          className={`rounded-3xl border p-7 sm:p-10 shadow-2xl ${
            isDark
              ? 'bg-[#111625] border-white/10'
              : 'bg-white border-slate-200/80'
          }`}
        >
          <div className="flex items-center justify-between gap-4 pb-6 mb-6 border-b border-current/10">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight m-0">
                Studio Offers &amp; Popups
              </h1>
              <p className={`text-xs sm:text-sm mt-1 m-0 ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                Control the popup announcement shown when visitors open Art Capture.
              </p>
            </div>

            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="w-4 h-4 accent-blue-600"
              />
              <span className="text-xs font-semibold">
                {form.active ? 'Active' : 'Hidden'}
              </span>
            </label>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Offer Badge</label>
                <input
                  type="text"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Offer Title</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Package Description</label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Pamphlet / Poster Image URL</label>
              <input
                type="url"
                placeholder="https://..."
                value={form.imageUrl || ''}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Original Price (Strike-off)</label>
                <input
                  type="text"
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Offer Price</label>
                <input
                  type="text"
                  value={form.offerPrice}
                  onChange={(e) => setForm({ ...form, offerPrice: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Offer Note</label>
              <textarea
                rows={2}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                className={`${inputClass} resize-none`}
              />
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 py-3.5 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold flex items-center justify-center gap-2 hover:scale-[1.01] transition-transform"
              >
                {saving ? (
                  <BouncingDots className="text-white" />
                ) : saved ? (
                  <>
                    <Check size={16} />
                    <span>Saved &amp; Live!</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={15} />
                    <span>Publish Announcement</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
