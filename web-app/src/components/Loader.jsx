import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

const BRAND_CHARS = 'ART CAPTURE'.split('')

export default function Loader({ onComplete }) {
  const wrapRef = useRef(null)
  const backdropRef = useRef(null)
  const irisRef = useRef(null)
  const logoRef = useRef(null)
  const charsRef = useRef([])
  const taglineRef = useRef(null)
  const meterRef = useRef(null)
  const barFillRef = useRef(null)
  const [exposure, setExposure] = useState(0)

  useEffect(() => {
    const counter = { val: 0 }
    const tl = gsap.timeline({
      onComplete: () => {
        if (onComplete) onComplete()
      },
    })

    gsap.set(wrapRef.current, { opacity: 1 })
    gsap.set(backdropRef.current, { yPercent: 0 })
    gsap.set(irisRef.current, { scale: 0.65, opacity: 0, rotation: -45 })
    gsap.set(logoRef.current, { scale: 0.85, opacity: 0, filter: 'blur(10px)' })
    gsap.set(charsRef.current, { yPercent: 120, opacity: 0 })
    gsap.set(taglineRef.current, { y: 12, opacity: 0 })
    gsap.set(meterRef.current, { opacity: 0, y: 8 })
    gsap.set(barFillRef.current, { scaleX: 0 })

    tl
      // 1. Precision iris opens & logo pulls into sharp focus
      .to(irisRef.current, {
        scale: 1,
        opacity: 1,
        rotation: 0,
        duration: 0.9,
        ease: 'expo.out',
      }, 0.05)
      .to(logoRef.current, {
        scale: 1,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.75,
        ease: 'power3.out',
      }, 0.18)

      // 2. Staggered editorial letter reveal
      .to(charsRef.current, {
        yPercent: 0,
        opacity: 1,
        duration: 0.65,
        stagger: 0.032,
        ease: 'expo.out',
      }, 0.35)

      // 3. Tagline & exposure meter
      .to(taglineRef.current, {
        y: 0,
        opacity: 1,
        duration: 0.55,
        ease: 'power2.out',
      }, 0.65)
      .to(meterRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.45,
        ease: 'power2.out',
      }, 0.7)
      .to(counter, {
        val: 100,
        duration: 1.05,
        ease: 'power2.inOut',
        onUpdate: () => setExposure(Math.round(counter.val)),
      }, 0.55)
      .to(barFillRef.current, {
        scaleX: 1,
        duration: 1.05,
        ease: 'power2.inOut',
      }, 0.55)

      // 4. Brief breath at 100%
      .to({}, { duration: 0.3 })

      // 5. Silky upward cinema-curtain lift
      .to([irisRef.current, logoRef.current, taglineRef.current, meterRef.current], {
        opacity: 0,
        y: -14,
        duration: 0.35,
        ease: 'power2.in',
      })
      .to(charsRef.current, {
        yPercent: -115,
        opacity: 0,
        duration: 0.35,
        stagger: 0.015,
        ease: 'power2.in',
      }, '<')
      .to(backdropRef.current, {
        yPercent: -100,
        duration: 0.8,
        ease: 'expo.inOut',
      }, '-=0.15')
      .to(wrapRef.current, {
        opacity: 0,
        duration: 0.25,
      }, '-=0.2')

    return () => {
      tl.kill()
    }
  }, [onComplete])

  return (
    <div
      ref={wrapRef}
      className="fixed inset-0 z-[9000] overflow-hidden select-none pointer-events-auto"
    >
      {/* Luminous Light-Table Backdrop that lifts cleanly */}
      <div
        ref={backdropRef}
        className="absolute inset-0 bg-[#f6f7fb] flex flex-col items-center justify-center px-6 text-center"
      >
        {/* Subtle Soft-Box Studio Aura */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(199, 210, 254, 0.38) 0%, rgba(243, 232, 255, 0.25) 40%, rgba(246, 247, 251, 0) 75%)',
          }}
        />

        {/* Top Viewfinder Metadata Bar */}
        <div className="absolute top-6 left-6 right-6 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-slate-400 uppercase pointer-events-none">
          <span>RAW · 8K</span>
          <span>f/1.4 · 1/250s</span>
        </div>

        {/* Center Optical Stage */}
        <div className="relative z-10 flex flex-col items-center">
          {/* Precision 8-Blade Camera Iris + Logo */}
          <div className="relative w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center mb-7">
            <svg
              ref={irisRef}
              viewBox="0 0 160 160"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <circle
                cx="80"
                cy="80"
                r="76"
                fill="none"
                stroke="rgba(15, 23, 42, 0.1)"
                strokeWidth="1"
              />
              <circle
                cx="80"
                cy="80"
                r="64"
                fill="none"
                stroke="rgba(99, 102, 241, 0.25)"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              {/* 8-blade aperture ticks */}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1="80"
                  y1="8"
                  x2="80"
                  y2="16"
                  stroke="rgba(15, 23, 42, 0.28)"
                  strokeWidth="1.2"
                  transform={`rotate(${deg} 80 80)`}
                />
              ))}
            </svg>

            <img
              ref={logoRef}
              src="/camera-icon.png"
              alt="Art Capture"
              className="w-14 sm:w-18 h-auto object-contain drop-shadow-[0_10px_24px_rgba(15,23,42,0.1)]"
            />
          </div>

          {/* Staggered Masked Letters */}
          <div
            className="flex items-center justify-center overflow-hidden py-1"
            aria-label="ART CAPTURE"
          >
            {BRAND_CHARS.map((ch, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  charsRef.current[idx] = el
                }}
                className={`inline-block font-sans font-black text-3xl sm:text-5xl md:text-6xl tracking-tight text-slate-950 ${
                  ch === ' ' ? 'w-3 sm:w-4' : ''
                }`}
              >
                {ch}
              </span>
            ))}
          </div>

          {/* Italic Editorial Subtitle */}
          <p
            ref={taglineRef}
            className="font-['Playfair_Display',serif] italic text-lg sm:text-2xl text-slate-600 mt-3 m-0"
          >
            With intention &amp; timeless light
          </p>

          {/* Minimal Exposure Progress Meter */}
          <div
            ref={meterRef}
            className="mt-8 flex flex-col items-center gap-2 w-44 sm:w-52"
          >
            <div className="w-full h-[1.5px] bg-slate-200 rounded-full overflow-hidden">
              <div
                ref={barFillRef}
                className="h-full w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 origin-left"
              />
            </div>
            <span className="font-mono text-[10px] tracking-[0.25em] text-slate-400">
              {String(exposure).padStart(3, '0')}%
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
