/** Section header: mono file code + condensed display title + optional lead. */
export default function SectionHeading({ code, kicker, title, lead, align = 'left', id }) {
  const center = align === 'center'
  return (
    <header className={`mb-12 sm:mb-16 ${center ? 'text-center mx-auto max-w-3xl' : 'max-w-3xl'}`} data-reveal>
      <p className={`label-mono text-blood flex items-center gap-3 ${center ? 'justify-center' : ''}`}>
        <span className="text-subtle">{code}</span>
        <span className="h-px w-8 bg-blood/60" aria-hidden="true" />
        {kicker}
      </p>
      <h2 id={id} className="mt-4 text-[clamp(3rem,8vw,6.5rem)] font-extrabold text-bone outline-none">
        {title}
      </h2>
      {lead && <p className="mt-5 text-lg text-muted max-w-2xl leading-relaxed">{lead}</p>}
    </header>
  )
}
