import type { ReactNode } from 'react';
import { useI18n, type MessageKey } from '../i18n/I18nContext';
import { PROJECTS, SKILLS } from '../data/work';

export function SectionHead({ index, id, title, intro, action }: { index: string; id: string; title: MessageKey; intro?: MessageKey; action?: ReactNode }) {
  const { t } = useI18n();
  return (
    <header className={`section-head${action ? ' has-action' : ''}`}>
      <p className="section-index">{index}</p>
      <h2 id={id}>{t(title)}</h2>
      {action}
      {intro && <p className="section-intro">{t(intro)}</p>}
    </header>
  );
}

// Keep the portfolio and its radar page together in the project list.
const mainProjects = PROJECTS.filter(project => !project.client);
const clientSites = PROJECTS.filter(project => project.client);

const radarProject = mainProjects.find(project => project.title === 'Live AI Radar');
const displayedProjects = radarProject && mainProjects.some(project => project.title === 'This site')
  ? mainProjects.filter(project => project !== radarProject).flatMap(project =>
      project.title === 'This site' ? [project, radarProject] : [project])
  : mainProjects;

export function Work() {
  const { t } = useI18n();
  return (
    <section className="section wrap" id="work" aria-labelledby="work-title">
      <SectionHead
        index="03"
        id="work-title"
        title="work.title"
        intro="work.intro"
        action={(
          <a className="section-action" href="./ai-radar.html">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h11a2 2 0 0 1 2 2v12a2 2 0 0 0 2 2H7a2 2 0 0 1-2-2zM18 9h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2M8 9h7M8 13h7M8 17h4" /></svg>
            News <span aria-hidden="true">↗</span>
          </a>
        )}
      />

      <ol className="work-list">
        {displayedProjects.map((project, index) => {
          const title = typeof project.title === 'string' ? project.title : t(project.title.key);
          return (
            <li className="work-item" key={title} id={project.id}>
              <span className="work-num">{String(index + 1).padStart(2, '0')}</span>
              <div className="work-main">
                <h3>
                  {project.href ? (
                    <a href={project.href} {...(project.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                      {title} <span className="arrow" aria-hidden="true">↗</span>
                    </a>
                  ) : title}
                </h3>
                <p>{t(project.summary)}</p>
                {project.points && (
                  <ul className="work-points">
                    {project.points.map((point) => <li key={point}>{t(point)}</li>)}
                  </ul>
                )}
                <p className="work-stack">{project.stack}</p>
              </div>
              <div className="work-meta">
                {project.image && (
                  <img className="work-thumb" src={project.image} alt="" width={960} height={600} loading="lazy" decoding="async" />
                )}
                <span className="work-year">{project.year}</span>
                <span className={project.private ? 'work-private' : undefined}>{t(project.status)}</span>
              </div>
            </li>
          );
        })}
      </ol>

      {clientSites.length > 0 && (
        <div className="client-sites" aria-labelledby="client-sites-title">
          <h3 id="client-sites-title">{t('work.clientsTitle')}</h3>
          <p className="client-sites-intro">{t('work.clientsIntro')}</p>
          <ul className="client-grid">
            {clientSites.map((project) => {
              const title = typeof project.title === 'string' ? project.title : t(project.title.key);
              return (
                <li className="client-tile" key={title}>
                  {project.image && (
                    <img src={project.image} alt="" width={960} height={600} loading="lazy" decoding="async" />
                  )}
                  <p className="client-name">
                    {project.href ? (
                      <a href={project.href} {...(project.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                        {title} <span className="arrow" aria-hidden="true">↗</span>
                      </a>
                    ) : title}
                  </p>
                  <p className="client-stack">{project.stack}</p>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

export function Skills() {
  const { t } = useI18n();
  return (
    <section className="section wrap" id="skills" aria-labelledby="skills-title">
      <SectionHead index="04" id="skills-title" title="skills.title" intro="skills.intro" />
      <dl className="skills-grid">
        {SKILLS.map((skill) => (
          <div key={skill.label}>
            <dt>{t(skill.label)}</dt>
            <dd>{typeof skill.value === 'string' ? skill.value : t(skill.value.key)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
