import { useEffect } from 'react'
import Briefing from './Briefing'
import Operations from './Operations'
import Tracks from './Tracks'
import Rules from './Rules'
import Timeline from './Timeline'
import Rewards from './Rewards'
import IntelligenceTeam from './IntelligenceTeam'
import Registration from './Registration'

/**
 * Everything below the hero, loaded as one lazy chunk (fetched while the intro plays).
 * Calls onReady after mount so navigation can observe the sections.
 */
export default function MissionSections({ onReady }) {
  useEffect(() => {
    onReady?.()
  }, [onReady])

  return (
    <>
      <Briefing />
      <Operations />
      <Tracks />
      <Rules />
      <Timeline />
      <Rewards />
      <IntelligenceTeam />
      <Registration />
    </>
  )
}
