// React Bits components (https://reactbits.dev, MIT + Commons Clause) mounted
// into the plain-HTML echo page. Each one replaces a static fallback that is
// already in echo.html, so the page reads the same without JavaScript.
import { createRoot } from 'react-dom/client';
import Noise from './bits/Noise';
import ScrollFloat from './bits/ScrollFloat';
import TextPressure from './bits/TextPressure';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function mount(id: string, node: React.ReactNode) {
  const el = document.getElementById(id);
  if (el) createRoot(el).render(node);
}

// Film grain over the whole page: the black-and-white photos read like print.
if (!reduceMotion) {
  mount('rb-noise', <Noise fixed opacity={0.09} fps={12} contrast={0.7} blendMode="overlay" zIndex={60} />);
}

// Big condensed titles float in letter by letter as they scroll into view.
if (!reduceMotion) {
  mount(
    'rb-services',
    <ScrollFloat containerClassName="services-title" effect="float" stagger={0.03} scrollStart="center bottom+=40%" scrollEnd="bottom bottom-=30%">
      Services
    </ScrollFloat>,
  );
  mount(
    'rb-seville',
    <ScrollFloat containerClassName="services-title" effect="float" stagger={0.03} scrollStart="center bottom+=40%" scrollEnd="bottom bottom-=30%">
      Sevilla
    </ScrollFloat>,
  );
  mount(
    'rb-contact',
    <ScrollFloat containerClassName="contact-title" effect="float" stagger={0.03} scrollStart="center bottom+=40%" scrollEnd="bottom bottom-=30%">
      Get in touch
    </ScrollFloat>,
  );
}

// "Let's Cook" stretches and thickens under the cursor (a slow wave on touch).
mount(
  'rb-cook',
  <TextPressure
    text="LET'S COOK"
    textColor="#ffffff"
    flex
    width
    weight
    italic={false}
    alpha={false}
    idle={reduceMotion ? 'none' : 'wave'}
    idleSpeed={0.8}
    minFontSize={36}
  />,
);
