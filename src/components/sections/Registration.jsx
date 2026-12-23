import { ArrowUpRight, MessageCircle } from 'lucide-react'
import Section from '../ui/Section'
import Button from '../ui/Button'
import { eventConfig, safeHttpsUrl } from '../../config/eventConfig'

/** 07 — Final extraction. Links come only from eventConfig (https only); otherwise a locked state. */
export default function Registration() {
  const unstop = safeHttpsUrl(eventConfig.links.unstop)
  const whatsapp = safeHttpsUrl(eventConfig.links.whatsapp)

  return (
    <Section id="register" className="overflow-hidden isolate" containerClassName="relative">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(circle,rgb(215_25_32/0.16),transparent_55%)]" />
        <div className="fx-grid absolute inset-0 opacity-40" />
      </div>

      <div className="mx-auto max-w-4xl text-center py-8 sm:py-16">
        <p data-reveal className="label-mono text-blood">
          <span className="text-subtle">07</span>&nbsp;&nbsp;—&nbsp;&nbsp;Final extraction
        </p>
        <h2
          id="register-title"
          data-reveal
          className="mt-5 font-extrabold text-bone leading-[0.85] text-[clamp(3.5rem,11vw,9rem)] outline-none"
        >
          Accept the <span className="text-blood">mission</span>
        </h2>
        <p data-reveal className="mx-auto mt-6 max-w-xl text-lg text-muted">
          This message will not self-destruct, but seats are limited. Register your team and join the channel for
          live intel.
        </p>

        <div data-reveal className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button href={unstop} icon={ArrowUpRight} pendingLabel="registration link not yet available">
            Register on Unstop
          </Button>
          <Button href={whatsapp} variant="ghost" icon={MessageCircle} pendingLabel="group link not yet available">
            Join WhatsApp group
          </Button>
        </div>
        {(!unstop || !whatsapp) && (
          <p data-reveal className="mt-5 label-mono text-[0.65rem] text-subtle">
            Links unlock when registrations open
          </p>
        )}
      </div>
    </Section>
  )
}
