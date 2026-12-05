import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { collection, doc, onSnapshot, orderBy, query } from 'firebase/firestore'
import { db } from './lib/firebase'
import {
  Camera,
  Film,
  ArrowUpRight,
  ArrowRight,
  Phone,
  X,
} from 'lucide-react'
import Loader from './components/Loader'
import Navbar from './components/Navbar'
import BranchModal from './components/BranchModal'
import AnnouncementModal from './components/AnnouncementModal'
import BackgroundGradientAnimation from './components/BackgroundGradientAnimation'
import StackingCards, { StackingCardItem } from './components/ui/stacking-cards'
import CardDeckCarousel from './components/ui/card-deck-carousel'
import { LocationMap } from './components/ui/location-map'
import Footer16 from './components/ui/footer-16'
import BookingForm from './components/ui/booking-form'
import VideoPlayer from './components/ui/video-player'
import ReviewsMarquee from './components/ui/reviews-marquee'
import { ScrollZoomFrame, ScrollZoomImage } from './components/ui/scroll-zoom'
import { SmoothCursor } from './components/ui/smooth-cursor'
import { useTheme } from './context/ThemeContext'
import './index.css'

function InstagramIcon({ size = 22, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

function YoutubeIcon({ size = 22, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="currentColor" />
    </svg>
  )
}

function WhatsAppIcon({ size = 22, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  )
}

const PORTFOLIO_ITEMS = [
  {
    id: 1,
    title: 'Eternal Palace Union',
    category: 'Weddings',
    location: 'Udaipur, Palace Estate',
    year: '2025',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 2,
    title: 'The Solitary Muse',
    category: 'Editorial',
    location: 'Visakhapatnam Studio',
    year: '2024',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 3,
    title: 'Golden Hour Lagoon',
    category: 'Cinematography',
    location: 'Kerala Backwaters',
    year: '2025',
    image: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 4,
    title: 'Vogue Couture Series',
    category: 'Fashion',
    location: 'Hyderabad Studio',
    year: '2024',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 5,
    title: 'Royal Mandap Rituals',
    category: 'Weddings',
    location: 'Tirupati Heritage Mandapam',
    year: '2025',
    image: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 6,
    title: 'Noir Monolith',
    category: 'Editorial',
    location: 'Art District, Visakhapatnam',
    year: '2024',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=85',
  },
]

const SERVICES = [
  {
    num: '01',
    darkBg: 'bg-[#111625]/95 border border-white/10',
    lightBg: 'bg-white/85 border border-slate-200/80',
    title: 'Traditional Photography',
    description: 'Timeless ceremonial and family portraits captured with cultural authenticity.',
    image: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=85',
  },
  {
    num: '02',
    darkBg: 'bg-[#16132b]/95 border border-white/10',
    lightBg: 'bg-white/85 border border-slate-200/80',
    title: 'Wedding & Pre-Wedding Shoots & Films',
    description: 'Cinematic wedding films and intimate pre-wedding stories in 8K.',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
    video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  },
  {
    num: '03',
    darkBg: 'bg-[#0e1b29]/95 border border-white/10',
    lightBg: 'bg-white/85 border border-slate-200/80',
    title: 'Baby Shoots',
    description: 'Gentle, natural milestone portraits crafted in a warm studio setting.',
    image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=85',
  },
  {
    num: '04',
    darkBg: 'bg-[#1b1429]/95 border border-white/10',
    lightBg: 'bg-white/85 border border-slate-200/80',
    title: 'Fashion Shoots',
    description: 'High-contrast editorial lookbooks and commercial fashion campaigns.',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85',
  },
  {
    num: '05',
    darkBg: 'bg-[#101827]/95 border border-white/10',
    lightBg: 'bg-white/85 border border-slate-200/80',
    title: 'Albums',
    description: 'Handcrafted archival heirloom albums with museum-grade print finishes.',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=85',
  },
]

const WORK_VIDEOS = [
  {
    id: 'v1',
    title: 'Udaipur Royal Wedding Teaser',
    category: 'Wedding Film · 8K',
    poster: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  },
  {
    id: 'v2',
    title: 'Golden Hour Pre-Wedding Story',
    category: 'Pre-Wedding · DaVinci Grade',
    poster: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=85',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  },
]

const BRANCHES = [
  {
    city: 'Visakhapatnam',
    badge: 'Central Studio',
    coordinates: '17.7374° N, 83.3189° E',
    address: '5-5-38/9, near Prince Guest House, Karthikeya Enclave, Balayya Sastri Layout, Seethammadara, Visakhapatnam, Andhra Pradesh 530013',
  },
  {
    city: 'Hyderabad',
    badge: 'Miyapur · Regional Hub',
    coordinates: '17.4968° N, 78.3614° E',
    address: 'Miyapur, Hyderabad, Telangana',
  },
  {
    city: 'Tirupati',
    badge: 'Brahim Patnam · Base',
    coordinates: '13.6288° N, 79.4192° E',
    address: 'Brahim Patnam, Tirupati, Andhra Pradesh',
  },
]

const METRICS = [
  { value: '500+', label: 'Celebrations Documented' },
  { value: '8+ Yrs', label: 'Dedicated Visual Craft' },
  { value: '100%', label: 'Signature Color Grade' },
  { value: 'Global', label: 'Destination Reach' },
]

export default function App() {
  const { isDark } = useTheme()
  const [loaded, setLoaded] = useState(false)
  const [activeCategory, setActiveCategory] = useState('All')
  const [worksTab, setWorksTab] = useState('photos')
  const [activeBranchModal, setActiveBranchModal] = useState(null)
  const [bookingModalBranch, setBookingModalBranch] = useState(null)
  const [worksPhotos, setWorksPhotos] = useState(PORTFOLIO_ITEMS)
  const [worksFilms, setWorksFilms] = useState(WORK_VIDEOS)
  const [servicesList, setServicesList] = useState(SERVICES)
  const [studioConfig, setStudioConfig] = useState({
    phone: '+91 97037 60419',
    instagramUrl: 'https://www.instagram.com/art_capture_?dmpr=amJyZnppc3h1OGpy',
    youtubeUrl: 'https://youtube.com/@artcapture1948?feature=shared',
    founderQuote: 'Light is the ink; emotion is the story.',
    founderImage: '/prakash-founder.jpg',
    vizagAddress: BRANCHES[0].address,
    hydAddress: BRANCHES[1].address,
    tirupatiAddress: BRANCHES[2].address,
  })

  useEffect(() => {
    try {
      const q = query(collection(db, 'works'), orderBy('order', 'asc'))
      const unsubWorks = onSnapshot(
        q,
        (snap) => {
          const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
          const photos = all
            .filter((item) => item.mediaType === 'photo')
            .map((item) => ({
              id: item.id,
              title: item.title,
              category: item.category,
              location: item.location,
              year: item.year,
              image: item.imageUrl,
            }))
          const films = all
            .filter((item) => item.mediaType === 'film')
            .map((item) => ({
              id: item.id,
              title: item.title,
              category: item.category,
              poster: item.imageUrl,
              src: item.videoUrl || item.imageUrl,
              aspectRatio: item.aspectRatio || '16:9',
            }))
          if (!snap.empty) {
            setWorksPhotos(photos)
            setWorksFilms(films)
          }
        },
        () => {}
      )

      const unsubServices = onSnapshot(
        query(collection(db, 'services'), orderBy('order', 'asc')),
        (snap) => {
          if (!snap.empty) {
            const bgPalettes = [
              { darkBg: 'bg-[#111625]/95 border border-white/10', lightBg: 'bg-white/85 border border-slate-200/80' },
              { darkBg: 'bg-[#16132b]/95 border border-white/10', lightBg: 'bg-white/85 border border-slate-200/80' },
              { darkBg: 'bg-[#0e1b29]/95 border border-white/10', lightBg: 'bg-white/85 border border-slate-200/80' },
              { darkBg: 'bg-[#1b1429]/95 border border-white/10', lightBg: 'bg-white/85 border border-slate-200/80' },
              { darkBg: 'bg-[#101827]/95 border border-white/10', lightBg: 'bg-white/85 border border-slate-200/80' },
            ]
            setServicesList(
              snap.docs.map((d, idx) => {
                const data = d.data()
                const pal = bgPalettes[idx % bgPalettes.length]
                return {
                  num: data.num || String(idx + 1).padStart(2, '0'),
                  darkBg: pal.darkBg,
                  lightBg: pal.lightBg,
                  title: data.title,
                  description: data.description,
                  image: data.image,
                  video: data.video || undefined,
                }
              })
            )
          }
        },
        () => {}
      )

      const unsubStudio = onSnapshot(
        doc(db, 'config', 'studio'),
        (snap) => {
          if (snap.exists()) {
            setStudioConfig((prev) => ({ ...prev, ...snap.data() }))
          }
        },
        () => {}
      )

      return () => {
        unsubWorks()
        unsubServices()
        unsubStudio()
      }
    } catch {
      return undefined
    }
  }, [])

  const categories = ['All', 'Weddings', 'Editorial', 'Cinematography', 'Fashion']

  const filteredPortfolio =
    activeCategory === 'All'
      ? worksPhotos
      : worksPhotos.filter((item) => item.category === activeCategory)

  const liveBranches = [
    { ...BRANCHES[0], address: studioConfig.vizagAddress || BRANCHES[0].address },
    { ...BRANCHES[1], address: studioConfig.hydAddress || BRANCHES[1].address },
    { ...BRANCHES[2], address: studioConfig.tirupatiAddress || BRANCHES[2].address },
  ]

  const cleanPhone = (studioConfig.phone || '+91 97037 60419').replace(/\s+/g, '')
  const PHONE_URL = `tel:${cleanPhone}`
  const WHATSAPP_URL =
    'https://wa.me/919703760419?text=Hello%20Art%20Capture%20Studio%2C%20I%20would%20like%20to%20inquire%20about%20a%20shoot%20session.'
  const INSTAGRAM_URL = studioConfig.instagramUrl || 'https://www.instagram.com/art_capture_?dmpr=amJyZnppc3h1OGpy'
  const YOUTUBE_URL = studioConfig.youtubeUrl || 'https://youtube.com/@artcapture1948?feature=shared'

  const scrollToSection = (id) => {
    const element = document.getElementById(id)
    if (element) {
      window.scrollTo({
        top: element.offsetTop - 60,
        behavior: 'smooth',
      })
    }
  }

  const dividerClass = `h-[1px] w-full bg-gradient-to-r from-transparent ${
    isDark ? 'via-white/10' : 'via-slate-300/70'
  } to-transparent max-w-7xl mx-auto`

  useEffect(() => {
    const isEditable = (target) =>
      target instanceof HTMLElement &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)

    const onKeyDown = (e) => {
      if (isEditable(e.target)) return
      const key = e.key?.toLowerCase()
      if (
        e.key === 'F12' ||
        ((e.ctrlKey || e.metaKey) && ['c', 'x', 'u', 's', 'p'].includes(key)) ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(key))
      ) {
        e.preventDefault()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      <SmoothCursor />
      <AnimatePresence>
        {!loaded && <Loader onComplete={() => setLoaded(true)} />}
      </AnimatePresence>

      {loaded && (
        <div
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          onCopy={(e) => {
            if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
              e.preventDefault()
            }
          }}
          onCut={(e) => {
            if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
              e.preventDefault()
            }
          }}
          onPaste={(e) => {
            if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
              e.preventDefault()
            }
          }}
          className={`relative w-full overflow-x-clip font-sans select-none selection:bg-teal-500/30 transition-colors duration-500 ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}
        >
          {/* Global Animated Gradient Background (adapts seamlessly to Dark & Light modes) */}
          <BackgroundGradientAnimation
            gradientBackgroundStart={isDark ? 'rgb(4, 7, 29)' : 'rgb(241, 245, 255)'}
            gradientBackgroundEnd={isDark ? 'rgb(10, 5, 40)' : 'rgb(248, 244, 255)'}
            firstColor={isDark ? '56, 100, 255' : '147, 197, 253'}
            secondColor={isDark ? '128, 40, 220' : '196, 181, 253'}
            thirdColor={isDark ? '20, 180, 200' : '165, 243, 252'}
            fourthColor={isDark ? '80, 20, 160' : '216, 180, 254'}
            fifthColor={isDark ? '10, 140, 160' : '147, 197, 253'}
            pointerColor={isDark ? '100, 80, 255' : '167, 139, 250'}
            size="70%"
            blendingValue={isDark ? 'hard-light' : 'multiply'}
            containerClassName="!fixed inset-0 transition-colors duration-500"
            interactive={true}
          />

          <Navbar whatsappUrl={WHATSAPP_URL} />

          {/* Content Layers */}
          <div className="relative z-10 w-full">
            {/* ========================================================
                SLIDE 1: HERO (12-Col Editorial + Visual Showcase Collage)
            ======================================================== */}
            <section
              id="slide-1"
              className="min-h-screen relative flex items-center px-6 sm:px-10 pt-24 pb-16 overflow-hidden"
            >
              <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center z-10">
                {/* LEFT: Editorial Typography & CTAs */}
                <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
                  <motion.p
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className={`font-sans text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.32em] mb-5 ${
                      isDark ? 'text-blue-400' : 'text-blue-600'
                    }`}
                  >
                    Fine-Art Photography &amp; 8K Cinema
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.1, ease: 'easeOut' }}
                  >
                    <h1
                      className={`font-sans font-black uppercase tracking-tighter leading-[0.88] text-[56px] sm:text-[80px] xl:text-[96px] m-0 ${
                        isDark ? 'text-white' : 'text-slate-950'
                      }`}
                    >
                      <span className="block">ART</span>
                      <span className="block">CAPTURE</span>
                    </h1>
                    <p
                      className={`font-['Playfair_Display',serif] italic font-normal text-3xl sm:text-4xl md:text-5xl mt-3 mb-6 tracking-tight text-transparent bg-clip-text bg-gradient-to-r ${
                        isDark
                          ? 'from-blue-300 via-purple-300 to-fuchsia-300'
                          : 'from-blue-600 via-purple-600 to-fuchsia-600'
                      }`}
                    >
                      with intention
                    </p>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.25, ease: 'easeOut' }}
                    className={`font-sans text-sm sm:text-base max-w-md leading-relaxed mb-8 ${
                      isDark ? 'text-zinc-300' : 'text-slate-600'
                    }`}
                  >
                    Crafting timeless weddings, editorial portraits, and 8K cinema across Visakhapatnam, Hyderabad &amp; Tirupati.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.35, ease: 'easeOut' }}
                    className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 w-full sm:w-auto"
                  >
                    <button
                      type="button"
                      onClick={() => scrollToSection('slide-4')}
                      className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-blue-600 via-purple-600 to-fuchsia-600 text-white font-semibold text-sm hover:scale-105 hover:shadow-[0_0_24px_rgba(124,58,237,0.4)] transition-all duration-300 flex items-center justify-center whitespace-nowrap"
                    >
                      View Work
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookingModalBranch('Visakhapatnam')}
                      className={`w-full sm:w-auto px-8 py-3.5 rounded-full backdrop-blur-md border font-medium text-sm hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap ${
                        isDark
                          ? 'bg-white/[0.06] border-white/15 text-zinc-200 hover:bg-white/[0.12] hover:text-white'
                          : 'bg-white/85 border-slate-300/80 text-slate-800 hover:bg-white hover:text-slate-950 shadow-sm'
                      }`}
                    >
                      <span>Book Session</span>
                      <ArrowRight size={15} className={isDark ? 'text-zinc-300' : 'text-slate-600'} />
                    </button>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                    className={`mt-10 pt-6 border-t flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs font-medium ${
                      isDark
                        ? 'border-white/10 text-zinc-400'
                        : 'border-slate-200/80 text-slate-500'
                    }`}
                  >
                    <span>500+ Celebrations</span>
                    <span>·</span>
                    <span>8+ Yrs Visual Craft</span>
                    <span>·</span>
                    <span>Hasselblad &amp; 8K Cinema</span>
                  </motion.div>
                </div>

                {/* RIGHT: Staggered Fine-Art Visual Showcase */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
                  className="lg:col-span-6 relative flex items-center justify-center"
                >
                  <div className="relative w-full max-w-[500px] aspect-[4/4.3]">
                    {/* Main Featured Frame */}
                    <div
                      className={`w-[76%] h-[86%] rounded-3xl overflow-hidden border shadow-2xl relative z-10 ${
                        isDark
                          ? 'border-white/15 bg-[#111625]'
                          : 'border-white/90 bg-white shadow-[0_28px_60px_rgba(15,23,42,0.14)]'
                      }`}
                    >
                      <ScrollZoomImage
                        src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85"
                        alt="Art Capture Signature Wedding"
                        className="w-full h-full object-cover"
                        zoomFrom={1}
                        zoomTo={1.12}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                      <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                        <div>
                          <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-blue-300">
                            Featured Story
                          </span>
                          <p className="font-sans font-bold text-base m-0 mt-0.5">
                            Eternal Palace Union
                          </p>
                        </div>
                        <span className="font-mono text-[10px] px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md">
                          8K RAW
                        </span>
                      </div>
                    </div>

                    {/* Top-Right Secondary Editorial Portrait */}
                    <motion.div
                      animate={{ y: [0, -6, 0] }}
                      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                      className={`absolute top-4 right-0 w-[44%] aspect-[3/4] rounded-2xl overflow-hidden border shadow-2xl z-20 ${
                        isDark
                          ? 'border-white/15 bg-[#111625]'
                          : 'border-4 border-white bg-white shadow-[0_20px_45px_rgba(15,23,42,0.16)]'
                      }`}
                    >
                      <ScrollZoomImage
                        src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85"
                        alt="Editorial Portrait"
                        className="w-full h-full object-cover"
                        zoomFrom={1}
                        zoomTo={1.09}
                      />
                    </motion.div>

                    {/* Bottom-Right Floating Films Shortcut Card */}
                    <button
                      type="button"
                      onClick={() => {
                        setWorksTab('films')
                        scrollToSection('slide-4')
                      }}
                      className={`absolute bottom-2 right-2 sm:right-4 z-30 flex items-center gap-3 px-4 py-3 rounded-2xl border backdrop-blur-xl shadow-xl transition-transform hover:scale-105 text-left ${
                        isDark
                          ? 'bg-[#111625]/90 border-white/15 text-white'
                          : 'bg-white/90 border-slate-200/80 text-slate-900'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white flex items-center justify-center shrink-0">
                        <Film size={16} />
                      </div>
                      <div>
                        <span className="block font-sans font-bold text-xs">
                          Watch 8K Films
                        </span>
                        <span
                          className={`block text-[10px] ${
                            isDark ? 'text-zinc-400' : 'text-slate-500'
                          }`}
                        >
                          Explore Cinema &rarr;
                        </span>
                      </div>
                    </button>
                  </div>
                </motion.div>
              </div>
            </section>

            <div className={dividerClass} />

            {/* ========================================================
                SLIDE 2: STUDIOS & FOOTPRINT (Elevated 2nd Slide + LocationMap)
            ======================================================== */}
            <section
              id="slide-2"
              className="py-28 px-6 max-w-7xl mx-auto min-h-screen relative overflow-hidden flex flex-col justify-center"
            >
              <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-center">
                {/* LEFT: Editorial Story & Clean 2x2 Metrics */}
                <motion.div
                  className="lg:col-span-6 flex flex-col space-y-6"
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                >
                  <div>
                    <h2
                      className={`text-5xl md:text-6xl font-sans font-bold mb-5 tracking-tight ${
                        isDark ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      About Art Capture
                    </h2>
                    <h3
                      className={`text-2xl md:text-3xl font-sans font-medium text-transparent bg-clip-text bg-gradient-to-r leading-tight md:leading-[1.3] tracking-tight mb-5 ${
                        isDark ? 'from-blue-400 to-purple-400' : 'from-blue-600 to-purple-600'
                      }`}
                    >
                      Uncompromising commitment to visual excellence across every frame.
                    </h3>
                  </div>

                  <p
                    className={`text-base md:text-lg font-sans leading-relaxed ${
                      isDark ? 'text-zinc-300/90' : 'text-slate-600'
                    }`}
                  >
                    With three permanent production bases and mobile cinema crews, we travel globally to document weddings, high-fashion editorials, and commercial brand narratives.
                  </p>

                  {/* Single-Line Metrics (2x2 on desktop, vertical stack on mobile) */}
                  <div
                    className={`pt-8 border-t grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-10 ${
                      isDark ? 'border-white/10' : 'border-slate-200/80'
                    }`}
                  >
                    {METRICS.map((m, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col items-center sm:items-start text-center sm:text-left group/stat"
                      >
                        <span
                          className={`text-4xl sm:text-5xl font-bold mb-2 tracking-tighter group-hover/stat:scale-105 transition-all ${
                            isDark
                              ? 'text-white group-hover/stat:text-blue-400'
                              : 'text-slate-900 group-hover/stat:text-blue-600'
                          }`}
                        >
                          {m.value}
                        </span>
                        <span
                          className={`text-[10px] uppercase tracking-[0.25em] font-bold leading-relaxed ${
                            isDark ? 'text-zinc-400' : 'text-slate-500'
                          }`}
                        >
                          {m.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* RIGHT: Interactive LocationMap Showcase */}
                <motion.div
                  initial={{ opacity: 0, x: 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.8, ease: 'easeOut', delay: 0.15 }}
                  className="lg:col-span-6 w-full flex flex-col gap-4"
                >
                  {/* Featured Central Studio Map */}
                  <LocationMap
                    location={liveBranches[0].city}
                    subtitle={liveBranches[0].badge}
                    coordinates={liveBranches[0].coordinates}
                    isDark={isDark}
                    featured={true}
                    onClick={() => setActiveBranchModal(liveBranches[0])}
                  />

                  {/* Regional & Destination Studios Side-by-Side */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {liveBranches.slice(1).map((b) => (
                      <LocationMap
                        key={b.city}
                        location={b.city}
                        subtitle={b.badge}
                        coordinates={b.coordinates}
                        isDark={isDark}
                        onClick={() => setActiveBranchModal(b)}
                      />
                    ))}
                  </div>
                </motion.div>
              </div>
            </section>

            <div className={dividerClass} />

            {/* ========================================================
                SLIDE 3: SERVICES (Stacking Cards)
            ======================================================== */}
            <section id="slide-3" className="py-28 px-6 max-w-6xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.6 }}
                className="mb-12"
              >
                <h2
                  className={`text-5xl md:text-6xl font-sans font-bold mb-4 tracking-tight ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  Services
                </h2>
                <p
                  className={`text-lg max-w-xl font-sans ${
                    isDark ? 'text-zinc-400' : 'text-slate-600'
                  }`}
                >
                  Crafted with intentional light and timeless color grading.
                </p>
              </motion.div>

              <StackingCards totalCards={servicesList.length} scaleMultiplier={0.035}>
                {servicesList.map(({ num, darkBg, lightBg, title, description, image, video }, index) => (
                  <StackingCardItem
                    key={num}
                    index={index}
                    topPosition={`${88 + index * 18}px`}
                    className="h-[460px] sm:h-[420px] mb-12 last:mb-0"
                  >
                    <div
                      className={`${
                        isDark
                          ? `${darkBg} shadow-[0_24px_60px_rgba(0,0,0,0.65)] hover:border-white/25`
                          : `${lightBg} shadow-[0_20px_50px_rgba(15,23,42,0.08)] hover:border-slate-300`
                      } backdrop-blur-2xl rounded-3xl p-6 sm:p-10 flex flex-col sm:flex-row items-center gap-6 sm:gap-10 h-full group transition-colors`}
                    >
                      <a
                        href={WHATSAPP_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 flex flex-col justify-center no-underline"
                      >
                        <span
                          className={`font-mono text-xs tracking-widest font-semibold mb-3 ${
                            isDark ? 'text-blue-400' : 'text-blue-600'
                          }`}
                        >
                          {num}
                        </span>
                        <h3
                          className={`font-sans font-bold text-2xl sm:text-3xl mb-3 tracking-tight transition-colors ${
                            isDark
                              ? 'text-white group-hover:text-blue-400'
                              : 'text-slate-900 group-hover:text-blue-600'
                          }`}
                        >
                          {title}
                        </h3>
                        <p
                          className={`text-sm sm:text-base leading-relaxed mb-6 max-w-md ${
                            isDark ? 'text-zinc-400' : 'text-slate-600'
                          }`}
                        >
                          {description}
                        </p>
                        <div
                          className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider ${
                            isDark
                              ? 'text-zinc-300 group-hover:text-white'
                              : 'text-slate-700 group-hover:text-slate-950'
                          }`}
                        >
                          <span>Book Service</span>
                          <ArrowUpRight
                            size={15}
                            className={`group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform ${
                              isDark ? 'text-blue-400' : 'text-blue-600'
                            }`}
                          />
                        </div>
                      </a>

                      <div
                        className={`w-full sm:w-5/12 h-48 sm:h-full rounded-2xl overflow-hidden relative shrink-0 ${
                          isDark ? 'bg-[#0B0E14]' : 'bg-slate-200'
                        }`}
                      >
                        {video ? (
                          <VideoPlayer src={video} poster={image} title={title} />
                        ) : (
                          <img
                            src={image}
                            alt={title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                        )}
                      </div>
                    </div>
                  </StackingCardItem>
                ))}
              </StackingCards>
            </section>

            <div className={dividerClass} />

            {/* ========================================================
                SLIDE 4: OUR WORKS (Separated Photos & Films Tabs)
            ======================================================== */}
            <section id="slide-4" className="py-28 px-6 max-w-7xl mx-auto min-h-screen flex flex-col justify-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.6 }}
                className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6"
              >
                <div>
                  <h2
                    className={`text-5xl md:text-6xl font-sans font-bold mb-4 tracking-tight ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    Our Works
                  </h2>
                  <p
                    className={`text-lg max-w-xl font-sans ${
                      isDark ? 'text-zinc-400' : 'text-slate-600'
                    }`}
                  >
                    Switch between curated still frames and 8K cinema films.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Photos / Films Mode Switcher */}
                  <div
                    className={`inline-flex p-1 rounded-full border ${
                      isDark
                        ? 'bg-[#111625]/80 border-white/10'
                        : 'bg-white/80 border-slate-200'
                    }`}
                  >
                    {[
                      { id: 'photos', label: 'Photos' },
                      { id: 'films', label: 'Films' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setWorksTab(tab.id)}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                          worksTab === tab.id
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-sm'
                            : isDark
                            ? 'text-zinc-400 hover:text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Category Filter Pills (shown in Photos mode) */}
                  {worksTab === 'photos' && (
                    <div className="flex flex-wrap gap-2">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setActiveCategory(cat)}
                          className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 ${
                            activeCategory === cat
                              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-[0_0_15px_rgba(59,130,246,0.35)]'
                              : isDark
                              ? 'bg-[#161B22]/60 border border-white/10 text-zinc-400 hover:text-white hover:border-white/20'
                              : 'bg-white/80 border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>

              {worksTab === 'photos' ? (
                <CardDeckCarousel
                  key={`${activeCategory}-${filteredPortfolio.map((i) => i.id || i.image).join('|')}`}
                  height="640px"
                  cardWidth="min(78vw, 380px)"
                  aspect="3 / 4"
                  scatter={8}
                  background="transparent"
                  ink={isDark ? '#ffffff' : '#0f172a'}
                  ariaLabel="Our Works photo gallery"
                  slides={filteredPortfolio.map((item) => ({
                    image: item.image,
                    title: item.title,
                    caption: `${item.category} · ${item.location} (${item.year})`,
                    alt: item.title,
                  }))}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                  {worksFilms.map((vid) => (
                    <div
                      key={vid.id}
                      className={`rounded-3xl border p-4 backdrop-blur-xl ${
                        isDark
                          ? 'bg-[#111625]/75 border-white/10'
                          : 'bg-white/85 border-slate-200/80 shadow-[0_14px_35px_rgba(15,23,42,0.06)]'
                      }`}
                    >
                      <div
                        className={
                          vid.aspectRatio === '9:16'
                            ? 'aspect-[9/16] max-w-[340px] mx-auto w-full'
                            : vid.aspectRatio === '1:1'
                            ? 'aspect-square max-w-[420px] mx-auto w-full'
                            : 'aspect-video w-full'
                        }
                      >
                        <VideoPlayer src={vid.src} poster={vid.poster} title={vid.title} />
                      </div>
                      <div className="pt-4 px-2 flex items-center justify-between">
                        <div>
                          <h4 className="font-sans font-bold text-base m-0">{vid.title}</h4>
                          <span className={`text-xs ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                            {vid.category}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div className={dividerClass} />

            {/* ========================================================
                CLIENT REVIEWS MARQUEE (View + Leave a Review)
            ======================================================== */}
            <ReviewsMarquee isDark={isDark} />

            <div className={dividerClass} />

            {/* ========================================================
                SLIDE 5: FOUNDER (Prakash — Editorial Spotlight)
            ======================================================== */}
            <section
              id="slide-5"
              className="py-28 px-6 max-w-7xl mx-auto min-h-screen flex flex-col justify-center"
            >
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.7 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center"
              >
                {/* LEFT: Layered Founder Portrait */}
                <div className="lg:col-span-5 relative flex justify-center">
                  <ScrollZoomFrame scaleRange={[0.94, 1, 0.98]} className="relative w-full max-w-[420px]">
                    <div
                      className={`relative rounded-3xl overflow-hidden border backdrop-blur-xl aspect-[4/5] shadow-2xl ${
                        isDark
                          ? 'border-white/15 bg-[#111625]'
                          : 'border-white bg-white shadow-[0_28px_60px_rgba(15,23,42,0.14)]'
                      }`}
                    >
                      <ScrollZoomImage
                        src={studioConfig.founderImage || '/prakash-founder.jpg'}
                        alt="Prakash — Founder of Art Capture"
                        className="w-full h-full object-cover object-top"
                        zoomFrom={1}
                        zoomTo={1.09}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                      <div className="absolute bottom-6 left-6 right-6 text-white">
                        <span className="font-mono text-[10px] font-semibold tracking-[0.25em] text-blue-300 uppercase">
                          Founder &amp; Creative Director
                        </span>
                        <h3 className="font-sans text-2xl sm:text-3xl font-bold text-white mt-1 m-0">
                          Prakash
                        </h3>
                        <p className="text-xs text-zinc-300 mt-0.5 m-0">
                          Art Capture Studio · Est. 2017
                        </p>
                      </div>
                    </div>

                    {/* Floating Craft Badge */}
                    <div
                      className={`hidden sm:flex items-center gap-3 px-4 py-3 rounded-2xl border backdrop-blur-xl shadow-xl absolute -bottom-5 -right-5 z-20 ${
                        isDark
                          ? 'bg-[#111625]/95 border-white/15 text-white'
                          : 'bg-white/95 border-slate-200/80 text-slate-900'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white flex items-center justify-center shrink-0">
                        <Camera size={16} />
                      </div>
                      <div>
                        <span className="block font-sans font-bold text-xs">
                          8+ Years
                        </span>
                        <span className={`block text-[10px] ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                          Lead Eye &amp; Colorist
                        </span>
                      </div>
                    </div>
                  </ScrollZoomFrame>
                </div>

                {/* RIGHT: Editorial Bio & Direct Consultation */}
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <p
                      className={`font-sans text-[11px] font-semibold uppercase tracking-[0.3em] mb-3 ${
                        isDark ? 'text-blue-400' : 'text-blue-600'
                      }`}
                    >
                      The Founder
                    </p>
                    <h2
                      className={`text-4xl sm:text-5xl md:text-6xl font-sans font-bold tracking-tight mb-4 ${
                        isDark ? 'text-white' : 'text-slate-950'
                      }`}
                    >
                      Behind the Lens with Prakash
                    </h2>
                    <h3
                      className={`text-2xl sm:text-3xl font-['Playfair_Display',serif] italic font-normal text-transparent bg-clip-text bg-gradient-to-r leading-snug ${
                        isDark
                          ? 'from-blue-300 via-purple-300 to-fuchsia-300'
                          : 'from-blue-600 via-purple-600 to-fuchsia-600'
                      }`}
                    >
                      &ldquo;{studioConfig.founderQuote || 'Light is the ink; emotion is the story.'}&rdquo;
                    </h3>
                  </div>

                  <div
                    className={`space-y-4 text-base sm:text-lg font-sans leading-relaxed ${
                      isDark ? 'text-zinc-300/90' : 'text-slate-600'
                    }`}
                  >
                    <p>
                      I founded Art Capture with a singular dedication: capture honest, unfiltered moments without forced staging or awkward poses. Every landmark wedding and creative project carries its own visual poetry.
                    </p>
                    <p>
                      With our central production house in Visakhapatnam and hubs in Hyderabad and Tirupati, our team travels globally to craft heirloom films and timeless photographs for discerning families and visionaries.
                    </p>
                  </div>

                  <div
                    className={`pt-6 border-t flex flex-wrap items-center gap-3 ${
                      isDark ? 'border-white/10' : 'border-slate-200/80'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-2 text-xs font-medium px-4 py-2.5 rounded-full border ${
                        isDark
                          ? 'text-zinc-300 bg-[#161B22]/80 border-white/10'
                          : 'text-slate-700 bg-white/85 border-slate-200 shadow-sm'
                      }`}
                    >
                      <Camera size={15} className={isDark ? 'text-blue-400' : 'text-blue-600'} />
                      <span>Fine-Art Weddings</span>
                    </div>
                    <div
                      className={`flex items-center gap-2 text-xs font-medium px-4 py-2.5 rounded-full border ${
                        isDark
                          ? 'text-zinc-300 bg-[#161B22]/80 border-white/10'
                          : 'text-slate-700 bg-white/85 border-slate-200 shadow-sm'
                      }`}
                    >
                      <Film size={15} className={isDark ? 'text-purple-400' : 'text-purple-600'} />
                      <span>8K Cinema &amp; DaVinci Colorist</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 sm:ml-auto">
                      <a
                        href={INSTAGRAM_URL}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold transition-all no-underline ${
                          isDark
                            ? 'bg-white/[0.06] border-white/10 text-zinc-200 hover:border-fuchsia-400/50 hover:text-fuchsia-300'
                            : 'bg-white/85 border-slate-200 text-slate-800 hover:border-fuchsia-400 hover:text-fuchsia-600 shadow-sm'
                        }`}
                      >
                        <InstagramIcon size={14} />
                        <span>@art_capture_</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => setBookingModalBranch('Visakhapatnam')}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-semibold hover:scale-105 transition-transform"
                      >
                        <span>Consult with Prakash</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </section>

            <div className={dividerClass} />

            {/* ========================================================
                SLIDE 6: CONNECT (2-Step Booking Form)
            ======================================================== */}
            <section
              id="slide-6"
              className="py-32 px-6 max-w-7xl mx-auto min-h-screen flex items-center justify-center"
            >
              <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.8 }}
                  className="space-y-6"
                >
                  <h2
                    className={`text-5xl sm:text-6xl md:text-7xl font-sans font-bold tracking-tight leading-tight ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    Want to Capture <br />
                    <span
                      className={`text-transparent bg-clip-text bg-gradient-to-r ${
                        isDark ? 'from-blue-400 to-purple-500' : 'from-blue-600 to-purple-600'
                      }`}
                    >
                      Timeless Memories?
                    </span>
                  </h2>
                  <p
                    className={`text-lg sm:text-xl font-sans max-w-md leading-relaxed ${
                      isDark ? 'text-zinc-300' : 'text-slate-600'
                    }`}
                  >
                    Share your details and preferred studio in two quick steps—our team will reach out to plan your shoot.
                  </p>

                  {/* Direct Phone & Socials Strip */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={PHONE_URL}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold transition-all no-underline ${
                        isDark
                          ? 'bg-white/[0.06] border-white/10 text-zinc-200 hover:border-blue-400/50'
                          : 'bg-white/85 border-slate-200 text-slate-800 hover:border-blue-400 shadow-sm'
                      }`}
                    >
                      <Phone size={14} className={isDark ? 'text-blue-400' : 'text-blue-600'} />
                      <span>+91 97037 60419</span>
                    </a>
                    <a
                      href={INSTAGRAM_URL}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold transition-all no-underline ${
                        isDark
                          ? 'bg-white/[0.06] border-white/10 text-zinc-200 hover:border-fuchsia-400/50'
                          : 'bg-white/85 border-slate-200 text-slate-800 hover:border-fuchsia-400 shadow-sm'
                      }`}
                    >
                      <InstagramIcon size={14} className={isDark ? 'text-fuchsia-400' : 'text-fuchsia-600'} />
                      <span>@art_capture_</span>
                    </a>
                    <a
                      href={YOUTUBE_URL}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold transition-all no-underline ${
                        isDark
                          ? 'bg-white/[0.06] border-white/10 text-zinc-200 hover:border-red-400/50'
                          : 'bg-white/85 border-slate-200 text-slate-800 hover:border-red-400 shadow-sm'
                      }`}
                    >
                      <YoutubeIcon size={14} className="text-red-500" />
                      <span>YouTube</span>
                    </a>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="w-full relative group"
                >
                  <div className="absolute -inset-1 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-3xl blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-1000 -z-10" />
                  <BookingForm isDark={isDark} />
                </motion.div>
              </div>
            </section>

            {/* ========================================================
                FOOTER (footer-16)
            ======================================================== */}
            <Footer16
              isDark={isDark}
              whatsappUrl={WHATSAPP_URL}
              instagramUrl={INSTAGRAM_URL}
              youtubeUrl={YOUTUBE_URL}
              onNavigate={(href) => scrollToSection(href.replace('#', ''))}
            />
          </div>

          {/* Mobile Sticky Quick-Connect Dock (Always accessible on phone view) */}
          <div
            className={`md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] flex items-center gap-2 px-3 py-2 rounded-full border backdrop-blur-2xl shadow-2xl ${
              isDark
                ? 'bg-[#111625]/90 border-white/15 text-white'
                : 'bg-white/90 border-slate-200/90 text-slate-900 shadow-[0_12px_32px_rgba(15,23,42,0.14)]'
            }`}
          >
            <a
              href={PHONE_URL}
              aria-label="Call Art Capture"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors no-underline ${
                isDark ? 'hover:bg-white/10 text-blue-400' : 'hover:bg-slate-100 text-blue-600'
              }`}
            >
              <Phone size={18} />
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp Art Capture"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors no-underline ${
                isDark ? 'hover:bg-white/10 text-emerald-400' : 'hover:bg-slate-100 text-emerald-600'
              }`}
            >
              <WhatsAppIcon size={18} />
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram Art Capture"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors no-underline ${
                isDark ? 'hover:bg-white/10 text-fuchsia-400' : 'hover:bg-slate-100 text-fuchsia-600'
              }`}
            >
              <InstagramIcon size={18} />
            </a>
            <a
              href={YOUTUBE_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube Art Capture"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors no-underline ${
                isDark ? 'hover:bg-white/10 text-red-400' : 'hover:bg-slate-100 text-red-600'
              }`}
            >
              <YoutubeIcon size={18} />
            </a>
          </div>

          {activeBranchModal && (
            <BranchModal
              branch={activeBranchModal}
              onClose={() => setActiveBranchModal(null)}
              onBookSession={(city) => setBookingModalBranch(city)}
            />
          )}

          {loaded && (
            <AnnouncementModal
              onClaimOffer={() => setBookingModalBranch('Visakhapatnam')}
            />
          )}

          {/* Popover 2-Step Booking Modal (triggered from Hero & BranchModal) */}
          <AnimatePresence>
            {bookingModalBranch && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setBookingModalBranch(null)}
                className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0, y: 16 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.95, opacity: 0, y: 16 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-md"
                >
                  <button
                    type="button"
                    onClick={() => setBookingModalBranch(null)}
                    aria-label="Close booking dialog"
                    className={`absolute top-5 right-5 z-20 p-1 bg-transparent border-0 outline-none cursor-pointer transition-colors ${
                      isDark ? 'text-zinc-400 hover:text-white' : 'text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    <X size={20} />
                  </button>
                  <BookingForm
                    key={bookingModalBranch}
                    isDark={isDark}
                    defaultBranch={bookingModalBranch}
                    onClose={() => setBookingModalBranch(null)}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </>
  )
}
