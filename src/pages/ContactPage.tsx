import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { SITE } from '../data/site';
import { PageTransition } from '../components/PageTransition';

export function ContactPage() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <PageTransition>
      <div className="contact-panel">
        <div className="eyebrow">Have a problem worth solving?</div>
        <h1>
          Let&apos;s make
          <br />
          something
          <br />
          <span className="dim">useful.</span>
        </h1>
        <p>
          I&apos;m interested in building with curious people, exploring practical AI ideas, and
          contributing to products that make a difference.
        </p>

        <div className="hero-actions">
          <a className="pill primary" href={`mailto:${SITE.email}`}>
            Email me <span className="arrow">↗</span>
          </a>
          <button
            type="button"
            className={`pill${copied ? ' copied' : ''}`}
            onClick={handleCopyEmail}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Email copied' : 'Copy email'}
          </button>
          <a className="pill" href={SITE.github} target="_blank" rel="noreferrer">
            GitHub <span className="arrow">↗</span>
          </a>
          <a className="pill" href={SITE.linkedin} target="_blank" rel="noreferrer">
            LinkedIn <span className="arrow">↗</span>
          </a>
        </div>

        <p className="contact-note">{SITE.emailNote}</p>
      </div>
    </PageTransition>
  );
}
