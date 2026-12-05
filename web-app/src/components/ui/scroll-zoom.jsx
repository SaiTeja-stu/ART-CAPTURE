import { useRef } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'

/**
 * Smoothly zooms a container slightly as it enters and passes through the viewport.
 */
export function ScrollZoomFrame({
  children,
  className = '',
  scaleRange = [0.94, 1, 0.98],
}) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center', 'end start'],
  })

  const rawScale = useTransform(scrollYProgress, [0, 0.5, 1], scaleRange)
  const scale = useSpring(rawScale, { stiffness: 140, damping: 26, mass: 0.4 })

  return (
    <motion.div ref={ref} style={{ scale }} className={className}>
      {children}
    </motion.div>
  )
}

/**
 * Cinema lens Ken-Burns scroll zoom for images inside an overflow-hidden frame.
 */
export function ScrollZoomImage({
  src,
  alt,
  className = '',
  zoomFrom = 1,
  zoomTo = 1.12,
}) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  const rawScale = useTransform(scrollYProgress, [0, 1], [zoomFrom, zoomTo])
  const scale = useSpring(rawScale, { stiffness: 120, damping: 24, mass: 0.4 })

  return (
    <motion.img
      ref={ref}
      src={src}
      alt={alt}
      style={{ scale }}
      className={className}
    />
  )
}
