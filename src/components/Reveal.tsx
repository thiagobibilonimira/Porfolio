import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { fadeUp } from '../lib/motion'

/** Aparición progresiva al entrar en pantalla. */
export function Reveal({
  children,
  className,
  delay = 0,
  as = 'div',
}: {
  children: ReactNode
  className?: string
  delay?: number
  as?: 'div' | 'p' | 'li' | 'h2'
}) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      custom={delay}
    >
      {children}
    </Tag>
  )
}

/** Etiqueta de sección: (01) Trabajos */
export function SectionLabel({ index, children }: { index: string; children: ReactNode }) {
  return (
    <p className="eyebrow flex gap-3">
      <span className="text-accent tabular-nums">({index})</span>
      <span>{children}</span>
    </p>
  )
}
