import { useI18n, type MessageKey } from '../i18n/I18nContext';
import { SAP_LOGOS } from '../data/sapLogos';
import { SectionHead } from './Work';

type Block = { title: MessageKey; text: MessageKey; points: MessageKey[]; stack: string };

// SAP from both sides: the warehouse floor first, then the data and AI layer.
const BLOCKS: Block[] = [
  {
    title: 'sap.ops.title',
    text: 'sap.ops.text',
    points: ['sap.ops.p1', 'sap.ops.p2', 'sap.ops.p3'],
    stack: 'SAP S/4HANA EWM · SAP ECC · RF (Zebra, ProGlove) · UAT · SOPs',
  },
  {
    title: 'sap.data.title',
    text: 'sap.data.text',
    points: ['sap.data.p1', 'sap.data.p2', 'sap.data.p3'],
    stack: 'SAP CPI · S/4HANA API · Snowflake · Azure Data Factory · Azure Functions · MCP · Entra ID',
  },
];

const AGENT_POINTS: MessageKey[] = ['sap.agent.p1', 'sap.agent.p2', 'sap.agent.p3'];

export function Sap() {
  const { t } = useI18n();
  return (
    <section className="section wrap" id="sap" aria-labelledby="sap-title">
      <SectionHead index="02" id="sap-title" title="sap.title" intro="sap.intro" />

      <ul className="sap-logos" aria-label={t('sap.logosLabel')}>
        {SAP_LOGOS.map((logo) => (
          <li key={logo.name} style={logo.color ? { ['--brand' as string]: logo.color } : undefined}>
            <svg viewBox={logo.viewBox} role="img" aria-label={logo.name}>
              <path d={logo.d} />
            </svg>
            <span>{logo.name}</span>
          </li>
        ))}
      </ul>

      <div className="sap-grid">
        {BLOCKS.map((block) => (
          <article className="sap-card" key={block.title}>
            <h3>{t(block.title)}</h3>
            <p>{t(block.text)}</p>
            <ul className="work-points">
              {block.points.map((point) => <li key={point}>{t(point)}</li>)}
            </ul>
            <p className="work-stack">{block.stack}</p>
          </article>
        ))}

        <article className="sap-card sap-agent">
          <div className="sap-agent-copy">
            <p className="sap-kicker">{t('sap.agent.kicker')}</p>
            <h3>
              <a href="https://github.com/alvrichh/sap-azure-agent" target="_blank" rel="noreferrer">
                sap-azure-agent <span className="arrow" aria-hidden="true">↗</span>
              </a>
            </h3>
            <p>{t('sap.agent.text')}</p>
            <ul className="work-points">
              {AGENT_POINTS.map((point) => <li key={point}>{t(point)}</li>)}
            </ul>
            <p className="work-stack">Claude Code · OpenAI Codex · MCP · Microsoft Learn · Azure AI Foundry · Bicep · Data Factory · API Management · Logic Apps · Microsoft Graph</p>
          </div>
          <img
            className="sap-agent-img"
            src="./images/projects/sap-azure-agent.svg"
            alt={t('sap.agent.imgAlt')}
            width={1280}
            height={820}
            loading="lazy"
            decoding="async"
          />
        </article>
      </div>
    </section>
  );
}
