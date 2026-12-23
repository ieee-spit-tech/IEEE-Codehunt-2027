import { eventConfig, safeHttpsUrl } from '../../config/eventConfig'

export default function Footer({ onReplayIntro }) {
  const instagram = safeHttpsUrl(eventConfig.contact.instagram)
  const email = eventConfig.contact.email
  return (
    <footer className="border-t border-white/10 bg-ink">
      <div className="container-mission flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-2xl font-extrabold text-bone">
            {eventConfig.name}
            <span className="text-blood">/</span>
            {eventConfig.edition.slice(-2)}
          </p>
          <p className="mt-1 label-mono text-[0.65rem] text-subtle">
            {eventConfig.organizer} · {eventConfig.date.display}
          </p>
        </div>
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 label-mono text-[0.7rem] text-subtle">
          {email && (
            <li>
              <a className="hover:text-bone transition-colors" href={`mailto:${email}`}>
                {email}
              </a>
            </li>
          )}
          {instagram && (
            <li>
              <a className="hover:text-bone transition-colors" href={instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
          )}
          {onReplayIntro && (
            <li>
              <button type="button" onClick={onReplayIntro} className="hover:text-bone transition-colors">
                Replay intro
              </button>
            </li>
          )}
        </ul>
      </div>
    </footer>
  )
}
