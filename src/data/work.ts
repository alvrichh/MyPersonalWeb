import type { MessageKey } from '../i18n/I18nContext';
import { BUG_HUNTER } from './contact';

// Selected work, in the order it appears on the home page.

export type Project = {
  /** A literal name, or a message key when the name is translated. */
  title: string | { key: MessageKey };
  href?: string;
  external?: boolean;
  summary: MessageKey;
  points?: MessageKey[];
  stack: string;
  year: string;
  status: MessageKey;
  /** Private client work: the status is shown in the accent colour. */
  private?: boolean;
  /** Screenshot or cover, 960×600, under static/images/projects/. */
  image?: string;
  /** A website made for a client: listed small, in its own grid. */
  client?: boolean;
  /** Anchor id for the row, so other sections can link to it. */
  id?: string;
};

export const PROJECTS: Project[] = [
  {
    title: { key: 'sap.title' },
    id: 'project-sap',
    summary: 'sap.intro',
    points: ['sap.ops.text', 'sap.ops.p3', 'sap.data.text', 'sap.data.p1', 'sap.data.p3'],
    stack: 'SAP S/4HANA EWM · SAP ECC · SAP CPI · S/4HANA API · Snowflake · Azure Data Factory · Azure Functions · MCP · Entra ID',
    year: '2024 –',
    status: 'work.live',
    image: './images/projects/sap-ai.jpg',
  },
  {
    title: { key: 'work.flow.title' },
    summary: 'work.bkd',
    stack: 'Flask · Azure SQL · Microsoft Graph · TSS API · Docker · Render',
    year: '2026',
    status: 'work.private',
    private: true,
  },
  {
    title: { key: 'work.sync.title' },
    summary: 'work.sync.summary',
    points: ['work.sync.p1', 'work.sync.p2', 'work.sync.p3', 'work.sync.p4', 'work.sync.p5'],
    stack: 'Microsoft Entra ID · JWT · RBAC · SAP S/4HANA API · Snowflake · SMTP · In-house AI',
    year: '2026',
    status: 'work.private',
    private: true,
  },
  {
    title: 'Video Free Generator',
    id: 'project-video-free-generator',
    href: 'https://github.com/alvrichh/Video-Free-Generator',
    external: true,
    summary: 'work.video.summary',
    points: ['work.video.p1', 'work.video.p2', 'work.video.p3'],
    stack: 'Python · FFmpeg · Ollama · ComfyUI · Wikimedia Commons · Pexels · Render · ChatGPT',
    year: '2026',
    status: 'work.open',
    image: './images/projects/video-free-generator.jpg',
  },
  {
    title: 'sap-azure-agent',
    id: 'project-sap-azure-agent',
    href: 'https://github.com/alvrichh/sap-azure-agent',
    external: true,
    summary: 'sap.agent.text',
    points: ['sap.agent.p1', 'sap.agent.p2', 'sap.agent.p3'],
    stack: 'Claude Code · OpenAI Codex · MCP · Microsoft Learn · Azure AI Foundry · Bicep · Data Factory · API Management · Logic Apps · Microsoft Graph',
    year: '2026',
    status: 'work.open',
    image: './images/projects/sap-azure-agent.jpg',
  },
  {
    title: 'Meraki NetOps assistant',
    id: 'project-meraki-netops',
    href: 'https://github.com/alvrichh/meraki-netops-assistant',
    external: true,
    summary: 'work.meraki.summary',
    points: ['work.meraki.p1', 'work.meraki.p2', 'work.meraki.p3'],
    stack: 'Python · MCP · Cisco Meraki Dashboard API v1 · Claude Code · Codex · Gemini CLI',
    year: '2026',
    status: 'work.open',
    image: './images/projects/meraki-netops.jpg',
  },
  {
    title: 'Bug Hunter',
    href: BUG_HUNTER,
    external: true,
    summary: 'work.bugHunter',
    stack: 'TypeScript · Canvas 2D · Web Audio · PeerJS (WebRTC) · Vite',
    year: '2026',
    status: 'work.playable',
    image: './images/projects/bug-hunter.jpg',
  },
  {
    title: 'Cartoon Siege',
    href: 'https://cartoon-siege.onrender.com',
    external: true,
    summary: 'work.cartoonSiege',
    stack: 'TypeScript · Canvas 2D · Web Audio · PeerJS (WebRTC) · Vite · Render',
    year: '2026',
    status: 'work.playable',
    image: './images/projects/cartoon-siege.jpg',
  },
  {
    title: 'MonsterBroker',
    href: 'https://monsterbroker.onrender.com',
    external: true,
    summary: 'work.monster',
    stack: 'Python · FastAPI · React · Vite · JWT · Docker · Claude API',
    year: '2023 –',
    status: 'work.open',
    image: './images/projects/monsterbroker.jpg',
  },
  {
    title: 'Stratton.app',
    href: 'https://strattonapp-front.onrender.com',
    external: true,
    summary: 'work.strattonApp',
    stack: 'Java · Spring Boot · Spring Security · Angular',
    year: '2024',
    status: 'work.degree',
    image: './images/projects/stratton-app.jpg',
  },
  {
    title: 'Live AI Radar',
    href: './ai-radar.html',
    summary: 'work.radar',
    stack: 'Node.js · GitHub Actions · RSS · JSON',
    year: '2026',
    status: 'work.live',
    image: './images/projects/radar.jpg',
  },
  {
    title: 'NeuroLink AI',
    href: 'https://neurolink-ai-omega.vercel.app',
    external: true,
    summary: 'work.neurolink',
    stack: 'Next.js · React · Tailwind CSS · Vercel',
    year: '2026',
    status: 'work.liveSite',
    image: './images/projects/neurolink.jpg',
  },
  {
    title: 'Spain Motorcars',
    href: 'https://spainmotorcars.vercel.app',
    external: true,
    summary: 'work.smc',
    stack: 'HTML · SCSS · JavaScript · Webpack · Vercel',
    year: '2026',
    status: 'work.liveSite',
    image: './images/projects/spainmotorcars.jpg',
    client: true,
  },
  {
    title: 'Nano GS',
    href: 'https://nanogs-magic.onrender.com',
    external: true,
    summary: 'work.nano',
    stack: 'HTML · CSS · JavaScript · Render',
    year: '2026',
    status: 'work.liveSite',
    image: './images/projects/nano-gs.jpg',
    client: true,
  },
  {
    title: 'Butakeando',
    href: 'https://buta-keando.vercel.app',
    external: true,
    summary: 'work.butakeando',
    stack: 'React · FastAPI · PostgreSQL · Stripe · Docker · Render',
    year: '2026',
    status: 'work.liveSite',
    image: './images/projects/butakeando.jpg',
    client: true,
  },
  {
    title: 'DEVOO Imports',
    href: 'https://devooimports.vercel.app',
    external: true,
    summary: 'work.devoo',
    stack: 'Vite · SCSS · JavaScript · GSAP',
    year: '2026',
    status: 'work.liveSite',
    image: './images/projects/devoo.jpg',
    client: true,
  },
  {
    title: 'This site',
    href: 'https://github.com/alvrichh/MyPersonalWeb',
    external: true,
    summary: 'work.site',
    stack: 'React · TypeScript · SCSS · Vite · GitHub Actions · Vercel',
    year: '2024 –',
    status: 'work.open',
    image: './images/projects/portfolio.jpg',
  },
  {
    title: 'ALVRICH editorial',
    href: './echo.html',
    summary: 'work.echo',
    stack: 'HTML · CSS · JavaScript',
    year: '2026',
    status: 'work.personal',
    image: './images/projects/echo.jpg',
  },
  {
    title: { key: 'off.calTitle' },
    href: './calendar.html',
    summary: 'work.calendar',
    stack: 'JavaScript · CSS · JSON · localStorage',
    year: '2026',
    status: 'work.personal',
    image: './images/projects/calendar.jpg',
  },
  {
    title: 'Bubble Planning OS',
    href: './planning.html',
    summary: 'work.planning',
    stack: 'HTML · CSS · JavaScript · localStorage',
    year: '2026',
    status: 'work.personal',
    image: './images/projects/bubble.jpg',
  },
  {
    title: 'alvrich gym',
    href: './gym.html',
    summary: 'work.gym',
    stack: 'HTML · CSS · JavaScript',
    year: '2026',
    status: 'work.personal',
    image: './images/projects/gym.jpg',
  },
];

export const SKILLS: { label: MessageKey; value: string | { key: MessageKey } }[] = [
  { label: 'skills.langs', value: 'Python, Java, JavaScript, TypeScript, SQL' },
  { label: 'skills.frameworks', value: 'React, Angular, Node.js, Express, Spring Boot, Django, Flask' },
  { label: 'skills.cloud', value: 'Azure, Azure SQL, Microsoft Graph, REST, Docker, Render, Vercel' },
  { label: 'skills.auth', value: 'OAuth2, JWT, Microsoft identity, CORS, API security' },
  { label: 'skills.data', value: 'PostgreSQL, MySQL, MongoDB, Pandas, Power BI, Excel' },
  { label: 'skills.business', value: 'SAP S/4HANA EWM, CRM, ServiceNow, SharePoint' },
  { label: 'skills.ai', value: { key: 'skills.aiList' } },
  { label: 'skills.ways', value: { key: 'skills.waysList' } },
];
