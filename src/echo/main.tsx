// React Bits components (https://reactbits.dev, MIT + Commons Clause) mounted
// into the plain-HTML echo page. Each one replaces a static fallback that is
// already in echo.html, so the page reads the same without JavaScript.
import { createRoot } from 'react-dom/client';
import Noise from './bits/Noise';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function mount(id: string, node: React.ReactNode) {
  const el = document.getElementById(id);
  if (el) createRoot(el).render(node);
}

// Film grain over the whole page: the black-and-white photos read like print.
if (!reduceMotion) {
  mount('rb-noise', <Noise fixed opacity={0.09} fps={12} contrast={0.7} blendMode="overlay" zIndex={60} />);
}
