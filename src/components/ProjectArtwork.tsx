interface ProjectArtworkProps {
  id: string;
}

const QR_MATRIX = [
  1, 1, 1, 0, 1, 1, 1,
  1, 0, 1, 1, 1, 0, 1,
  1, 1, 1, 0, 1, 1, 1,
  0, 1, 0, 2, 0, 1, 0,
  1, 1, 1, 1, 0, 1, 1,
  1, 0, 1, 0, 1, 2, 0,
  1, 1, 1, 0, 1, 0, 1,
];

export function ProjectArtwork({ id }: ProjectArtworkProps) {
  switch (id) {
    case 'cricker':
      return (
        <div className="art-canvas">
          <div className="art-cricker">
            <div className="art-cricker-head">
              <span className="art-cricker-live">
                <i /> LIVE ROOM
              </span>
              <span className="tabular">10 TEAMS</span>
            </div>
            <div className="art-cricker-bars">
              <span style={{ height: '38%' }} />
              <span style={{ height: '56%' }} />
              <span style={{ height: '48%' }} />
              <span style={{ height: '74%' }} />
              <span style={{ height: '62%' }} />
              <span className="peak" style={{ height: '94%' }} />
              <span style={{ height: '68%' }} />
            </div>
          </div>
        </div>
      );

    case 'campus':
      return (
        <div className="art-canvas">
          <div className="art-campus">
            <div className="art-campus-tile wide">
              <i />
              <b />
            </div>
            <div className="art-campus-tile">
              <i />
              <b />
            </div>
            <div className="art-campus-tile">
              <i />
              <b />
            </div>
            <div className="art-campus-tile">
              <i />
              <b />
            </div>
            <div className="art-campus-tile">
              <i />
              <b />
            </div>
          </div>
        </div>
      );

    case 'wishcraft':
      return (
        <div className="art-canvas">
          <div className="art-wishcraft">
            <div className="art-sheet back" />
            <div className="art-sheet mid" />
            <div className="art-sheet front">
              <div className="art-line accent" />
              <div className="art-line long" />
              <div className="art-line short" />
              <div className="art-line long" style={{ marginTop: 12, opacity: 0.65 }} />
              <div className="art-line short" style={{ opacity: 0.5 }} />
            </div>
          </div>
        </div>
      );

    case 'menu':
      return (
        <div className="art-canvas">
          <div className="art-qr" aria-hidden="true">
            {QR_MATRIX.map((cell, idx) => (
              <span
                key={idx}
                className={cell === 2 ? 'hi' : cell === 1 ? 'on' : undefined}
              />
            ))}
          </div>
        </div>
      );

    case 'learnify':
      return (
        <div className="art-canvas">
          <svg
            className="art-svg"
            viewBox="0 0 320 150"
            fill="none"
            aria-hidden="true"
          >
            <g stroke="rgba(255,255,255,0.16)" strokeWidth="1.2">
              <line x1="72" y1="88" x2="152" y2="46" />
              <line x1="152" y1="46" x2="236" y2="76" />
              <line x1="72" y1="88" x2="164" y2="108" />
              <line x1="164" y1="108" x2="236" y2="76" />
              <line x1="152" y1="46" x2="164" y2="108" stroke="rgba(255,255,255,0.45)" />
            </g>
            <circle cx="72" cy="88" r="5" fill="#9299a3" />
            <circle cx="152" cy="46" r="6" fill="#f2f3f4" />
            <circle cx="152" cy="46" r="14" stroke="rgba(255,255,255,0.28)" />
            <circle cx="164" cy="108" r="4.5" fill="#d4d8dc" />
            <circle cx="236" cy="76" r="5.5" fill="#9299a3" />
            <circle cx="236" cy="76" r="12" stroke="rgba(255,255,255,0.14)" />
          </svg>
        </div>
      );

    case 'word2vec':
    default:
      return (
        <div className="art-canvas">
          <svg
            className="art-svg"
            viewBox="0 0 320 150"
            fill="none"
            aria-hidden="true"
          >
            <g stroke="rgba(255,255,255,0.08)" strokeWidth="1">
              <line x1="48" y1="112" x2="274" y2="112" />
              <line x1="68" y1="26" x2="68" y2="128" />
            </g>
            <line
              x1="68"
              y1="112"
              x2="188"
              y2="52"
              stroke="rgba(255,255,255,0.55)"
              strokeDasharray="4 4"
            />
            <line
              x1="68"
              y1="112"
              x2="232"
              y2="78"
              stroke="rgba(255,255,255,0.2)"
              strokeDasharray="3 4"
            />
            <circle cx="122" cy="64" r="3.5" fill="rgba(255,255,255,0.45)" />
            <circle cx="144" cy="48" r="3" fill="rgba(255,255,255,0.35)" />
            <circle cx="188" cy="52" r="5.5" fill="#f2f3f4" />
            <circle cx="188" cy="52" r="12" stroke="rgba(255,255,255,0.32)" />
            <circle cx="212" cy="64" r="3.5" fill="#d4d8dc" />
            <circle cx="232" cy="78" r="4" fill="rgba(255,255,255,0.55)" />
            <circle cx="104" cy="90" r="2.8" fill="rgba(255,255,255,0.3)" />
            <circle cx="250" cy="46" r="2.8" fill="rgba(255,255,255,0.25)" />
          </svg>
        </div>
      );
  }
}
