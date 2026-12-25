// "Our story" for grown-ups: how DDD and FocusForge came about, in Jason's words.
export const KOFI_URL = 'https://ko-fi.com/ddd_focusforge'

export function Story({ onIdeas }: { onIdeas: () => void }) {
  return (
    <div className="card story">
      <h3>Our story: DDD and FocusForge</h3>
      <p>
        DDD came about because of my son and my wife. My son struggles a lot in school. He is in public school,
        and standardized testing on top of the normal curriculum is challenging.
      </p>
      <p>
        DDD (Triple D) stands for "Dynamic Dyslexia Duo," and it's mainly about my son and me, since I struggled in school just like he does.
        I'm hoping this little project helps kids build their focus while having fun.
      </p>
      <p>
        My wife works in education, in Exceptional Student Education (ESE), and currently works in an autism cluster.
        I give her a lot of credit for the patience she has with her students.
      </p>
      <p>
        The name FocusForge is about making learning fun while keeping our focus as we learn.
      </p>
      <p>
        FocusForge is a passion project, a free way to make learning fun in small, focused sprints. Built for kids and adults like us and shared with everyone.
      </p>
      <div className="story-donate">
        <a className="btn" href={KOFI_URL} target="_blank" rel="noopener noreferrer">💛 Donate on Ko-fi</a>
        <small>Opens Ko-fi in a new tab. FocusForge stays free either way.</small>
      </div>

      <div className="row">
        <button className="btn" onClick={onIdeas}>💡 Share an idea</button>
      </div>
    </div>
  )
}
