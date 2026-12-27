import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS } from '../data/projects';
import { POSTS } from '../data/posts';
import { SITE } from '../data/site';
import { ProjectCard } from '../components/ProjectCard';
import { BlogRow } from '../components/BlogRow';
import { SpotlightCard } from '../components/SpotlightCard';
import { PageTransition } from '../components/PageTransition';
import { HeroSculpture } from '../components/HeroSculpture';

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scope = pageRef.current;
    if (!scope) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // Hero masked headline + staggered metadata entrance
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.from('.hero-eyebrow', { y: 14, opacity: 0, duration: 0.55 })
          .from('.hero-line', { yPercent: 108, opacity: 0, duration: 0.85, stagger: 0.1 }, '-=0.3')
          .from('.hero-copy', { y: 18, opacity: 0, duration: 0.65 }, '-=0.45')
          .from('.hero-actions .pill', { y: 14, opacity: 0, duration: 0.5, stagger: 0.08 }, '-=0.4')
          .from('.hero-meta span', { y: 10, opacity: 0, duration: 0.45, stagger: 0.07 }, '-=0.35');

        // Section head reveals
        gsap.utils.toArray<HTMLElement>('.section-head').forEach((head) => {
          gsap.from(head, {
            y: 20,
            opacity: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: head,
              start: 'top 86%',
              once: true,
            },
          });
        });

        // "What I'm exploring now" card stagger
        gsap.from('.now-card', {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.now-grid',
            start: 'top 85%',
            once: true,
          },
        });

        // Writing rows stagger
        gsap.from('.blog-row', {
          y: 18,
          opacity: 0,
          duration: 0.6,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.blog-list',
            start: 'top 86%',
            once: true,
          },
        });
      }, scope);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <PageTransition>
      <div ref={pageRef}>
        <div className="hero">
          <HeroSculpture />

          <div className="hero-inner">
            <div className="eyebrow hero-eyebrow">{SITE.role}</div>
            <h1>
              <span className="hero-line-mask">
                <span className="hero-line">I build things</span>
              </span>
              <span className="hero-line-mask">
                <span className="hero-line">
                  that <span className="dim">should</span>
                </span>
              </span>
              <span className="hero-line-mask">
                <span className="hero-line">exist.</span>
              </span>
            </h1>
            <p className="hero-copy">
              Hey, I&apos;m Vamsi — a computer science student exploring the intersection of software
              engineering and AI. I like turning curious ideas into useful products, learning how
              things work under the hood, and sharing what I discover along the way.
            </p>

            <div className="hero-actions">
              <Link className="pill primary" to="/projects">
                Explore my work <span className="arrow">↗</span>
              </Link>
              <Link className="pill" to="/about">
                A little about me <span className="arrow">↗</span>
              </Link>
            </div>

            <div className="hero-meta">
              <span>
                <i className="dot pulse" /> Currently building
              </span>
              <span>AI + Backend systems</span>
              <span>{SITE.location}</span>
            </div>
          </div>
        </div>

        <section className="section">
          <div className="section-head">
            <div>
              <div className="eyebrow tabular">Selected work / 01—04</div>
              <h2>Things I&apos;ve put into the world.</h2>
            </div>
            <Link className="text-link" to="/projects">
              ALL PROJECTS ↗
            </Link>
          </div>

          <div className="project-grid">
            {PROJECTS.slice(0, 4).map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <div>
              <div className="eyebrow">Current frequency</div>
              <h2>What I&apos;m exploring now.</h2>
            </div>
          </div>

          <div className="now-grid">
            {SITE.nowCards.map((card) => (
              <SpotlightCard key={card.index} className="now-card">
                <div className="eyebrow tabular">{card.index}</div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </SpotlightCard>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <div>
              <div className="eyebrow">Notes from the process</div>
              <h2>Writing &amp; experiments.</h2>
            </div>
            <Link className="text-link" to="/writing">
              ALL WRITING ↗
            </Link>
          </div>

          <div className="blog-list">
            {POSTS.slice(0, 2).map((post) => (
              <BlogRow key={post.id} post={post} />
            ))}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
