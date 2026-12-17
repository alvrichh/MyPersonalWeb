// React Bits components (https://reactbits.dev, MIT + Commons Clause) mounted
// into the plain-HTML echo page. Each one replaces a static fallback that is
// already in echo.html, so the page reads the same without JavaScript.
import { createRoot } from 'react-dom/client';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Noise from './bits/Noise';
import ScrollFloat from './bits/ScrollFloat';
import TextPressure from './bits/TextPressure';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.registerPlugin(ScrollTrigger);

// Work: a horizontal row of projects. On wide screens the section pins and the
// row slides sideways as you scroll down; elsewhere it is a native swipe row.
const gallery = document.getElementById('work');
const wrap = gallery?.querySelector<HTMLElement>('.track-wrap');
const track = gallery?.querySelector<HTMLElement>('.track');
const bar = document.getElementById('workProgress');
if (gallery && wrap && track && bar) {
  const setBar = (p: number) => { bar.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`; };
  const onSwipe = () => setBar(wrap.scrollLeft / Math.max(1, wrap.scrollWidth - wrap.clientWidth));
  wrap.addEventListener('scroll', onSwipe, { passive: true });
  onSwipe();
  gsap.matchMedia().add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
    gallery.classList.add('pinned');
    const distance = () => track.scrollWidth - wrap.clientWidth;
    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: gallery,
        pin: true,
        start: 'top top',
        end: () => `+=${distance()}`,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => setBar(self.progress),
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(track, { clearProps: 'transform' });
      gallery.classList.remove('pinned');
    };
  });
  addEventListener('load', () => ScrollTrigger.refresh());
}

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
