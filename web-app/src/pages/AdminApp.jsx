import { useEffect, useRef, useState } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocsFromServer,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import {
  Calendar,
  Tag,
  Images,
  Layers,
  Star,
  Settings,
  Eye,
  EyeOff,
  Trash2,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  Upload,
  LogOut,
  X,
  RotateCcw,
  Sun,
  Moon,
  Edit3,
  Phone,
  MessageCircle,
  Crop,
  Scissors,
  Play,
  Sparkles,
} from 'lucide-react'
import { auth, db } from '../lib/firebase'
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from '../lib/cloudinary'
import { DEFAULT_REVIEWS } from '../components/ui/reviews-marquee'

const TABS = [
  { key: 'bookings', label: 'Bookings', Icon: Calendar },
  { key: 'offers', label: 'Offers', Icon: Tag },
  { key: 'works', label: 'Works', Icon: Images },
  { key: 'services', label: 'Services', Icon: Layers },
  { key: 'reviews', label: 'Reviews', Icon: Star },
  { key: 'studio', label: 'Studio', Icon: Settings },
]

const BRANCH_FILTERS = ['All', 'Visakhapatnam', 'Hyderabad', 'Tirupati']
const STATUS_FLOW = ['new', 'contacted', 'confirmed', 'completed']
const CATEGORIES = ['Weddings', 'Editorial', 'Cinematography', 'Fashion']
const RATIOS = [
  { key: '16:9', label: '16:9 Landscape' },
  { key: '9:16', label: '9:16 Portrait' },
  { key: '1:1', label: '1:1 Square' },
  { key: 'free', label: 'Original' },
]

const MAX_VIDEO_BYTES = 3 * 1024 * 1024 * 1024 // 3 GB
const CHUNK_THRESHOLD = 90 * 1024 * 1024 // 90 MB
const CHUNK_SIZE = 20 * 1024 * 1024 // 20 MB

function getPreviewImg(url) {
  if (!url) return ''
  if (url.includes('res.cloudinary.com') && url.includes('/video/upload/')) {
    return url
      .replace(/\/video\/upload\/.*?(v\d+\/.*?)\.\w+$/, '/video/upload/so_0,f_jpg,q_auto/$1.jpg')
      .replace(/\.(mp4|mov|m4v|webm)$/i, '.jpg')
  }
  return url
}

function applyCloudinaryEdits(url, mediaType, edits) {
  const clean = (url || '').trim()
  if (!clean || !clean.includes('res.cloudinary.com')) return clean
  const marker = `/${mediaType}/upload/`
  const idx = clean.indexOf(marker)
  if (idx === -1) return clean

  const prefix = clean.slice(0, idx + marker.length)
  let rest = clean.slice(idx + marker.length)
  const versionMatch = rest.match(/(?:^|.*?)(v\d+\/.*)$/)
  if (versionMatch) rest = versionMatch[1]

  const transforms = []
  if (edits.aspectRatio === '16:9') {
    transforms.push(mediaType === 'image' ? 'c_fill,g_auto,ar_16:9' : 'c_fill,ar_16:9')
  } else if (edits.aspectRatio === '9:16') {
    transforms.push(mediaType === 'image' ? 'c_fill,g_auto,ar_9:16' : 'c_fill,ar_9:16')
  } else if (edits.aspectRatio === '1:1') {
    transforms.push(mediaType === 'image' ? 'c_fill,g_auto,ar_1:1' : 'c_fill,ar_1:1')
  }

  if (mediaType === 'video') {
    const start = parseFloat(edits.trimStart || '')
    const end = parseFloat(edits.trimEnd || '')
    if (!Number.isNaN(start) && start >= 0) transforms.push(`so_${start}`)
    if (!Number.isNaN(end) && end > 0 && (Number.isNaN(start) || end > start)) transforms.push(`eo_${end}`)
    if (edits.mute) transforms.push('ac_none')
    if (edits.speed === '0.5') transforms.push('e_accelerate:-50')
    else if (edits.speed === '1.5') transforms.push('e_accelerate:50')
    else if (edits.speed === '2.0') transforms.push('e_accelerate:100')
  }

  if (edits.rotation && Number(edits.rotation) !== 0) {
    transforms.push(`a_${edits.rotation}`)
  }

  if (transforms.length === 0) return `${prefix}${rest}`
  transforms.push(mediaType === 'video' ? 'q_auto:best' : 'q_auto')
  return `${prefix}${transforms.join('/')}/${rest}`
}

async function uploadMediaFile(file, isVideo, onProgress) {
  const type = isVideo ? 'video' : 'image'
  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${type}/upload`

  if (isVideo && file.size > MAX_VIDEO_BYTES) {
    throw new Error('Video exceeds 3 GB maximum limit.')
  }

  if (!isVideo || file.size <= CHUNK_THRESHOLD) {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
    const res = await fetch(endpoint, { method: 'POST', body: formData })
    const data = await res.json()
    if (!res.ok || !data.secure_url) throw new Error(data.error?.message || 'Upload failed')
    return data.secure_url
  }

  // Chunked upload for large 90MB – 3GB videos
  const uniqueId = `ac_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  let offset = 0
  let finalUrl = ''

  while (offset < file.size) {
    const end = Math.min(offset + CHUNK_SIZE, file.size)
    const chunk = file.slice(offset, end)
    const formData = new FormData()
    formData.append('file', chunk)
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'X-Unique-Upload-Id': uniqueId,
        'Content-Range': `bytes ${offset}-${end - 1}/${file.size}`,
      },
      body: formData,
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error?.message || 'Chunk upload failed')
    if (data.secure_url) finalUrl = data.secure_url
    offset = end
    onProgress?.(Math.round((offset / file.size) * 100))
  }

  if (!finalUrl) throw new Error('Large video upload failed.')
  return finalUrl
}

