import type { MessageKey } from '../i18n/I18nContext';

// Tools people can use today: the first thing the home page sells.

export type ToolLink = { label: MessageKey; href: string; primary?: boolean };

/** What the card shows beside its copy: a picture, or a short agent exchange. */
export type ToolVisual =
  | { kind: 'image'; src: string; width: number; height: number; alt: MessageKey; credit?: { text: string; href: string } }
  | { kind: 'chat'; ask: MessageKey; answer: MessageKey[] };

export type Tool = {
  id: string;
  name: string;
  kicker: MessageKey;
  pitch: MessageKey;
  text: MessageKey;
  points: MessageKey[];
  audience: MessageKey;
  links: ToolLink[];
  stack: string;
  visual: ToolVisual;
};

export const TOOLS: Tool[] = [
  {
    id: 'video',
    name: 'Video Free Generator',
    kicker: 'tools.video.kicker',
    pitch: 'tools.video.pitch',
    text: 'tools.video.text',
    points: ['tools.video.p1', 'tools.video.p2', 'tools.video.p3'],
    audience: 'tools.video.for',
    links: [
      { label: 'tools.watch', href: 'https://github.com/alvrichh/Video-Free-Generator/blob/main/examples/field-notes.mp4', primary: true },
      { label: 'tools.code', href: 'https://github.com/alvrichh/Video-Free-Generator' },
    ],
    stack: 'Python · FFmpeg · Ollama · ComfyUI · Wikimedia Commons · Pexels · Render · ChatGPT',
    visual: {
      kind: 'image',
      src: './images/projects/video-free-generator.jpg',
      width: 1280,
      height: 720,
      alt: 'tools.video.imgAlt',
      credit: {
        text: 'Footage: Lubo Ondrasko, CC BY 3.0',
        href: 'https://commons.wikimedia.org/wiki/File:Red_fox_(Vulpes_vulpes)_looking_for_a_mouse.webm',
      },
    },
  },
  {
    id: 'sap',
    name: 'sap-azure-agent',
    kicker: 'sap.agent.kicker',
    pitch: 'tools.sap.pitch',
    text: 'sap.agent.text',
    points: ['sap.agent.p1', 'sap.agent.p2', 'sap.agent.p3'],
    audience: 'tools.sap.for',
    links: [
      { label: 'tools.code', href: 'https://github.com/alvrichh/sap-azure-agent', primary: true },
    ],
    stack: 'Claude Code · OpenAI Codex · MCP · Microsoft Learn · Azure AI Foundry · Bicep · Data Factory · API Management · Logic Apps · Microsoft Graph',
    visual: {
      kind: 'image',
      src: './images/projects/sap-azure-agent.svg',
      width: 1280,
      height: 820,
      alt: 'sap.agent.imgAlt',
    },
  },
  {
    id: 'meraki',
    name: 'Meraki NetOps assistant',
    kicker: 'tools.meraki.kicker',
    pitch: 'tools.meraki.pitch',
    text: 'tools.meraki.text',
    points: ['tools.meraki.p1', 'tools.meraki.p2', 'tools.meraki.p3'],
    audience: 'tools.meraki.for',
    links: [
      { label: 'tools.code', href: 'https://github.com/alvrichh/meraki-netops-assistant', primary: true },
    ],
    stack: 'Python · MCP · Cisco Meraki Dashboard API v1 · Claude Code · Codex · Gemini CLI',
    visual: {
      kind: 'chat',
      ask: 'tools.meraki.ask',
      answer: ['tools.meraki.a1', 'tools.meraki.a2', 'tools.meraki.a3'],
    },
  },
  {
    id: 'jobs',
    name: 'Job Search Agent',
    kicker: 'tools.jobs.kicker',
    pitch: 'tools.jobs.pitch',
    text: 'tools.jobs.text',
    points: ['tools.jobs.p1', 'tools.jobs.p2', 'tools.jobs.p3'],
    audience: 'tools.jobs.for',
    links: [
      { label: 'tools.base', href: 'https://github.com/MadsLorentzen/ai-job-search' },
    ],
    stack: 'Claude Code · Agent skills · Python · Bun · LaTeX · Gmail',
    visual: {
      kind: 'chat',
      ask: 'tools.jobs.ask',
      answer: ['tools.jobs.a1', 'tools.jobs.a2', 'tools.jobs.a3'],
    },
  },
];
