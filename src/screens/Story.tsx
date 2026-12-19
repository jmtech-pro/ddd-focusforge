// "Our story" for grown-ups: how DDD and FocusForge came about, in Jason's words.
export const KOFI_URL = 'https://ko-fi.com/ddd_focusforge'

export function Story({ onIdeas }: { onIdeas: () => void }) {
  return (
    <div className="card story">
      <h3>Our story: DDD and FocusForge</h3>
      <p>
        DDD came about because of my children. Both of my kids, my wife and I are dyslexic, and my son and I also have ADHD.
        My son struggles a lot in school. He is in public school, and standardized testing on top of the normal curriculum is challenging.
        My daughter struggles in different ways. Sometimes it's focus, but especially math. As of this writing, she is in advanced geometry in 9th grade.
      </p>
      <p>
        DDD stands for "Dynamic Dyslexia Duo," and it's mainly about my son and me, since I struggled in school just like he does.
        I'm hoping this little project helps students build their focus while having fun.
      </p>
      <p>
        My wife works in education, in Exceptional Student Education (ESE), and currently works in an autism cluster for second graders.
        I give her a lot of credit for the patience she has with her students, and I know the little gains mean so much to her.
      </p>
      <p>
        The name FocusForge is about making learning fun while keeping our focus as we learn.
      </p>

      <div className="story-sprints">
        <h4>⚡ Small sprints, not long runs</h4>
        <p>
          I find that learning in small sprints works better than long runs and helps keep us on task.
          That's why FocusForge uses short rounds, hyperfocus quests with a set length, and movement breaks.
        </p>
      </div>

      <p>
        This is a passion project and it's open source. Please feel free to share comments and ideas for the platform.
        Donations are welcome but never required.
      </p>
      <div className="story-donate">
        <a className="btn" href={KOFI_URL} target="_blank" rel="noopener noreferrer">💛 Donate on Ko-fi</a>
        <small>Opens Ko-fi in a new tab. FocusForge stays free either way.</small>
      </div>
      <p>
        I hope this tool can be seen around the globe, especially in US schools, showing that free tools can make learning
        entertaining while helping kids stay focused.
      </p>

      <div className="row">
        <button className="btn" onClick={onIdeas}>💡 Share an idea</button>
      </div>
    </div>
  )
}
