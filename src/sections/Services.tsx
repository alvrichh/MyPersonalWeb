import { useEffect, useRef } from 'react';
import { useI18n, type MessageKey } from '../i18n/I18nContext';
import { useScrollProgress } from './Tools';

type Service = { title: MessageKey; text: MessageKey; href: string; link: MessageKey; thumb?: string };

// What I sell: outcomes built from the tools above, not websites.
const SERVICES: Service[] = [
  { title: 'services.agents.title', text: 'services.agents.text', href: '#tool-meraki', link: 'services.example' },
  { title: 'services.sap.title', text: 'services.sap.text', href: '#sap', link: 'services.example', thumb: './images/projects/sap-azure-agent.svg' },
  { title: 'services.automate.title', text: 'services.automate.text', href: '#work', link: 'services.example' },
  { title: 'services.adapt.title', text: 'services.adapt.text', href: '#tools', link: 'services.tools', thumb: './images/projects/video-free-generator.jpg' },
];

// Words light up as the manifesto crosses the viewport.
const manifestoProgress = (rect: DOMRect, viewport: number) =>
  (viewport * 0.85 - rect.top) / (rect.height + viewport * 0.35);

/** Split into words, or into characters for scripts written without spaces. */
const split = (text: string) => (/\s/.test(text.trim()) ? text.split(/(\s+)/) : Array.from(text));

export function Services() {
  const { t } = useI18n();
  const manifesto = useRef<HTMLParagraphElement>(null);
  const list = useRef<HTMLDivElement>(null);
  useScrollProgress(manifesto, manifesto, '--lit', manifestoProgress);

  // Light each word by its position against --lit.
  const parts = split(t('services.manifesto'));
  const words = parts.filter((part) => part.trim()).length;
  let word = 0;

  // Service rows rise in one after another.
  useEffect(() => {
    const rows = list.current?.querySelectorAll('.echo-service');
    if (!rows || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      observer.unobserve(entry.target);
    }), { threshold: 0.15 });
    rows.forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="echo-services" id="services" aria-labelledby="services-title">
      <div className="echo-fade" aria-hidden="true" />
      <div className="wrap">
        <div className="echo-rule"><span>Álvaro Rodríguez Molina</span><span>{t('services.manifestoLabel')}</span></div>
        <p className="echo-manifesto" ref={manifesto} style={{ ['--words' as string]: words }}>
          {parts.map((part, i) => {
            if (!part.trim()) return part;
            const index = word++;
            return <span key={i} className="echo-word" style={{ ['--i' as string]: index }}>{part}</span>;
          })}
        </p>

        <header className="echo-services-head">
          <p className="section-index">02</p>
          <h2 id="services-title" className="echo-services-title">{t('services.title')}</h2>
          <p className="echo-intro">{t('services.intro')}</p>
        </header>

        <div className="echo-service-list" ref={list}>
          {SERVICES.map((service, index) => (
            <article className="echo-service" key={service.title}>
              <h3>{t(service.title)}</h3>
              <span className="echo-num">( {String(index + 1).padStart(2, '0')} )</span>
              <p>{t(service.text)}</p>
              <a className="echo-more" href={service.href}>{t(service.link)} <span aria-hidden="true">→</span></a>
              {service.thumb && <img className="echo-thumb" src={service.thumb} alt="" width={960} height={600} loading="lazy" decoding="async" />}
            </article>
          ))}
        </div>

        <p className="echo-webs">
          {t('services.webs')} <a href="#client-sites-title">{t('services.websLink')} <span aria-hidden="true">→</span></a>
        </p>
        <a className="button button-primary echo-cta" href="#contact">{t('services.cta')}</a>
      </div>
    </section>
  );
}
