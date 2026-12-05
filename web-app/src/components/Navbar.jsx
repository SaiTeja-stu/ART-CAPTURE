import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  ArrowUpRight,
  ArrowRight,
  Home,
  MapPin,
  Layers,
  Image as ImageIcon,
  User,
  MessageCircle,
  ChevronRight,
  Star,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import CinematicThemeSwitcher from './ui/cinematic-theme-switcher'
import NavigationMenuWithActiveItem from './ui/navigation-menu-05'

const SECTIONS = [
  { id: 'slide-1', label: 'Home', icon: Home },
  { id: 'slide-2', label: 'Studios', icon: MapPin },
  { id: 'slide-3', label: 'Services', icon: Layers },
  { id: 'slide-4', label: 'Our Works', icon: ImageIcon },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'slide-5', label: 'Founder', icon: User },
  { id: 'slide-6', label: 'Connect', icon: MessageCircle },
]

export default function Navbar({ whatsappUrl }) {
  const { isDark } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState(SECTIONS[0])

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY
      setScrolled(y > 80)

      let current = SECTIONS[0]
      for (const sec of SECTIONS) {
        const el = document.getElementById(sec.id)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= 160) {
            current = sec
          }
        }
      }
      setActiveSection(current)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const centerLinks = [
    { label: 'Works', href: '#slide-4' },
    { label: 'Services', href: '#slide-3' },
    { label: 'About', href: '#slide-2' },
  ]

  const mobileLinks = [
    { label: 'Home', href: '#slide-1' },
    { label: 'Studios', href: '#slide-2' },
    { label: 'Services', href: '#slide-3' },
    { label: 'Works', href: '#slide-4' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'Founder', href: '#slide-5' },
    { label: 'Connect', href: '#slide-6' },
  ]

  const handleLinkClick = (href) => {
    setIsOpen(false)
    const element = document.querySelector(href)
    if (element) {
      window.scrollTo({
        top: element.offsetTop - 60,
        behavior: 'smooth',
      })
    }
  }

  const ActiveIcon = activeSection.icon

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[99] h-[68px] border-0 transition-all duration-300 ${
          scrolled
            ? isDark
              ? 'bg-[#09090d]/80 backdrop-blur-2xl'
              : 'bg-white/85 backdrop-blur-2xl shadow-[0_4px_24px_rgba(15,23,42,0.06)]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between px-4 sm:px-10">
          {/* LEFT: Logo at top OR v-breadcrumb-9 trail when scrolled */}
          {!scrolled ? (
            <a
              href="#slide-1"
              onClick={(e) => {
                e.preventDefault()
                handleLinkClick('#slide-1')
              }}
              className="flex items-center no-underline border-0 outline-none group"
            >
              <img
                src="/camera-icon.png"
                alt="Art Capture"
                className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </a>
          ) : (
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 sm:gap-2">
              <a
                href="#slide-1"
                onClick={(e) => {
                  e.preventDefault()
                  handleLinkClick('#slide-1')
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors no-underline ${
                  isDark
                    ? 'text-zinc-400 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Home size={15} strokeWidth={1.8} />
                <span>Home</span>
              </a>

              <ChevronRight
                size={14}
                className={isDark ? 'text-zinc-600' : 'text-slate-400'}
              />

              <a
                href={`#${activeSection.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  handleLinkClick(`#${activeSection.id}`)
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors no-underline ${
                  isDark
                    ? 'bg-white/[0.08] text-white'
                    : 'bg-slate-100 text-slate-900'
                }`}
              >
                <ActiveIcon size={15} strokeWidth={1.8} />
                <span>{activeSection.label}</span>
              </a>
            </nav>
          )}

          {/* CENTER: navigation-menu-05 with all 6 sections (shown at top before scroll) */}
          {!scrolled && (
            <div className="hidden md:flex items-center justify-center">
              <NavigationMenuWithActiveItem
                items={SECTIONS.map((sec) => ({
                  id: sec.id,
                  title: sec.label,
                  href: `#${sec.id}`,
                  icon: sec.icon,
                }))}
                activeId={activeSection.id}
                onSelect={handleLinkClick}
                isDark={isDark}
              />
            </div>
          )}

          {/* RIGHT: Cinematic Theme Switcher + CTA + Hamburger */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="flex items-center justify-center w-[58px] sm:w-[62px] h-[38px] overflow-visible">
              <div className="scale-[0.52] sm:scale-[0.56] origin-center">
                <CinematicThemeSwitcher />
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className={`hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium transition-all no-underline ${
                isDark
                  ? 'bg-white/[0.05] hover:bg-white/[0.1] border-white/10 text-white'
                  : 'bg-slate-900/[0.06] hover:bg-slate-900/[0.12] border-slate-900/15 text-slate-900'
              }`}
            >
              <span>Let&apos;s talk</span>
              <ArrowRight size={13} className={isDark ? 'text-zinc-400' : 'text-slate-600'} />
            </a>

            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle Navigation Menu"
              className={`md:hidden flex items-center gap-2 px-2 py-1 transition-colors duration-200 focus:outline-none border-0 outline-none shadow-none bg-transparent ${
                isDark ? 'text-white hover:text-zinc-300' : 'text-slate-900 hover:text-slate-600'
              }`}
            >
              <div className="flex flex-col gap-[6px] w-6 justify-center">
                <span
                  className={`block h-[2px] w-full bg-current transition-all rounded-full ${
                    isOpen ? 'rotate-45 translate-y-[4px]' : ''
                  }`}
                />
                <span
                  className={`block h-[2px] w-full bg-current transition-all rounded-full ${
                    isOpen ? '-rotate-45 -translate-y-[4px]' : ''
                  }`}
                />
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* FLOATING POPOVER MENU (Mobile) */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className={`fixed top-[68px] right-4 sm:right-8 z-[101] w-[calc(100vw-32px)] sm:w-72 max-w-xs backdrop-blur-2xl border-0 rounded-3xl p-6 shadow-2xl flex flex-col gap-2 overflow-hidden ${
                isDark ? 'bg-[#161B22]/95 text-white' : 'bg-white/95 text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between pb-3 relative z-10">
                <span className="font-sans text-sm font-bold tracking-wide">
                  Menu
                </span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close menu"
                  className={`transition-colors bg-transparent border-0 outline-none p-1 ${
                    isDark ? 'text-zinc-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <X size={18} />
                </button>
              </div>

              <nav className="flex flex-col gap-1.5 py-1 relative z-10">
                {mobileLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault()
                      handleLinkClick(item.href)
                    }}
                    className={`group flex items-center justify-between py-3 px-4 rounded-xl border-0 transition-all no-underline ${
                      isDark
                        ? 'bg-[#0B0E14]/70 hover:bg-[#0B0E14] text-zinc-300 hover:text-white'
                        : 'bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    <span className="font-sans text-sm font-medium tracking-wide">
                      {item.label}
                    </span>
                    <ArrowUpRight
                      size={16}
                      className="text-zinc-500 group-hover:text-blue-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                    />
                  </a>
                ))}
              </nav>

              <div className="pt-2 relative z-10">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white font-semibold text-xs tracking-wider uppercase text-center flex items-center justify-center gap-1.5 hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all no-underline border-0"
                >
                  <span>Let&apos;s talk</span>
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
