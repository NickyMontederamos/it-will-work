const pillars = [
  { n: "01", title: "The Ground", text: "Faith, identity, values, and the principles that hold when everything else shifts." },
  { n: "02", title: "The Thinking Room", text: "Philosophy, reasoning, discernment, and the courage to question honestly." },
  { n: "03", title: "The Blueprint", text: "Practical systems, habits, and the daily architecture of a meaningful life." },
  { n: "04", title: "The Fire", text: "Courage, discipline, resilience, and the strength to do what matters." },
  { n: "05", title: "The Crossroads", text: "Decisions, relationships, responsibility, and the moments that change direction." },
];

export default function Home() {
  return (
    <main className="site-shell">
      <header>
        <a className="brand" href="/" aria-label="It Will Work home">it will <span>work.</span></a>
        <nav aria-label="Main navigation">
          <a href="#pillars">Explore</a>
          <a href="#manifesto">Our purpose</a>
        </nav>
      </header>
      <section className="hero">
        <div className="eyebrow">A publication for the becoming</div>
        <h1>Clarity is built.<br /><em>So is a life.</em></h1>
        <p>Faith without thought can drift. Thought without action can stall. Here, we bring conviction, clear reasoning, and deliberate practice into the same room.</p>
        <div className="hero-actions">
          <a className="button" href="#pillars">EXPLORE THE PILLARS</a>
          <a className="text-link" href="#manifesto">Why It Will Work ↗</a>
        </div>
      </section>
      <div className="rule" />
      <section id="pillars">
        <div className="section-head">
          <div><div className="eyebrow">Five paths. One direction.</div><h2>Where we begin.</h2></div>
          <p>Not quick fixes. Not empty motivation. Ideas worth examining, principles worth keeping, and work worth doing.</p>
        </div>
        <div className="pillars">
          {pillars.map((pillar) => (
            <article className="pillar" key={pillar.n}>
              <div className="num">{pillar.n} / 05</div>
              <h3>{pillar.title}</h3>
              <p>{pillar.text}</p>
            </article>
          ))}
        </div>
      </section>
      <div className="rule" />
      <section className="manifesto" id="manifesto">
        <div>
          <div className="eyebrow">The principle</div>
          <h2>Hope is not a substitute for the work.</h2>
          <p>“It will work” is not a promise that life will obey us. It is a decision to meet reality with faith, honesty, preparation, and perseverance. We learn. We adjust. We keep building.</p>
        </div>
        <blockquote>“Find Your Ground.<br />Build Your Way Forward.”</blockquote>
      </section>
      <footer><span>© {new Date().getFullYear()} It Will Work</span><span>Built with conviction. Grounded in truth.</span></footer>
    </main>
  );
}