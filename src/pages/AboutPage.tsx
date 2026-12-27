import { Link } from 'react-router-dom';
import { SITE } from '../data/site';
import { PageTransition } from '../components/PageTransition';

export function AboutPage() {
  return (
    <PageTransition>
      <div className="inner-hero">
        <Link className="back" to="/">
          ← BACK HOME
        </Link>
        <div className="eyebrow">A bit about the person behind the commits</div>
        <h1>
          Curiosity first.
          <br />
          Build from there.
        </h1>
        <p>
          I&apos;m {SITE.fullName}, a CSE student who would rather understand how something works
          and build a version of it than just bookmark another tutorial.
        </p>
      </div>

      <div className="about-grid">
        <div className="about-copy">
          <div className="eyebrow">The short version</div>
          <p>
            I&apos;m studying Computer Science and Engineering at{' '}
            <strong>{SITE.university}</strong>. My interests sit around backend engineering, AI/ML,
            and products that solve everyday problems.
          </p>
          <p>
            I&apos;ve built things ranging from a campus utility platform and a QR-based digital
            menu to a multiplayer cricket auction experience. I enjoy the full loop: spotting a
            problem, figuring out the architecture, shipping a working version, and learning from
            real usage.
          </p>
          <p>
            On the AI side, I&apos;ve been working through the foundations — transformers,
            tokenization, word2vec, embeddings, and vector search. I want to build systems I can
            explain, not just systems I can prompt.
          </p>
          <p>
            Outside the code, I like collaborating with people, participating in builder
            communities, and sharing practical things I&apos;ve learned.
          </p>

          <div className="eyebrow" style={{ margin: '40px 0 16px' }}>
            Tools I work with
          </div>
          <div className="skill-list">
            {SITE.skills.map((skill) => (
              <span className="tag" key={skill}>
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div>
          <div className="eyebrow" style={{ marginBottom: 24 }}>
            A few milestones
          </div>
          <div className="timeline">
            {SITE.milestones.map((item) => (
              <div className="timeline-item" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
