import { useI18n } from '../i18n/I18nContext';
import { TOOLS, type Tool } from '../data/tools';
import { SectionHead } from './Work';

function ToolVisual({ tool }: { tool: Tool }) {
  const { t } = useI18n();
  const { visual } = tool;
  if (visual.kind === 'image') {
    return (
      <figure className="tool-visual">
        <img
          src={visual.src}
          alt={t(visual.alt)}
          width={visual.width}
          height={visual.height}
          loading="lazy"
          decoding="async"
        />
        {visual.credit && (
          <figcaption>
            <a href={visual.credit.href} target="_blank" rel="noreferrer">{visual.credit.text}</a>
          </figcaption>
        )}
      </figure>
    );
  }
  return (
    <div className="tool-visual tool-chat" aria-label={t('tools.chatLabel')} role="group">
      <p className="tool-chat-ask"><span aria-hidden="true">&gt;</span> {t(visual.ask)}</p>
      <ul>
        {visual.answer.map((line) => <li key={line}>{t(line)}</li>)}
      </ul>
    </div>
  );
}

export function Tools() {
  const { t } = useI18n();
  return (
    <section className="section wrap" id="tools" aria-labelledby="tools-title">
      <SectionHead index="01" id="tools-title" title="tools.title" intro="tools.intro" />

      <div className="tool-list">
        {TOOLS.map((tool) => (
          <article className="tool-card" key={tool.id} id={`tool-${tool.id}`}>
            <div className="tool-copy">
              <p className="tool-kicker">{t(tool.kicker)}</p>
              <h3>{tool.name}</h3>
              <p className="tool-pitch">{t(tool.pitch)}</p>
              <p>{t(tool.text)}</p>
              <ul className="work-points">
                {tool.points.map((point) => <li key={point}>{t(point)}</li>)}
              </ul>
              <p className="tool-for"><strong>{t('tools.forLabel')}</strong> {t(tool.audience)}</p>
              <div className="tool-links">
                {tool.links.map((link) => (
                  <a
                    key={link.href}
                    className={`button ${link.primary ? 'button-primary' : 'button-ghost'}`}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>{t(link.label)}</span> <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
              <p className="work-stack">{tool.stack}</p>
            </div>
            <ToolVisual tool={tool} />
          </article>
        ))}
      </div>
    </section>
  );
}
