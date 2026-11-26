import { useRef } from 'react'
import { motion, useInView } from 'motion/react'

export default function TextReveal({
  text = '',
  children,
  as: Tag = 'h2',
  className = '',
  delay = 0,
  stagger = 0.08,
  once = false,
}) {
  const ref = useRef(null)
  const inView = useInView(ref, { once, margin: '-8% 0px' })

  const rawText = text || (typeof children === 'string' ? children : '')

  if (rawText) {
    const words = rawText.split(' ')
    return (
      <Tag
        ref={ref}
        className={className}
        aria-label={rawText}
        style={{ overflow: 'visible' }}
      >
        {words.map((word, i) => (
          <span
            key={i}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'bottom',
              marginRight: i < words.length - 1 ? '0.28em' : 0,
            }}
          >
            <motion.span
              style={{ display: 'inline-block' }}
              initial={{ y: '110%', opacity: 0 }}
              animate={inView ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 }}
              transition={{
                duration: 0.7,
                delay: inView ? delay + i * stagger : 0,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </Tag>
    )
  }

  return (
    <Tag ref={ref} className={className} style={{ overflow: 'hidden' }}>
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        animate={inView ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
        transition={{ duration: 0.75, delay: inView ? delay : 0, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </Tag>
  )
}
