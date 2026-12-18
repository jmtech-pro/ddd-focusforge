import { useStore } from '../lib/store'

export function DuoBanner() {
  const { duo } = useStore()
  if (!duo.on) return null
  return (
    <div className="duo-banner">
      <span className={duo.turn === 0 ? 'me' : ''}>{duo.names[0]}</span>
      <span className="duo-score">Team score: {duo.teamScore}</span>
      <span className={duo.turn === 1 ? 'me' : ''}>{duo.names[1]}</span>
      <div className="duo-turn">{duo.names[duo.turn]}'s turn</div>
    </div>
  )
}

export function useDuoTurn() {
  const { duo, setDuo } = useStore()
  return (correct: boolean) => {
    if (!duo.on) return
    setDuo({ ...duo, turn: duo.turn === 0 ? 1 : 0, teamScore: duo.teamScore + (correct ? 1 : 0) })
  }
}
