import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n/I18nContext';
import { TOOLS, type Tool } from '../data/tools';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Write a 0..1 scroll progress into a CSS variable on `target`, while `track`
 * crosses the viewport. One rAF per scroll burst; nothing runs with reduced motion.
 */
export function useScrollProgress(
  track: React.RefObject<HTMLElement | null>,
  target: React.RefObject<HTMLElement | null>,
  name: string,
  measure: (rect: DOMRect, viewport: number) => number,
) {
  useEffect(() => {
    const el = track.current;
    const out = target.current;
    if (!el || !out) return undefined;
    if (reducedMotion()) {
      out.style.setProperty(name, '1');
      return undefined;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const value = Math.min(1, Math.max(0, measure(el.getBoundingClientRect(), window.innerHeight)));
      out.style.setProperty(name, value.toFixed(3));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [track, target, name, measure]);
}

// The pill grows while its track scrolls past the top of the viewport.
const pillProgress = (rect: DOMRect, viewport: number) => -rect.top / Math.max(1, rect.height - viewport);

function ToolMedia({ tool }: { tool: Tool }) {
  const { t } = useI18n();
  const { visual } = tool;
  if (visual.kind === 'image') {
    return <img src={visual.src} alt={t(visual.alt)} width={visual.width} height={visual.height} loading="lazy" decoding="async" />;
  }
  return (
    <div className="echo-chat" role="group" aria-label={t('tools.chatLabel')}>
      <p className="echo-chat-ask"><span aria-hidden="true">&gt;</span> {t(visual.ask)}</p>
      <ul>
        {visual.answer.map((line) => <li key={line}>{t(line)}</li>)}
      </ul>
    </div>
  );
}

function ToolCard({ tool, index }: { tool: Tool; index: number }) {
  const { t } = useI18n();
  const credit = tool.visual.kind === 'image' ? tool.visual.credit : undefined;
  return (
    <article className="echo-tool" id={`tool-${tool.id}`} aria-labelledby={`tool-${tool.id}-name`}>
      <div className={`echo-card echo-card-${tool.visual.kind}`}>
        <div className="echo-card-media">
          <ToolMedia tool={tool} />
        </div>
        <div className="echo-card-meta">
          <span>{t(tool.kicker)}</span>
          <span>{String(index + 1).padStart(2, '0')} / {String(TOOLS.length).padStart(2, '0')}</span>
        </div>
        <div className="echo-card-ui">
          <h3 id={`tool-${tool.id}-name`}>{tool.name}</h3>
          <p className="echo-pitch">{t(tool.pitch)}</p>
          <div className="echo-links">
            {tool.links.map((link) => (
              <a key={link.href} className={`echo-view${link.primary ? ' is-primary' : ''}`} href={link.href} target="_blank" rel="noreferrer">
                {t(link.label)} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
        {credit && (
          <a className="echo-credit" href={credit.href} target="_blank" rel="noreferrer">{credit.text}</a>
        )}
      </div>

      <details className="echo-details">
        <summary>{t('tools.how')}</summary>
        <div className="echo-details-body">
          <p>{t(tool.text)}</p>
          <ul className="work-points">
            {tool.points.map((point) => <li key={point}>{t(point)}</li>)}
          </ul>
          <p className="echo-for"><strong>{t('tools.forLabel')}</strong> {t(tool.audience)}</p>
          <p className="work-stack">{tool.stack}</p>
        </div>
      </details>
    </article>
  );
}

export function Tools() {
  const { t } = useI18n();
  const track = useRef<HTMLDivElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  useScrollProgress(track, sticky, '--grow', pillProgress);

  return (
    <section className="echo-tools" id="tools" aria-labelledby="tools-title">
      {/* Decorative: a black pill that grows until it swallows the page. */}
      <div className="echo-pill-track" ref={track} aria-hidden="true">
        <div className="echo-pill-sticky" ref={sticky}>
          <div className="echo-pill"><span>T<br />O<br />O<br />L<br />S</span></div>
          <p className="echo-curated">{t('tools.curated')}</p>
        </div>
      </div>

      <div className="echo-gallery">
        <header className="wrap echo-head">
          <p className="section-index">01</p>
          <h2 id="tools-title">{t('tools.title')}</h2>
          <p className="echo-intro">{t('tools.intro')}</p>
        </header>
        <div className="wrap echo-list">
          {TOOLS.map((tool, index) => <ToolCard key={tool.id} tool={tool} index={index} />)}
        </div>
      </div>
    </section>
  );
}
