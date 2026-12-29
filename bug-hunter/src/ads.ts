/* Ads. Rewarded ads: the player chooses to watch one for a reward (get back
   up, double the run's coins, one more reroll, a gift of coins). Interstitials:
   between runs only (`interstitial(name)`, when the player starts the next run
   from an end screen), and Google decides whether one shows. Nothing shows
   during play.

   `prepare(spot)` asks the provider for an ad; it resolves with a function
   that plays it (true once it was watched to the end), or with null when no
   ad is available, in which case the page shows no button at all. Which
   provider runs:
   - Google's H5 Games Ads (the AdSense Ad Placement API) when the build has
     VITE_ADSENSE_CLIENT (ca-pub-…); VITE_ADS_TEST=1 asks Google for test ads.
   - On localhost, a fake three-second ad so the buttons can be tried.
   - Otherwise none: no ad buttons anywhere. */

export type AdSpot = 'revive' | 'doubleCoins' | 'reroll' | 'gift';
export type PlayAd = () => Promise<boolean>;
type Provider = {
  name: 'none' | 'dev' | 'h5';
  prepare: (spot: AdSpot) => Promise<PlayAd | null>;
  /** Lets an interstitial show if one is due; resolves once it is over, or at once when there is none. */
  interstitial: (name: string) => Promise<void>;
};
const noBreak = async () => {};

/** What the page does around an ad: quiet the music, and the fake ad's text. */
const hooks = {
  pause: () => {},
  resume: () => {},
  text: { title: 'Ad', skip: 'Close' },
};
export function configureAds(h: Partial<typeof hooks>) {
  Object.assign(hooks, h);
}

const none: Provider = { name: 'none', prepare: async () => null, interstitial: noBreak };

/* A stand-in ad for trying the buttons on localhost: a dark screen counting
   down three seconds. Closing it early gives nothing. */
const dev: Provider = {
  name: 'dev',
  interstitial: noBreak,
  prepare: async () => () =>
    new Promise<boolean>((resolve) => {
      hooks.pause();
      const box = document.createElement('div');
      box.className = 'ad-dev';
      box.innerHTML = `<p class="ad-dev-title"></p><p class="ad-dev-count">3</p><button type="button" class="ad-dev-skip"></button>`;
      box.querySelector('.ad-dev-title')!.textContent = hooks.text.title;
      box.querySelector('.ad-dev-skip')!.textContent = hooks.text.skip;
      document.body.append(box);
      let left = 3;
      const count = box.querySelector('.ad-dev-count')!;
      const timer = window.setInterval(() => {
        left -= 1;
        count.textContent = String(Math.max(0, left));
        if (left <= 0) end(true);
      }, 1000);
      const end = (watched: boolean) => {
        window.clearInterval(timer);
        box.remove();
        hooks.resume();
        resolve(watched);
      };
      box.querySelector('button')!.addEventListener('click', () => end(false));
    }),
};

/* Google's H5 Games Ads. A reward break only calls beforeReward when an ad is
   ready, so prepare() resolves with null when it does not come in time. */
type AdBreak = (o: Record<string, unknown>) => void;
declare global {
  interface Window {
    adsbygoogle?: unknown[];
    adBreak?: AdBreak;
    adConfig?: AdBreak;
    googlefc?: {
      callbackQueue?: Array<Record<string, () => void>>;
      showRevocationMessage?: () => void;
    };
  }
}
function h5(test: boolean): Provider {
  // The AdSense loader is in game.html so Google's configured Privacy &
  // messaging CMP can be the first consent layer on this document.
  const tag = document.querySelector<HTMLScriptElement>('script[src*="adsbygoogle.js"]');
  if (tag && test) tag.dataset.adbreakTest = 'on';
  window.adsbygoogle = window.adsbygoogle || [];
  const push: AdBreak = (o) => void window.adsbygoogle!.push(o);
  window.adBreak = window.adConfig = push;
  push({ preloadAdBreaks: 'on', sound: 'on' });
  return {
    name: 'h5',
    interstitial: (name) =>
      new Promise<void>((resolve) => {
        let started = false;
        let over = false;
        const end = () => {
          if (over) return;
          over = true;
          resolve();
        };
        // No word from Google in time (the ad script blocked or slow): carry on without one.
        window.setTimeout(() => { if (!started) end(); }, 1500);
        push({
          type: 'next',
          name,
          beforeAd: () => { started = true; hooks.pause(); },
          afterAd: () => hooks.resume(),
          adBreakDone: end,
        });
      }),
    prepare: (spot) =>
      new Promise((resolve) => {
        let offered = false;
        let done: ((watched: boolean) => void) | null = null;
        const offer = (play: PlayAd | null) => {
          if (offered) return;
          offered = true;
          resolve(play);
        };
        window.setTimeout(() => offer(null), 2500);
        push({
          type: 'reward',
          name: spot,
          beforeAd: () => hooks.pause(),
          afterAd: () => hooks.resume(),
          beforeReward: (showAdFn: () => void) =>
            offer(() => new Promise<boolean>((r) => { done = r; showAdFn(); })),
          adViewed: () => done?.(true),
          adDismissed: () => done?.(false),
          adBreakDone: () => {
            offer(null);
            done?.(false);
          },
        });
      }),
  };
}

const env = import.meta.env;
const client = typeof env.VITE_ADSENSE_CLIENT === 'string' ? env.VITE_ADSENSE_CLIENT.trim() : '';
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
let provider: Provider | null = null;
if (client) provider = h5(env.VITE_ADS_TEST === '1');
const current = () => provider ?? (local ? (provider = dev) : none);

/** Reopen Google's published privacy message so a player can change or
 * withdraw their choice. Queue the call because the AdSense/CMP scripts load
 * asynchronously. */
export function openPrivacySettings() {
  const googlefc = window.googlefc ?? (window.googlefc = {});
  if (googlefc.showRevocationMessage) {
    googlefc.showRevocationMessage();
    return;
  }
  googlefc.callbackQueue = googlefc.callbackQueue || [];
  googlefc.callbackQueue.push({ CONSENT_API_READY: () => window.googlefc?.showRevocationMessage?.() });
}

export const ads = {
  /** Whether any ad can ever show here (the page hides the ad buttons when not). */
  get enabled() {
    return current().name !== 'none';
  },
  prepare: (spot: AdSpot) => current().prepare(spot),
  interstitial: (name: string) => current().interstitial(name),
};
