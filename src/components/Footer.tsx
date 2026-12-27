import { SITE } from '../data/site';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer">
      <span>© 2026 VAMSI · BUILT WITH CURIOSITY</span>
      <div className="footer-links">
        <a href={SITE.github} target="_blank" rel="noreferrer">
          GITHUB ↗
        </a>
        <a href={SITE.linkedin} target="_blank" rel="noreferrer">
          LINKEDIN ↗
        </a>
        <button type="button" onClick={scrollToTop}>
          BACK TO TOP ↑
        </button>
      </div>
    </footer>
  );
}
