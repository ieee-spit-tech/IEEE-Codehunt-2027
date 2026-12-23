import { useRef } from 'react'
import { useReveal } from '../../hooks/useReveal'

/** Page section shell: anchor id, labelled landmark, vertical rhythm, scroll reveals. */
export default function Section({ id, children, className = '', containerClassName = '' }) {
  const ref = useRef(null)
  useReveal(ref)
  return (
    <section
      id={id}
      ref={ref}
      aria-labelledby={`${id}-title`}
      className={`relative section-pad scroll-mt-[var(--nav-height)] ${className}`}
    >
      <div className={`container-mission ${containerClassName}`}>{children}</div>
    </section>
  )
}
