// Shows a round as a row of steps, so the learner always sees how much is left.
export function StepDots({ total, done }: { total: number; done: number }) {
  return (
    <div className="step-dots" aria-label={`Question ${Math.min(done + 1, total)} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`dot ${i < done ? 'done' : i === done ? 'current' : ''}`} />
      ))}
    </div>
  )
}