export default function AdminApp() {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [showSplash, setShowSplash] = useState(false)
  const [dark, setDark] = useState(() => localStorage.getItem('@artcapture_theme') !== 'light')
  const [tab, setTab] = useState('bookings')

  // Login state
  const [email, setEmail] = useState(() => localStorage.getItem('@artcapture_last_email') || '')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loginBusy, setLoginBusy] = useState(false)
  const [loginErr, setLoginErr] = useState('')

  // Data state
  const [bookings, setBookings] = useState([])
  const [branchFilter, setBranchFilter] = useState('All')
  const [works, setWorks] = useState([])
  const [services, setServices] = useState([])
  const [reviews, setReviews] = useState([])
  const [binItems, setBinItems] = useState([])
  const [binOpen, setBinOpen] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [justSynced, setJustSynced] = useState(false)

  // Offer state (matches config/announcement)
  const [offer, setOffer] = useState({
    active: true,
    badge: 'Christmas Offer',
    title: 'Christmas Special Shoot',
    subtitle: '10 Edited High-Res Photos · Studio Session',
    imageUrl: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=1000&q=85',
    originalPrice: '₹8,500',
    offerPrice: '₹5,000',
    note: 'Limited holiday slots available across Visakhapatnam, Hyderabad & Tirupati.',
    ctaText: 'Claim Offer',
  })
  const [offerRatio, setOfferRatio] = useState('16:9')
  const [offerUploading, setOfferUploading] = useState(false)

  // Studio state (matches config/studio)
  const [studio, setStudio] = useState({
    phone: '+91 97037 60419',
    instagramUrl: 'https://www.instagram.com/art_capture_?dmpr=amJyZnppc3h1OGpy',
    youtubeUrl: 'https://youtube.com/@artcapture1948?feature=shared',
    founderQuote: 'Light is the ink; emotion is the story.',
    founderImage: '',
    vizagAddress: '5-5-38/9, near Prince Guest House, Karthikeya Enclave, Balayya Sastri Layout, Seethammadara, Visakhapatnam, Andhra Pradesh 530013',
    hydAddress: 'Miyapur, Hyderabad, Telangana',
    tirupatiAddress: 'Brahim Patnam, Tirupati, Andhra Pradesh',
  })
  const [founderUploading, setFounderUploading] = useState(false)

  // Works form
  const [wEditId, setWEditId] = useState(null)
  const [wType, setWType] = useState('photo')
  const [wTitle, setWTitle] = useState('')
  const [wCat, setWCat] = useState(CATEGORIES[0])
  const [wLoc, setWLoc] = useState('Visakhapatnam Studio')
  const [wRatio, setWRatio] = useState('9:16')
  const [wUrl, setWUrl] = useState('')
  const [wPoster, setWPoster] = useState('')
  const [wUploading, setWUploading] = useState(false)
  const [uploadPct, setUploadPct] = useState(0)

  // Services form
  const [sEditId, setSEditId] = useState(null)
  const [sTitle, setSTitle] = useState('')
  const [sDesc, setSDesc] = useState('')
  const [sImg, setSImg] = useState('')
  const [sVid, setSVid] = useState('')
  const [sRatio, setSRatio] = useState('16:9')
  const [sUploading, setSUploading] = useState(false)

  // Media Editor Modal state
  const [editor, setEditor] = useState({
    open: false,
    target: 'work', // 'work' | 'service-img' | 'service-vid'
    mediaType: 'image',
    url: '',
    aspectRatio: '16:9',
    trimStart: '',
    trimEnd: '',
    mute: false,
    rotation: 0,
    speed: '1.0',
  })

  // FloatingNav indicator measurement
  const navRef = useRef(null)
  const itemRefs = useRef({})
  const [fabLeft, setFabLeft] = useState(0)

  useEffect(() => {
    localStorage.setItem('@artcapture_theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setAuthReady(true)
    })
    return () => unsub()
  }, [])

  useEffect(() => {
    if (!user) return
    const u1 = onSnapshot(query(collection(db, 'bookings'), orderBy('createdAt', 'desc')), (s) =>
      setBookings(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    )
    const u2 = onSnapshot(query(collection(db, 'works'), orderBy('order', 'asc')), (s) =>
      setWorks(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    )
    const u3 = onSnapshot(query(collection(db, 'services'), orderBy('order', 'asc')), (s) =>
      setServices(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    )
    const u4 = onSnapshot(query(collection(db, 'reviews'), orderBy('createdAt', 'desc')), (s) =>
      setReviews(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    )
    const u5 = onSnapshot(query(collection(db, 'recycle_bin'), orderBy('deletedAt', 'desc')), (s) =>
      setBinItems(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    )
    const u6 = onSnapshot(doc(db, 'config', 'announcement'), (s) => {
      if (s.exists()) setOffer((p) => ({ ...p, ...s.data() }))
    })
    const u7 = onSnapshot(doc(db, 'config', 'studio'), (s) => {
      if (s.exists()) setStudio((p) => ({ ...p, ...s.data() }))
    })
    return () => {
      u1()
      u2()
      u3()
      u4()
      u5()
      u6()
      u7()
    }
  }, [user])

  useEffect(() => {
    const updateFab = () => {
      const btn = itemRefs.current[tab]
      const nav = navRef.current
      if (!btn || !nav) return
      const br = btn.getBoundingClientRect()
      const nr = nav.getBoundingClientRect()
      setFabLeft(br.left - nr.left + br.width / 2 - 28)
    }
    updateFab()
    window.addEventListener('resize', updateFab)
    return () => window.removeEventListener('resize', updateFab)
  }, [tab, user, showSplash])

  const moveToBin = async (source, item, title, subtitle, previewUrl) => {
    await addDoc(collection(db, 'recycle_bin'), {
      source,
      originalId: item.id,
      title,
      subtitle,
      mediaType: item.mediaType || (item.video ? 'film' : 'photo'),
      previewUrl: previewUrl || '',
      payload: item,
      deletedAt: serverTimestamp(),
    })
    await deleteDoc(doc(db, source, item.id))
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || !password) return
    setLoginErr('')
    setLoginBusy(true)
    try {
      await signInWithEmailAndPassword(auth, trimmed, password)
      localStorage.setItem('@artcapture_last_email', trimmed)
      setShowSplash(true)
      setTimeout(() => setShowSplash(false), 950)
    } catch (err) {
      setLoginErr(err.message || 'Sign in failed')
    } finally {
      setLoginBusy(false)
    }
  }

  const handleRelaySync = async () => {
    if (syncing) return
    setSyncing(true)
    setJustSynced(false)
    try {
      await Promise.all([
        getDocsFromServer(collection(db, 'works')),
        getDocsFromServer(collection(db, 'services')),
        getDocsFromServer(collection(db, 'studio')),
      ])
      setJustSynced(true)
      setTimeout(() => setJustSynced(false), 1800)
    } finally {
      setSyncing(false)
    }
  }

  const handleWorkFile = async (e, kind) => {
    const file = e.target.files?.[0]
    if (!file) return
    setWUploading(true)
    setUploadPct(0)
    try {
      const url = await uploadMediaFile(file, kind === 'video', setUploadPct)
      const finalUrl =
        kind === 'image' && wRatio !== 'free'
          ? applyCloudinaryEdits(url, 'image', { aspectRatio: wRatio })
          : url
      if (kind === 'video') setWUrl(finalUrl)
      else if (wType === 'film') setWPoster(finalUrl)
      else setWUrl(finalUrl)
    } catch (err) {
      alert(err.message)
    } finally {
      setWUploading(false)
      setUploadPct(0)
    }
  }

  const handleServiceFile = async (e, kind) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSUploading(true)
    try {
      const url = await uploadMediaFile(file, kind === 'video')
      if (kind === 'image') {
        setSImg(sRatio !== 'free' ? applyCloudinaryEdits(url, 'image', { aspectRatio: sRatio }) : url)
      } else {
        setSVid(url)
      }
    } catch (err) {
      alert(err.message)
    } finally {
      setSUploading(false)
    }
  }

  const saveWork = async (e) => {
    e.preventDefault()
    if (!wTitle.trim() || !wUrl.trim()) return alert('Enter title and upload media')
    const payload = {
      mediaType: wType,
      title: wTitle.trim(),
      category: wCat,
      location: wLoc.trim() || 'Visakhapatnam Studio',
      imageUrl: wType === 'photo' ? wUrl.trim() : wPoster.trim() || wUrl.trim(),
      videoUrl: wType === 'film' ? wUrl.trim() : '',
      aspectRatio: wRatio,
      year: String(new Date().getFullYear()),
    }
    if (wEditId) {
      await updateDoc(doc(db, 'works', wEditId), { ...payload, updatedAt: serverTimestamp() })
    } else {
      await addDoc(collection(db, 'works'), { ...payload, order: works.length, createdAt: serverTimestamp() })
    }
    setWEditId(null)
    setWTitle('')
    setWUrl('')
    setWPoster('')
  }

  const saveService = async (e) => {
    e.preventDefault()
    if (!sTitle.trim() || !sImg.trim()) return alert('Enter service title and cover photo')
    if (sEditId) {
      await updateDoc(doc(db, 'services', sEditId), {
        title: sTitle.trim(),
        description: sDesc.trim() || 'Crafted with intentional light.',
        image: sImg.trim(),
        video: sVid.trim(),
        aspectRatio: sRatio,
        updatedAt: serverTimestamp(),
      })
    } else {
      const idx = services.length
      await setDoc(doc(db, 'services', `srv-${Date.now()}`), {
        num: String(idx + 1).padStart(2, '0'),
        title: sTitle.trim(),
        description: sDesc.trim() || 'Crafted with intentional light.',
        image: sImg.trim(),
        video: sVid.trim(),
        aspectRatio: sRatio,
        order: idx,
        updatedAt: serverTimestamp(),
      })
    }
    setSEditId(null)
    setSTitle('')
    setSDesc('')
    setSImg('')
    setSVid('')
  }

  const moveOrder = async (colName, list, index, dir) => {
    const target = index + dir
    if (target < 0 || target >= list.length) return
    const copy = [...list]
    const [item] = copy.splice(index, 1)
    copy.splice(target, 0, item)
    const batch = writeBatch(db)
    copy.forEach((entry, idx) => {
      const patch = colName === 'services' ? { order: idx, num: String(idx + 1).padStart(2, '0') } : { order: idx }
      batch.update(doc(db, colName, entry.id), patch)
    })
    await batch.commit()
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#07090E] flex items-center justify-center text-white">
        Loading...
      </div>
    )
  }

  // Exact Login Screen Clone
  if (!user) {
    return (
      <div className="min-h-screen bg-[#07090E] text-slate-100 flex items-center justify-center p-7">
        <form onSubmit={handleLogin} className="w-full max-w-[380px]">
          <div className="flex flex-col items-center mb-9">
            <img src="/camera-icon.png" alt="Art Capture" className="w-[68px] h-12 object-contain mb-4" />
            <h1 className="text-[26px] font-bold tracking-tight text-slate-50">Art Capture</h1>
            <p className="text-sm text-[#7C879B] mt-1.5">Sign in to manage your studio</p>
          </div>

          {loginErr && (
            <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl p-3 mb-4">
              {loginErr}
            </div>
          )}

          <label className="block text-xs font-semibold text-[#7C879B] mb-1.5 ml-0.5">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="founder@artcapture.in"
            className="w-full h-[50px] rounded-xl bg-[#10141D] border border-[#1E2533] px-3.5 text-[15px] text-slate-50 outline-none focus:border-teal-500 mb-3.5"
          />

          <label className="block text-xs font-semibold text-[#7C879B] mb-1.5 ml-0.5">Password</label>
          <div className="flex items-center h-[50px] rounded-xl bg-[#10141D] border border-[#1E2533] px-3.5">
            <input
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="off"
              className="flex-1 bg-transparent text-[15px] text-slate-50 outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="text-[#7C879B] hover:text-white p-1.5"
            >
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loginBusy}
            className="w-full h-[50px] rounded-xl bg-slate-50 text-slate-950 font-bold text-[15px] mt-6 hover:bg-slate-200 transition"
          >
            {loginBusy ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    )
  }

  // Exact Entrance Splash Clone
  if (showSplash) {
    return (
      <div
        onClick={() => setShowSplash(false)}
        className="min-h-screen bg-[#07090E] flex flex-col items-center justify-center cursor-pointer animate-fadeIn"
      >
        <img src="/camera-icon.png" alt="Art Capture" className="w-[82px] h-[58px] object-contain mb-4" />
        <span className="text-base font-bold text-slate-50 tracking-[0.3em]">ART CAPTURE</span>
      </div>
    )
  }

  const bgClass = dark ? 'bg-[#05161A] text-[#F0F9FA]' : 'bg-[#EFF6F7] text-[#05161A]'
  const cardClass = dark
    ? 'bg-[#072E33] border border-[#6DA5C0]/25'
    : 'bg-white border border-[#CFE3E6]'
  const inputClass = dark
    ? 'bg-[#05161A] border border-[#6DA5C0]/30 text-white'
    : 'bg-[#F4FAFB] border border-[#CFE3E6] text-[#05161A]'

  const filteredBookings =
    branchFilter === 'All' ? bookings : bookings.filter((b) => b.branch === branchFilter)
  const filteredWorks = works.filter((w) => w.mediaType === wType)
  const activeTabObj = TABS.find((t) => t.key === tab) || TABS[0]

  return (
    <div className={`min-h-screen pb-32 transition-colors ${bgClass}`}>
      {/* Studio Header: Logo + Global Recycle Bin + Relay Sync + Cinematic Theme Switcher */}
      <header
        className={`sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b ${
          dark ? 'bg-[#041215]/95 border-[#6DA5C0]/20' : 'bg-white/95 border-[#CFE3E6]'
        } backdrop-blur-md`}
      >
        <div className="flex items-center gap-2.5">
          <img src="/camera-icon.png" alt="Logo" className="w-[34px] h-6 object-contain" />
          <div>
            <div className="text-[15px] font-black tracking-[0.12em]">ART CAPTURE</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className={`text-[9px] font-bold tracking-wider ${dark ? 'text-[#6DA5C0]' : 'text-[#294D61]'}`}>
                LIVE SYNC · {tab.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Global Recycle Bin */}
          <button
            onClick={() => setBinOpen(true)}
            className={`relative w-9 h-9 rounded-full flex items-center justify-center border ${
              dark ? 'bg-[#072E33] border-[#81D8D0]/35 text-[#81D8D0]' : 'bg-[#E0F2F3] border-[#9ECAD0] text-[#0C7075]'
            }`}
          >
            <Trash2 size={16} />
            {binItems.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-extrabold flex items-center justify-center">
                {binItems.length > 99 ? '99+' : binItems.length}
              </span>
            )}
          </button>

          {/* Relay Sync */}
          <button
            onClick={handleRelaySync}
            className={`h-9 px-3 rounded-full flex items-center gap-1.5 text-[11px] font-extrabold border ${
              dark ? 'bg-[#072E33] border-[#81D8D0]/35 text-[#F0F9FA]' : 'bg-[#E0F2F3] border-[#9ECAD0] text-[#05161A]'
            }`}
          >
            <span className="relative flex h-2.5 w-2.5 items-center justify-center">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  syncing ? 'bg-amber-400' : justSynced ? 'bg-emerald-400' : 'bg-[#0ABAB5]'
                }`}
              />
              {syncing ? (
                <RefreshCw size={11} className="animate-spin text-amber-400" />
              ) : (
                <span
                  className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                    justSynced ? 'bg-emerald-400' : 'bg-[#0ABAB5]'
                  }`}
                />
              )}
            </span>
            <span>{syncing ? 'Syncing' : justSynced ? 'Synced' : 'Relay'}</span>
          </button>

          {/* Cinematic Sun/Moon Pill Toggle */}
          <button
            onClick={() => setDark((d) => !d)}
            className={`relative w-16 h-9 rounded-full border p-0.5 transition-colors ${
              dark ? 'bg-[#072E33] border-[#81D8D0]/40' : 'bg-[#E0F2F3] border-[#9ECAD0]'
            }`}
          >
            <div className="flex justify-between items-center px-2 h-full">
              <Sun size={12} className={dark ? 'text-[#294D61]' : 'text-amber-600'} />
              <Moon size={12} className={dark ? 'text-[#81D8D0]' : 'text-[#6DA5C0]'} />
            </div>
            <span
              className={`absolute top-0.5 w-[30px] h-[30px] rounded-full shadow-md flex items-center justify-center transition-transform duration-300 ${
                dark ? 'translate-x-7 bg-[#0C7075] text-white' : 'translate-x-0 bg-white text-amber-600'
              }`}
            >
              {dark ? <Moon size={14} /> : <Sun size={14} />}
            </span>
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto p-4 space-y-4">
        {/* BOOKINGS */}
        {tab === 'bookings' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {BRANCH_FILTERS.map((b) => (
                <button
                  key={b}
                  onClick={() => setBranchFilter(b)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                    branchFilter === b ? 'bg-blue-600 text-white border-blue-600' : cardClass
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>

            {filteredBookings.map((b) => {
              const cleanPhone = (b.phone || '').replace(/[^0-9]/g, '')
              const waMsg = encodeURIComponent(
                `Hello ${b.name}, this is Art Capture Studio (${b.branch}) regarding your ${b.shootType} inquiry.`
              )
              return (
                <div key={b.id} className={`rounded-2xl p-4 ${cardClass}`}>
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-bold text-base">{b.name}</h3>
                      <p className="text-xs opacity-75">
                        {b.branch} · {b.eventDate || 'TBD'}
                      </p>
                    </div>
                    <button
                      onClick={async () => {
                        const idx = STATUS_FLOW.indexOf((b.status || 'new').toLowerCase())
                        await updateDoc(doc(db, 'bookings', b.id), {
                          status: STATUS_FLOW[(idx + 1) % STATUS_FLOW.length],
                        })
                      }}
                      className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase bg-[#0C7075]/25 text-[#81D8D0] border border-[#81D8D0]/30"
                    >
                      {b.status || 'new'}
                    </button>
                  </div>
                  <div className="text-sm font-semibold mt-2 text-blue-400">{b.shootType}</div>
                  {b.notes && <p className="text-xs mt-1.5 opacity-80">{b.notes}</p>}
                  <div className="flex items-center gap-2 mt-3">
                    <a
                      href={`tel:${(b.phone || '').replace(/\s+/g, '')}`}
                      className="flex-1 py-2 rounded-xl text-xs font-bold bg-blue-600/15 text-blue-400 flex items-center justify-center gap-1.5"
                    >
                      <Phone size={14} /> {b.phone}
                    </a>
                    <a
                      href={`https://wa.me/${cleanPhone}?text=${waMsg}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 py-2 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-400 flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle size={14} /> WhatsApp
                    </a>
                    <button
                      onClick={() => moveToBin('bookings', b, b.name, `${b.shootType} · ${b.branch}`)}
                      className="p-2 text-red-400"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* OFFERS (Matches OffersScreen.tsx -> config/announcement) */}
        {tab === 'offers' && (
          <div className={`rounded-2xl p-4 space-y-3 ${cardClass}`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-base">Popup Announcement</div>
                <div className="text-xs opacity-70">Show offer when website opens</div>
              </div>
              <input
                type="checkbox"
                checked={offer.active}
                onChange={(e) => setOffer({ ...offer, active: e.target.checked })}
                className="w-5 h-5"
              />
            </div>

            {offer.imageUrl && (
              <img
                src={offer.imageUrl}
                alt="Offer Poster"
                className="w-full h-44 object-cover rounded-xl bg-black/20"
              />
            )}

            <div className="flex flex-wrap gap-1.5">
              {RATIOS.map((r) => (
                <button
                  type="button"
                  key={r.key}
                  onClick={() => setOfferRatio(r.key)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                    offerRatio === r.key ? 'bg-[#0F969C] text-white' : 'bg-black/20'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <label className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0C7075]/20 border border-[#0F969C]/40 cursor-pointer text-xs font-bold">
              <Images size={16} />
              <span>{offerUploading ? 'Uploading Poster...' : 'Pick Pamphlet / Poster from Gallery'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setOfferUploading(true)
                  try {
                    const url = await uploadMediaFile(file, false)
                    const finalUrl =
                      offerRatio !== 'free'
                        ? applyCloudinaryEdits(url, 'image', { aspectRatio: offerRatio })
                        : url
                    setOffer((p) => ({ ...p, imageUrl: finalUrl }))
                  } catch (err) {
                    alert(err.message)
                  } finally {
                    setOfferUploading(false)
                  }
                }}
              />
            </label>

            <div>
              <label className="text-[11px] font-bold opacity-70">Badge</label>
              <input
                className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                value={offer.badge || ''}
                onChange={(e) => setOffer({ ...offer, badge: e.target.value })}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold opacity-70">Offer Title</label>
              <input
                className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                value={offer.title || ''}
                onChange={(e) => setOffer({ ...offer, title: e.target.value })}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold opacity-70">Package Details</label>
              <input
                className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                value={offer.subtitle || ''}
                onChange={(e) => setOffer({ ...offer, subtitle: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold opacity-70">Original Price (Strike-off)</label>
                <input
                  className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                  value={offer.originalPrice || ''}
                  onChange={(e) => setOffer({ ...offer, originalPrice: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold opacity-70">Offer Price</label>
                <input
                  className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                  value={offer.offerPrice || ''}
                  onChange={(e) => setOffer({ ...offer, offerPrice: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold opacity-70">Poster Image URL</label>
              <input
                className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                placeholder="Paste image URL or upload above"
                value={offer.imageUrl || ''}
                onChange={(e) => setOffer({ ...offer, imageUrl: e.target.value })}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold opacity-70">Note</label>
              <textarea
                className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                rows={3}
                value={offer.note || ''}
                onChange={(e) => setOffer({ ...offer, note: e.target.value })}
              />
            </div>

            <button
              onClick={async () => {
                await setDoc(doc(db, 'config', 'announcement'), offer, { merge: true })
                alert('Website announcement popup has been updated!')
              }}
              className="w-full py-3 rounded-full bg-[#0C7075] text-white font-bold text-sm"
            >
              Publish Announcement
            </button>
          </div>
        )}

        {/* WORKS */}
        {tab === 'works' && (
          <div className="space-y-4">
            <div className="flex gap-2.5">
              {['photo', 'film'].map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setWType(t)
                    setWEditId(null)
                    setWUrl('')
                    setWPoster('')
                    setWRatio(t === 'film' ? '16:9' : '9:16')
                  }}
                  className={`flex-1 py-2.5 rounded-full text-xs font-bold border ${
                    wType === t ? 'bg-[#0C7075] text-white border-[#0C7075]' : cardClass
                  }`}
                >
                  {t === 'photo' ? 'Photos' : 'Films (Videos)'}
                </button>
              ))}
            </div>

            <form onSubmit={saveWork} className={`rounded-2xl p-4 space-y-3 ${cardClass}`}>
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-base">
                  {wEditId ? `Edit ${wType === 'photo' ? 'Photo' : 'Film'}` : `Add New ${wType === 'photo' ? 'Photo' : '8K Film'}`}
                </h3>
                {wEditId && (
                  <button
                    type="button"
                    onClick={() => {
                      setWEditId(null)
                      setWTitle('')
                      setWUrl('')
                      setWPoster('')
                    }}
                    className="text-xs text-red-400 font-bold"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {RATIOS.map((r) => (
                  <button
                    type="button"
                    key={r.key}
                    onClick={() => setWRatio(r.key)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                      wRatio === r.key ? 'bg-[#0F969C] text-white' : 'bg-black/20'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <label className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0C7075]/20 border border-[#0F969C]/40 cursor-pointer text-xs font-bold">
                <Upload size={16} />
                <span>
                  {wUploading
                    ? uploadPct > 0
                      ? `Uploading ${uploadPct}%...`
                      : 'Uploading...'
                    : `Pick ${wType === 'photo' ? 'Photo' : 'Video'} (${wRatio === 'free' ? 'Original' : wRatio})`}
                </span>
                <input
                  type="file"
                  accept={wType === 'photo' ? 'image/*' : 'video/*'}
                  className="hidden"
                  onChange={(e) => handleWorkFile(e, wType === 'film' ? 'video' : 'image')}
                />
              </label>

              {wUrl && (
                <>
                  <div className="relative w-full h-44 rounded-xl overflow-hidden bg-black">
                    <img
                      src={getPreviewImg(wType === 'film' ? wPoster || wUrl : wUrl)}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    {wType === 'film' && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-black/60 flex items-center justify-center text-white">
                          <Play size={18} />
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setEditor({
                        open: true,
                        target: 'work',
                        mediaType: wType === 'film' ? 'video' : 'image',
                        url: wUrl,
                        aspectRatio: wRatio,
                        trimStart: '',
                        trimEnd: '',
                        mute: false,
                        rotation: 0,
                        speed: '1.0',
                      })
                    }
                    className="w-full py-2.5 rounded-xl bg-black/20 border border-white/15 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Crop size={15} />
                    {wType === 'film' ? 'Crop Video (16:9 / 9:16), Trim, Mute & Rotate' : 'Crop / Rotate Photo'}
                  </button>
                </>
              )}

              <input
                className={`w-full rounded-xl p-2.5 text-sm ${inputClass}`}
                placeholder="Title (e.g. Eternal Palace Union)"
                value={wTitle}
                onChange={(e) => setWTitle(e.target.value)}
              />

              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setWCat(c)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      wCat === c ? 'bg-blue-600 text-white' : 'bg-black/20'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <input
                className={`w-full rounded-xl p-2.5 text-sm ${inputClass}`}
                placeholder="Location"
                value={wLoc}
                onChange={(e) => setWLoc(e.target.value)}
              />

              <input
                className={`w-full rounded-xl p-2.5 text-sm ${inputClass}`}
                placeholder={wType === 'photo' ? 'Image URL' : 'MP4 Video URL'}
                value={wUrl}
                onChange={(e) => setWUrl(e.target.value)}
              />

              {wType === 'film' && (
                <label className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-black/20 cursor-pointer text-xs font-semibold">
                  <Images size={15} />
                  <span>{wPoster ? 'Thumbnail Uploaded' : 'Pick Video Thumbnail (Optional)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleWorkFile(e, 'image')}
                  />
                </label>
              )}

              <button type="submit" className="w-full py-3 rounded-full bg-[#0C7075] text-white font-bold text-sm">
                {wEditId ? 'Save Changes' : 'Publish to Website'}
              </button>
            </form>

            {filteredWorks.map((item, idx) => (
              <div key={item.id} className={`rounded-2xl p-2.5 flex items-center gap-3 ${cardClass}`}>
                <img
                  src={getPreviewImg(item.imageUrl || item.videoUrl)}
                  alt={item.title}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-800"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm truncate">{item.title}</div>
                  <div className="text-[11px] opacity-75">
                    {item.category} · {item.aspectRatio || '16:9'} · {item.location}
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  <button
                    onClick={() => {
                      setWEditId(item.id)
                      setWTitle(item.title)
                      setWCat(item.category)
                      setWLoc(item.location || 'Visakhapatnam Studio')
                      setWRatio(item.aspectRatio || '16:9')
                      setWUrl(item.mediaType === 'film' ? item.videoUrl : item.imageUrl)
                      setWPoster(item.imageUrl || '')
                    }}
                    className="p-1.5 text-teal-400"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button onClick={() => moveOrder('works', filteredWorks, idx, -1)} className="p-1">
                    <ChevronUp size={16} />
                  </button>
                  <button onClick={() => moveOrder('works', filteredWorks, idx, 1)} className="p-1">
                    <ChevronDown size={16} />
                  </button>
                  <button
                    onClick={() =>
                      moveToBin('works', item, item.title, item.category, getPreviewImg(item.imageUrl || item.videoUrl))
                    }
                    className="p-1.5 text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SERVICES */}
        {tab === 'services' && (
          <div className="space-y-4">
            <form onSubmit={saveService} className={`rounded-2xl p-4 space-y-3 ${cardClass}`}>
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-base">{sEditId ? 'Edit Service Card' : 'Add Service Card'}</h3>
                {sEditId && (
                  <button
                    type="button"
                    onClick={() => {
                      setSEditId(null)
                      setSTitle('')
                      setSDesc('')
                      setSImg('')
                      setSVid('')
                    }}
                    className="text-xs text-red-400 font-bold"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {RATIOS.map((r) => (
                  <button
                    type="button"
                    key={r.key}
                    onClick={() => setSRatio(r.key)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                      sRatio === r.key ? 'bg-[#0F969C] text-white' : 'bg-black/20'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <input
                className={`w-full rounded-xl p-2.5 text-sm ${inputClass}`}
                placeholder="Service Title"
                value={sTitle}
                onChange={(e) => setSTitle(e.target.value)}
              />
              <textarea
                className={`w-full rounded-xl p-2.5 text-sm ${inputClass}`}
                placeholder="Short 1-line description"
                rows={2}
                value={sDesc}
                onChange={(e) => setSDesc(e.target.value)}
              />

              <div className="flex gap-2">
                <label className="flex-1 py-2.5 rounded-xl bg-[#0C7075]/20 border border-[#0F969C]/40 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
                  <Images size={15} />
                  <span>{sUploading ? 'Uploading...' : sImg ? 'Change Photo' : 'Pick Photo'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleServiceFile(e, 'image')} />
                </label>
                <label className="flex-1 py-2.5 rounded-xl bg-[#0C7075]/20 border border-[#0F969C]/40 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload size={15} />
                  <span>{sVid ? 'Change Video' : 'Pick Video (Opt.)'}</span>
                  <input type="file" accept="video/*" className="hidden" onChange={(e) => handleServiceFile(e, 'video')} />
                </label>
              </div>

              {sImg && (
                <img src={sImg} alt="Service Preview" className="w-full h-36 object-cover rounded-xl bg-black/20" />
              )}
              <input
                className={`w-full rounded-xl p-2.5 text-sm ${inputClass}`}
                placeholder="Cover Photo URL"
                value={sImg}
                onChange={(e) => setSImg(e.target.value)}
              />
              <input
                className={`w-full rounded-xl p-2.5 text-sm ${inputClass}`}
                placeholder="Optional Video URL"
                value={sVid}
                onChange={(e) => setSVid(e.target.value)}
              />

              {(sImg || sVid) && (
                <div className="flex gap-2">
                  {sImg && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditor({
                          open: true,
                          target: 'service-img',
                          mediaType: 'image',
                          url: sImg,
                          aspectRatio: sRatio,
                          trimStart: '',
                          trimEnd: '',
                          mute: false,
                          rotation: 0,
                          speed: '1.0',
                        })
                      }
                      className="flex-1 py-2 rounded-xl bg-black/20 text-xs font-bold flex items-center justify-center gap-1"
                    >
                      <Crop size={14} /> Edit Photo
                    </button>
                  )}
                  {sVid && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditor({
                          open: true,
                          target: 'service-vid',
                          mediaType: 'video',
                          url: sVid,
                          aspectRatio: sRatio,
                          trimStart: '',
                          trimEnd: '',
                          mute: false,
                          rotation: 0,
                          speed: '1.0',
                        })
                      }
                      className="flex-1 py-2 rounded-xl bg-black/20 text-xs font-bold flex items-center justify-center gap-1"
                    >
                      <Scissors size={14} /> Crop / Trim Video
                    </button>
                  )}
                </div>
              )}

              <button type="submit" className="w-full py-3 rounded-full bg-[#0C7075] text-white font-bold text-sm">
                {sEditId ? 'Save Changes' : 'Add Service'}
              </button>
            </form>

            {services.map((srv, idx) => (
              <div key={srv.id} className={`rounded-2xl p-2.5 flex items-center gap-3 ${cardClass}`}>
                <img src={srv.image} alt={srv.title} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-extrabold text-teal-400">
                    {String(idx + 1).padStart(2, '0')} {srv.video ? '· Video + Photo' : '· Photo'} · {srv.aspectRatio || '16:9'}
                  </div>
                  <div className="font-bold text-sm truncate">{srv.title}</div>
                  <div className="text-[11px] opacity-75 truncate">{srv.description}</div>
                </div>
                <div className="flex items-center gap-0.5">
                  <button
                    onClick={() => {
                      setSEditId(srv.id)
                      setSTitle(srv.title)
                      setSDesc(srv.description)
                      setSImg(srv.image)
                      setSVid(srv.video || '')
                      setSRatio(srv.aspectRatio || '16:9')
                    }}
                    className="p-1.5 text-teal-400"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button onClick={() => moveOrder('services', services, idx, -1)} className="p-1">
                    <ChevronUp size={16} />
                  </button>
                  <button onClick={() => moveOrder('services', services, idx, 1)} className="p-1">
                    <ChevronDown size={16} />
                  </button>
                  <button
                    onClick={() => moveToBin('services', srv, srv.title, 'Service Card', srv.image)}
                    className="p-1.5 text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* REVIEWS */}
        {tab === 'reviews' && (
          <div className="space-y-4">
            {reviews.length > 0 && (
              <div className="space-y-3">
                <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-70">
                  Live Client Reviews ({reviews.length})
                </div>
                {reviews.map((r) => (
                  <div key={r.id} className={`rounded-2xl p-4 ${cardClass}`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-bold text-sm">{r.name}</div>
                        <div className="text-xs opacity-75">{r.shootType}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {Array.from({ length: r.rating || 5 }).map((_, i) => (
                            <Star key={i} size={13} className="fill-amber-400" />
                          ))}
                        </div>
                        <button
                          onClick={() => moveToBin('reviews', r, r.name, `${r.shootType} · ${r.rating || 5}★`)}
                          className="text-red-400 p-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs mt-2 opacity-90">&ldquo;{r.comment}&rdquo;</p>
                  </div>
                ))}
              </div>
            )}

            {(() => {
              const hiddenIds = Array.isArray(studio.hiddenDefaultReviews) ? studio.hiddenDefaultReviews : []
              const visibleTemp = DEFAULT_REVIEWS.filter((r) => !hiddenIds.includes(r.id))
              const deleteTempReview = async (id) => {
                const updated = Array.from(new Set([...hiddenIds, id]))
                setStudio((p) => ({ ...p, hiddenDefaultReviews: updated }))
                await setDoc(doc(db, 'config', 'studio'), { hiddenDefaultReviews: updated }, { merge: true })
              }
              const restoreTempReviews = async () => {
                setStudio((p) => ({ ...p, hiddenDefaultReviews: [] }))
                await setDoc(doc(db, 'config', 'studio'), { hiddenDefaultReviews: [] }, { merge: true })
              }
              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-70">
                      Website Temp Ratings ({visibleTemp.length})
                    </div>
                    {hiddenIds.length > 0 && (
                      <button
                        onClick={restoreTempReviews}
                        className="text-[11px] font-bold text-teal-400 hover:underline"
                      >
                        Restore Deleted ({hiddenIds.length})
                      </button>
                    )}
                  </div>
                  {visibleTemp.length === 0 ? (
                    <div className={`rounded-2xl p-4 text-xs opacity-70 ${cardClass}`}>
                      All website temp ratings are deleted.
                    </div>
                  ) : (
                    visibleTemp.map((r) => (
                      <div key={r.id} className={`rounded-2xl p-4 opacity-90 ${cardClass}`}>
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm">{r.name}</span>
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-teal-500/15 text-teal-400">
                                Website Default
                              </span>
                            </div>
                            <div className="text-xs opacity-75">{r.shootType}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-0.5 text-amber-400">
                              {Array.from({ length: r.rating || 5 }).map((_, i) => (
                                <Star key={i} size={13} className="fill-amber-400" />
                              ))}
                            </div>
                            <button
                              onClick={() => deleteTempReview(r.id)}
                              title="Delete temp rating"
                              className="text-red-400 p-1"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs mt-2 opacity-90">&ldquo;{r.comment}&rdquo;</p>
                      </div>
                    ))
                  )}
                </div>
              )
            })()}
          </div>
        )}

        {/* STUDIO (Matches StudioScreen.tsx -> config/studio) */}
        {tab === 'studio' && (
          <div className={`rounded-2xl p-4 space-y-3 ${cardClass}`}>
            <h3 className="font-bold text-base">Contact &amp; Social Links</h3>
            <div>
              <label className="text-[11px] font-bold opacity-70">Studio Phone</label>
              <input
                className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                value={studio.phone || ''}
                onChange={(e) => setStudio({ ...studio, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold opacity-70">Instagram URL</label>
              <input
                className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                value={studio.instagramUrl || ''}
                onChange={(e) => setStudio({ ...studio, instagramUrl: e.target.value })}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold opacity-70">YouTube URL</label>
              <input
                className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                value={studio.youtubeUrl || ''}
                onChange={(e) => setStudio({ ...studio, youtubeUrl: e.target.value })}
              />
            </div>

            <h3 className="font-bold text-base pt-2">Founder Spotlight</h3>
            <div>
              <label className="text-[11px] font-bold opacity-70">Founder Quote</label>
              <input
                className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                value={studio.founderQuote || ''}
                onChange={(e) => setStudio({ ...studio, founderQuote: e.target.value })}
              />
            </div>

            <img
              src={studio.founderImage || '/prakash-founder.jpg'}
              alt="Founder Portrait"
              className="w-28 h-36 object-cover object-top rounded-2xl border border-[#81D8D0]/30 mx-auto"
            />

            <label className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0C7075]/20 border border-[#0F969C]/40 cursor-pointer text-xs font-bold">
              <Images size={16} />
              <span>
                {founderUploading
                  ? 'Uploading Founder Photo...'
                  : studio.founderImage
                  ? 'Founder Photo Uploaded (Tap to Change)'
                  : 'Update Founder Portrait'}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setFounderUploading(true)
                  try {
                    const url = await uploadMediaFile(file, false)
                    setStudio((p) => ({ ...p, founderImage: url }))
                  } catch (err) {
                    alert(err.message)
                  } finally {
                    setFounderUploading(false)
                  }
                }}
              />
            </label>

            <div>
              <label className="text-[11px] font-bold opacity-70">Founder Portrait URL</label>
              <input
                className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                placeholder="Paste portrait URL or upload above"
                value={studio.founderImage || ''}
                onChange={(e) => setStudio({ ...studio, founderImage: e.target.value })}
              />
            </div>

            <h3 className="font-bold text-base pt-2">Studio Locations</h3>
            <div>
              <label className="text-[11px] font-bold opacity-70">Visakhapatnam Address</label>
              <textarea
                rows={2}
                className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                value={studio.vizagAddress || ''}
                onChange={(e) => setStudio({ ...studio, vizagAddress: e.target.value })}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold opacity-70">Hyderabad Location</label>
              <input
                className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                value={studio.hydAddress || ''}
                onChange={(e) => setStudio({ ...studio, hydAddress: e.target.value })}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold opacity-70">Tirupati Location</label>
              <input
                className={`w-full rounded-xl p-2.5 text-sm mt-1 ${inputClass}`}
                value={studio.tirupatiAddress || ''}
                onChange={(e) => setStudio({ ...studio, tirupatiAddress: e.target.value })}
              />
            </div>

            <button
              onClick={async () => {
                await setDoc(doc(db, 'config', 'studio'), studio, { merge: true })
                alert('Studio details & links updated live on the website!')
              }}
              className="w-full py-3 rounded-full bg-[#0C7075] text-white font-bold text-sm"
            >
              Save Studio Settings
            </button>
            <button
              onClick={() => signOut(auth)}
              className="w-full py-3 rounded-full bg-red-500/15 text-red-400 font-bold text-sm flex items-center justify-center gap-2"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        )}
      </main>

      {/* 6 · Floating Button Nav (Exact Android App Clone) */}
      <nav className="fixed bottom-3.5 left-3 right-3 z-30 flex justify-center pointer-events-none">
        <div
          ref={navRef}
          className={`pointer-events-auto relative flex items-center w-full max-w-[520px] h-[62px] rounded-full border px-1.5 shadow-2xl ${
            dark
              ? 'bg-[#072E33]/95 border-[#81D8D0]/35'
              : 'bg-white/98 border-[#CFE3E6]'
          } backdrop-blur-lg`}
        >
          {/* Concave Cradle Cutout */}
          <div
            style={{ left: `${fabLeft - 7}px` }}
            className={`pointer-events-none absolute -top-[34px] w-[70px] h-[70px] rounded-full border transition-[left] duration-300 ease-out ${
              dark ? 'bg-[#05161A] border-[#81D8D0]/28' : 'bg-[#EFF6F7] border-[#CFE3E6]'
            }`}
          />

          {/* Floating Circular Active Button */}
          <div
            style={{ left: `${fabLeft}px` }}
            className={`pointer-events-none absolute -top-[27px] w-[56px] h-[56px] rounded-full border-2 flex items-center justify-center text-white shadow-xl z-20 transition-[left] duration-300 ease-out ${
              dark
                ? 'bg-[#0F969C] border-[#81D8D0] shadow-[#0ABAB5]/45'
                : 'bg-[#0C7075] border-white shadow-[#0C7075]/45'
            }`}
          >
            <activeTabObj.Icon size={23} />
          </div>

          {TABS.map(({ key, label, Icon }) => {
            const active = tab === key
            return (
              <button
                key={key}
                ref={(el) => {
                  itemRefs.current[key] = el
                }}
                onClick={() => setTab(key)}
                className="relative z-10 flex-1 flex flex-col items-center justify-center pt-2.5 pb-1.5"
              >
                <span className={active ? 'opacity-0' : 'opacity-100'}>
                  <Icon size={19} className={dark ? 'text-[#6DA5C0]' : 'text-[#294D61]'} />
                </span>
                <span
                  className={`text-[10px] mt-1 ${
                    active
                      ? dark
                        ? 'text-[#81D8D0] font-extrabold'
                        : 'text-[#0C7075] font-extrabold'
                      : dark
                      ? 'text-[#6DA5C0] font-semibold'
                      : 'text-[#294D61] font-semibold'
                  }`}
                >
                  {label}
                </span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Media Editor Modal */}
      {editor.open && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center sm:p-4">
          <div className={`w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-5 space-y-4 ${cardClass}`}>
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-base">
                Edit {editor.mediaType === 'video' ? 'Video (Crop & Trim)' : 'Photo (Crop & Rotate)'}
              </h3>
              <button onClick={() => setEditor({ ...editor, open: false })}>
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {RATIOS.map((r) => (
                <button
                  key={r.key}
                  onClick={() => setEditor({ ...editor, aspectRatio: r.key })}
                  className={`py-2 rounded-xl text-xs font-bold ${
                    editor.aspectRatio === r.key ? 'bg-[#0F969C] text-white' : 'bg-black/20'
                  }`}
                >
                  {r.key === 'free' ? 'Original' : r.key}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[0, 90, 180, 270].map((rot) => (
                <button
                  key={rot}
                  onClick={() => setEditor({ ...editor, rotation: rot })}
                  className={`py-2 rounded-full text-xs font-bold ${
                    editor.rotation === rot ? 'bg-blue-600 text-white' : 'bg-black/20'
                  }`}
                >
                  {rot}°
                </button>
              ))}
            </div>

            {editor.mediaType === 'video' && (
              <>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Start (sec)"
                    value={editor.trimStart}
                    onChange={(e) => setEditor({ ...editor, trimStart: e.target.value })}
                    className={`flex-1 rounded-xl p-2.5 text-sm ${inputClass}`}
                  />
                  <input
                    type="number"
                    placeholder="End (sec)"
                    value={editor.trimEnd}
                    onChange={(e) => setEditor({ ...editor, trimEnd: e.target.value })}
                    className={`flex-1 rounded-xl p-2.5 text-sm ${inputClass}`}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">Mute Video Audio</span>
                  <input
                    type="checkbox"
                    checked={editor.mute}
                    onChange={(e) => setEditor({ ...editor, mute: e.target.checked })}
                    className="w-5 h-5"
                  />
                </div>
              </>
            )}

            <button
              onClick={() => {
                const updated = applyCloudinaryEdits(editor.url, editor.mediaType, editor)
                if (editor.target === 'work') {
                  setWUrl(updated)
                  setWRatio(editor.aspectRatio)
                } else if (editor.target === 'service-img') {
                  setSImg(updated)
                  setSRatio(editor.aspectRatio)
                } else {
                  setSVid(updated)
                  setSRatio(editor.aspectRatio)
                }
                setEditor({ ...editor, open: false })
              }}
              className="w-full py-3 rounded-full bg-[#0C7075] text-white font-bold text-sm"
            >
              Apply Edits
            </button>
          </div>
        </div>
      )}

      {/* Global Recycle Bin Modal */}
      {binOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center sm:p-4">
          <div className={`w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-5 max-h-[82vh] overflow-y-auto ${cardClass}`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-base">Recycle Bin ({binItems.length})</h3>
              <div className="flex items-center gap-3">
                {binItems.length > 0 && (
                  <button
                    onClick={async () => {
                      const batch = writeBatch(db)
                      binItems.forEach((it) => batch.delete(doc(db, 'recycle_bin', it.id)))
                      await batch.commit()
                    }}
                    className="px-3 py-1 rounded-full bg-red-500/15 text-red-400 text-xs font-bold"
                  >
                    Empty
                  </button>
                )}
                <button onClick={() => setBinOpen(false)}>
                  <X size={20} />
                </button>
              </div>
            </div>

            {binItems.length === 0 ? (
              <div className="py-10 text-center space-y-2 opacity-75">
                <Sparkles size={28} className="mx-auto" />
                <div className="text-sm font-bold">Recycle Bin is empty</div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {binItems.map((it) => (
                  <div key={it.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-black/20">
                    {it.previewUrl && (
                      <img src={it.previewUrl} alt="" className="w-11 h-11 rounded-lg object-cover" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-bold text-teal-400 uppercase">{it.source}</div>
                      <div className="text-sm font-bold truncate">{it.title}</div>
                    </div>
                    <button
                      onClick={async () => {
                        const { id: _, ...clean } = it.payload || {}
                        await setDoc(doc(db, it.source, it.originalId || it.id), clean)
                        await deleteDoc(doc(db, 'recycle_bin', it.id))
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#0C7075] text-white text-xs font-bold flex items-center gap-1"
                    >
                      <RotateCcw size={12} /> Restore
                    </button>
                    <button
                      onClick={() => deleteDoc(doc(db, 'recycle_bin', it.id))}
                      className="p-1.5 text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
