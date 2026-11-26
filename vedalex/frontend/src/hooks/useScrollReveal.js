import { useEffect, useRef } from 'react'

export function useScrollReveal(gsapFn, deps = []) {
  const containerRef = useRef(null)

  useEffect(() => {
    let ctx = null

    async function init() {
      try {
        const gsapMod = await import('gsap')
        const { ScrollTrigger } = await import('gsap/ScrollTrigger')
        const gsap = gsapMod.default || gsapMod.gsap

        gsap.registerPlugin(ScrollTrigger)

        ctx = gsap.context(() => {
          if (gsapFn && containerRef.current) {
            gsapFn(gsap, ScrollTrigger, containerRef.current)
          }
        }, containerRef)
      } catch (err) {
        // GSAP unavailable - silent fallback
        console.warn('useScrollReveal: GSAP unavailable', err)
      }
    }

    init()

    return () => {
      if (ctx) ctx.revert()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return containerRef
}
