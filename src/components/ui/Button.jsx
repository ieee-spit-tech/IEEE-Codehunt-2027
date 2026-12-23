import { Lock } from 'lucide-react'

const base =
  'group relative inline-flex items-center justify-center gap-3 h-[var(--btn-height)] px-6 sm:px-7 font-code text-[0.78rem] font-semibold uppercase tracking-[0.18em] transition-[background-color,border-color,color,transform] duration-200 ease-out cursor-pointer select-none active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-4'

const variants = {
  primary: 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-bg-hover)] shadow-[var(--shadow-laser)]',
  ghost: 'border border-[var(--btn-ghost-border)] text-bone hover:border-[var(--btn-ghost-border-hover)] hover:text-white bg-black/30',
}

/**
 * Button / link with mission styling.
 * - `href` renders an external link (opens in new tab, noopener).
 * - `href` === null with `pendingLabel` renders a disabled "coming soon" state.
 */
export default function Button({
  children,
  variant = 'primary',
  href,
  onClick,
  icon: Icon,
  pendingLabel,
  className = '',
  ...rest
}) {
  const cls = `${base} ${variants[variant]} ${className}`

  if (href === null && pendingLabel) {
    return (
      <span
        className={`${base} border border-dashed border-white/20 text-subtle cursor-not-allowed ${className}`}
        aria-disabled="true"
        role="link"
      >
        <Lock className="h-4 w-4" aria-hidden="true" />
        <span>{children}</span>
        <span className="sr-only">— {pendingLabel}</span>
      </span>
    )
  }

  const content = (
    <>
      <span>{children}</span>
      {Icon && (
        <Icon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
      )}
    </>
  )

  if (href) {
    return (
      <a className={cls} href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {content}
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    )
  }
  return (
    <button type="button" className={cls} onClick={onClick} {...rest}>
      {content}
    </button>
  )
}
