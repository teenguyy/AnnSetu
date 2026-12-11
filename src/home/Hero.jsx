import React, { useEffect, useRef, useState } from 'react';
import { FaHandHoldingHeart, FaPeopleGroup, FaPersonWalkingArrowRight, FaStore, FaArrowRight, FaRegStar } from 'react-icons/fa6';
import { gsap, useGsap } from '../anim.js';
import { db, configured } from '../lib.js';

export function HeroHands() {
  return (
    <svg className="hands" viewBox="0 0 600 640" role="img" aria-label="A hand offers a red apple to an open palm">
      <defs>
        <linearGradient id="hdEdgeFade" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="white" stopOpacity="0" /><stop offset=".16" stopColor="white" />
          <stop offset=".83" stopColor="white" /><stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <clipPath id="hdGiverClip">
          <path d="M0 0H600V392L470 394L380 390L350 388L300 390L228 410L188 449L0 455Z" />
        </clipPath>
        <clipPath id="hdReceiverClip">
          <path d="M0 455L188 449L228 410L300 390L350 388L380 390L470 394L600 392V640H0Z" />
        </clipPath>
        <mask id="hdEdgeMask" maskContentUnits="objectBoundingBox">
          <rect width="1" height="1" fill="url(#hdEdgeFade)" />
        </mask>
      </defs>
      <path id="hdDotPath" d="M78 263 C115 141 230 101 320 192" fill="none" stroke="#FFE28A"
        strokeWidth="1.6" strokeDasharray="2 9" strokeLinecap="round" opacity=".75" />
      <circle className="hd-dot" cx="0" cy="0" r="4" fill="#FFE28A" />
      <g className="hd-star" transform="translate(78 263)">
        <circle r="13" fill="#FFE28A" opacity=".16" />
        <path d="M0 -17 L2.5 -2.5 L17 0 L2.5 2.5 L0 17 L-2.5 2.5 L-17 0 L-2.5 -2.5 Z" fill="#FFE28A" />
      </g>
      <g className="hd-giver" clipPath="url(#hdGiverClip)">
        <image href="assets/landing/apple-handoff-grey.webp" mask="url(#hdEdgeMask)" x="0" y="14" width="600" height="600" />
      </g>
      <g className="hd-receiver" clipPath="url(#hdReceiverClip)">
        <image href="assets/landing/apple-handoff-grey.webp" mask="url(#hdEdgeMask)" x="0" y="14" width="600" height="600" />
      </g>
    </svg>
  );
}

export function HeroCollage() {
  return (
    <svg className="collage" viewBox="0 0 520 620" role="img" aria-label="An illustration of food being loaded into a Food for All van">
      <defs>
        <path id="clArchShape" d="M68 598V246C68 116 161 50 287 50s218 66 218 196v352Z" />
        <clipPath id="clArch"><use href="#clArchShape" /></clipPath>
        <linearGradient id="clSky" x2="0" y2="1">
          <stop stopColor="#163650" /><stop offset="1" stopColor="#5C8490" />
        </linearGradient>
        <linearGradient id="clGround" x2="0" y2="1">
          <stop stopColor="#33576A" /><stop offset="1" stopColor="#16364B" />
        </linearGradient>
        <linearGradient id="clVan" x2="0" y2="1">
          <stop stopColor="#32536C" /><stop offset="1" stopColor="#132B3E" />
        </linearGradient>
        <pattern id="clGrain" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="2" r=".65" fill="#EADBA9" opacity=".2" />
          <circle cx="5" cy="5" r=".5" fill="#0B2236" opacity=".25" />
        </pattern>
      </defs>
      <circle cx="178" cy="262" r="146" fill="#C6A865" opacity=".22" />
      <g clipPath="url(#clArch)">
        <g className="cl-scene">
          <path d="M48 36h480v578H48z" fill="url(#clSky)" />
          <circle cx="374" cy="177" r="65" fill="#E9CC8E" opacity=".8" />
          <path d="M65 290c97-48 173-32 223 0s112 41 239-22v188H65Z" fill="#577786" />
          <path d="M85 410V247h140v163m-98 0v-82a27 27 0 0154 0v82m52 0V264h117v146m-83 0v-73a23 23 0 0146 0v73" fill="#3E6176" fillRule="evenodd" />
          <path d="M74 247h162m-4 17h128M90 281h128m19 16h107" stroke="#B5BAB0" strokeOpacity=".38" strokeWidth="2" />
          <path d="M64 402h456v213H64z" fill="url(#clGround)" />
          <path d="M62 529h458M60 573h460m-302-44-59 69m237-69 57 69" fill="none" stroke="#9BAEB1" strokeOpacity=".23" strokeWidth="2" />
          <path d="M130 500c88-16 300-15 380 1v17H130Z" fill="#0C253A" opacity=".55" />
          <g>
            <path d="M213 326h212q20 0 25 22l13 41 26 14q14 8 14 24v46H173v-99q0-48 40-48Z" fill="url(#clVan)" stroke="#152C40" strokeWidth="3" />
            <path d="M410 347h24l13 42h-37Z" fill="#7795A1" stroke="#B6C0BA" strokeWidth="2" />
            <path d="M417 351h13l11 35h-24Z" fill="#4B7083" />
            <path d="M188 351h199v93H188Z" fill="#223E56" stroke="#8C9DA2" strokeOpacity=".62" strokeWidth="1.2" />
            <path d="M205 368h165m-165 59h165" stroke="#CAA96D" strokeWidth="1" opacity=".8" />
            <text x="288" y="405" textAnchor="middle" fontFamily="Georgia, serif" fontSize="22" letterSpacing="1.8" fill="#FFEDCA">FOOD FOR ALL</text>
            <path d="M179 450h315m-86-49v46m12-34h14" fill="none" stroke="#ABBCBA" strokeOpacity=".68" strokeWidth="2" />
            <path d="M470 420h22v9h-16Z" fill="#EBC987" />
            <path d="M174 443h6v13h-6Z" fill="#BD795D" />
            <path d="M170 468h336v11H170Z" fill="#78909B" />
            <g fill="#0F2333" stroke="#758991" strokeWidth="2">
              <circle cx="229" cy="477" r="24" /><circle cx="448" cy="477" r="24" />
            </g>
            <g fill="#47677B" stroke="#B5B9AB">
              <circle cx="229" cy="477" r="12" /><circle cx="448" cy="477" r="12" />
            </g>
          </g>
          <g stroke="#18364B" strokeWidth="2" strokeLinejoin="round">
            <path d="m96 506 4-57h18l-2 57m22 0-8-56h18l10 56" fill="#17364A" />
            <path d="M98 402q15-10 30 3l16 44h-48Z" fill="#B5A777" />
            <path d="m122 411 22 27 24-3" fill="none" stroke="#CAB490" strokeWidth="8" strokeLinecap="round" />
            <path d="M101 386q2-11 13-11t13 12q0 13-12 15-13-1-14-16Z" fill="#AA856C" />
            <path d="M101 386q-2-17 14-16 13 0 15 11l-8-2-8 4Z" fill="#183347" />
            <path d="m142 431 41-3v28h-41Z" fill="#B3915C" />
            <path d="M149 437h27m-27 7h27m-27 7h27" stroke="#F2D292" strokeWidth="1" />
          </g>
          <path d="M47 45h480v573H47Z" fill="url(#clGrain)" pointerEvents="none" />
        </g>
      </g>
      <use href="#clArchShape" fill="none" stroke="#E8C77E" strokeWidth="2" opacity=".76" />
      <g className="cl-leaves" fill="none" stroke="#B9AF79" strokeWidth="1.3" strokeLinecap="round" opacity=".77">
        <path d="M465 591q16-49 40-67m-31 43q-8-14-3-26 12 9 9 19m5-10q1-20 17-26-1 15-14 24m-26 31q-13-14-10-26 13 9 14 17" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ live impact card (real data only) */
function useImpact() {
  const [d, setD] = useState(undefined);
  useEffect(() => {
    if (!configured) { setD(null); return; }
    db.rpc('public_impact').then((r) => setD(!r.error && r.data && r.data[0] ? r.data[0] : null), () => setD(null));
  }, []);
  return d;
}

function ImpactCard() {
  const d = useImpact();
  const ref = useRef(null);
  const hasData = d && (Number(d.units) || Number(d.ngos) || Number(d.donations));
  const items = hasData ? [[d.units, 'Units shared'], [d.ngos, 'Verified NGOs'], [d.donations, 'Pickups done']] : [];
  useEffect(() => {
    if (!hasData || !ref.current) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tweens = [...ref.current.querySelectorAll('[data-n]')].map((el) => {
      const n = Number(el.getAttribute('data-n')) || 0;
      if (reduce) { el.textContent = n.toLocaleString('en-IN'); return null; }
      const o = { v: 0 };
      return gsap.to(o, { v: n, duration: 1.6, delay: 1.2, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-IN'); } });
    });
    return () => tweens.forEach((t) => t && t.kill());
  }, [hasData]); // eslint-disable-line
  return (
    <a className="impact-card" href="#impact" ref={ref} aria-label="Our impact, live from the AnnSetu database">
      <span className="ic-pill">Our Impact <FaRegStar aria-hidden="true" /></span>
      {d === undefined ? <div className="ic-row"><span className="ic-skel" /><span className="ic-skel" /><span className="ic-skel" /></div>
        : !hasData ? <p className="ic-empty">Live numbers appear here after the first confirmed pickup. We never show invented figures.</p>
          : (
            <div className="ic-row">
              {items.map(([n, l]) => <div key={l} className="ic-item"><b data-n={Number(n) || 0}>0</b><span>{l}</span></div>)}
            </div>
          )}
    </a>
  );
}

/* ------------------------------------------------------------------ journey band (bottom wave) */
const BAND = [
  [FaStore, 'Donor', 'Shares food'],
  [FaHandHoldingHeart, 'NGO', 'Receives food'],
  [FaPersonWalkingArrowRight, 'Representative', 'Collects food'],
  [FaPeopleGroup, 'Community', 'Gets food'],
];
function JourneyBand() {
  return (
    <div className="band">
      <svg className="band-wave" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 70 C 240 10, 420 120, 720 70 S 1200 20, 1440 80 L1440 220 L0 220 Z" fill="#F5D98B" />
        <path d="M0 70 C 240 10, 420 120, 720 70 S 1200 20, 1440 80" fill="none" stroke="#FFE28A" strokeWidth="6" />
      </svg>
      <div className="band-in">
        <p className="band-title">The AnnSetu <span>Journey</span>
          <svg viewBox="0 0 80 30" aria-hidden="true"><path d="M2 20 C 20 30, 50 28, 74 10 M64 8 L75 9 L70 19" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </p>
        <ol className="band-steps">
          {BAND.map(([Icon, t, s], i) => (
            <li key={t} style={{ '--i': i }}>
              <span className="bs-ic"><Icon aria-hidden="true" /></span>
              <b>{t}</b><small>{s}</small>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ hero */
const LINE1 = ['Good', 'food', 'deserves\u00a0a'];
const LINE2 = ['second', 'journey.'];

export default function Hero({ donateHref }) {
  const ref = useRef(null);
  useGsap(ref, (reduced) => {
    const q = (s) => ref.current.querySelector(s);
    if (reduced) return undefined;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.fromTo('.hd-giver', { x: 94, y: -110, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 1.85 }, 0.2)
      .fromTo('.hd-receiver', { x: -88, y: 102, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 1.85 }, 0.34)
      .from('.hero-h .wi', { yPercent: 115, duration: 1.1, stagger: 0.07, ease: 'expo.out' }, 0.15)
      .from('.hero-kick, .hero-sub, .hero-cta > *', { autoAlpha: 0, y: 20, duration: 0.9, stagger: 0.09 }, 0.6)
      .fromTo('.collage', { clipPath: 'inset(100% 0 0 0 round 40px)' }, { clipPath: 'inset(0% 0 0 0 round 40px)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.3)
      .from('.band', { yPercent: 40, autoAlpha: 0, duration: 1.1 }, 0.9)
      .from('.impact-card', { y: 30, autoAlpha: 0, duration: 0.9 }, 1.1);
    // gentle idle motion (transform-only, long loops)
    const idle = [
      gsap.to('.hd-giver', { y: -5, x: 2, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.3 }),
      gsap.to('.hd-receiver', { y: 5, x: -2, duration: 3.8, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.4 }),
      gsap.to('.hd-star', { scale: 1.25, opacity: 0.7, transformOrigin: '50% 50%', duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to('.hd-dot', { motionPath: { path: '#hdDotPath', align: '#hdDotPath', alignOrigin: [0.5, 0.5] }, duration: 5, ease: 'none', repeat: -1 }),
      gsap.to('.cl-scene', { scale: 1.03, transformOrigin: '50% 60%', duration: 14, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to('.cl-leaves', { rotate: 2, transformOrigin: '50% 100%', duration: 4, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to('.hb-shape', { x: (i) => (i % 2 ? 14 : -14), y: (i) => (i % 2 ? -10 : 10), duration: (i) => 12 + i * 3, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to('.hb-cloud', { x: (i) => (i % 2 ? 30 : -24), duration: (i) => 18 + i * 4, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to('.hb-leaf', { rotate: (i) => (i % 2 ? 3 : -3), transformOrigin: '50% 100%', duration: (i) => 3.5 + i, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
    ];
    // The idle loops repaint the masked hand images and SVG shapes every frame. Run them only while the
    // hero is on screen AND the page is still: during a scroll they pause (the drift is too slow to see
    // stop) and resume 200 ms after scrolling ends. Measured on a 6x-throttled phone profile:
    // scrolling the hero went from ~44 janky frames per 2 s to ~1.
    let visible = true, scrolling = false, idleTimer = 0;
    const sync = () => idle.forEach((t) => (visible && !scrolling ? t.resume() : t.pause()));
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); });
    io.observe(ref.current);
    const onScroll = () => {
      // Scrolling during the ~3 s intro: jump the intro to its final frame (same end state) instead of
      // animating clip-paths and masked images underneath a scroll, which is what stutters on phones.
      if (tl.isActive()) tl.progress(1);
      if (!scrolling) { scrolling = true; sync(); }
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { scrolling = false; sync(); }, 200);
    };
    addEventListener('scroll', onScroll, { passive: true });
    void q;
    return () => { io.disconnect(); removeEventListener('scroll', onScroll); clearTimeout(idleTimer); };
  });

  return (
    <section className="hero-x" ref={ref} aria-labelledby="hero-h" data-dark>
      {/* layered background: curved ocean + butter shapes, clouds, leaves */}
      <div className="hero-bg" aria-hidden="true">
        <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <path className="hb-shape" d="M-80 120 C 200 40, 420 160, 560 380 C 660 540, 560 760, 340 940 L -80 940 Z" fill="#164B70" />
          <path className="hb-shape" d="M900 -60 C 1060 80, 1300 60, 1520 -40 L1520 420 C 1360 380, 1180 330, 1040 200 C 960 120, 920 40, 900 -60 Z" fill="#287FA6" opacity=".55" />
          <path className="hb-shape" d="M1180 150 C 1300 160, 1420 260, 1500 420 L1500 700 C 1380 660, 1260 560, 1220 420 C 1190 320, 1170 230, 1180 150 Z" fill="#F5D98B" opacity=".9" />
          <path className="hb-shape" d="M-60 600 C 120 560, 260 640, 380 760 L -60 760 Z" fill="#287FA6" opacity=".45" />
          <g className="hb-cloud" fill="#A8D9E9" opacity=".22"><ellipse cx="780" cy="860" rx="220" ry="60" /><ellipse cx="900" cy="830" rx="140" ry="50" /></g>
          <g fill="#287FA6" opacity=".5">
            <path className="hb-leaf" d="M30 760 C 0 700, 10 640, 60 600 C 76 660, 70 720, 30 760 Z" />
            <path className="hb-leaf" d="M90 800 C 50 760, 40 700, 70 650 C 104 690, 110 750, 90 800 Z" />
            <path className="hb-leaf" d="M1400 760 C 1360 700, 1370 640, 1420 600 C 1436 660, 1430 720, 1400 760 Z" />
          </g>
        </svg>
        <div className="hero-grain" />
      </div>

      <div className="hero-grid">
        <div className="hero-copy">
          <p className="hero-kick"><span>A better tomorrow, together</span></p>
          <h1 className="hero-h" id="hero-h" aria-label="Good food deserves a second journey.">
            <span className="hl" aria-hidden="true">{LINE1.map((w, i) => <span className="w" key={w + i}><span className="wi">{w}</span></span>)}</span>
            <span className="hl l2" aria-hidden="true">{LINE2.map((w) => <span className="w em" key={w}><span className="wi">{w}</span></span>)}</span>
          </h1>
          <p className="hero-sub">Connecting surplus food with the people who need it. One meaningful connection at a time.</p>
          <div className="hero-cta">
            <a className="btn hero-btn primary-hero has-arrow" href={donateHref}><span>Donate Surplus</span><FaArrowRight aria-hidden="true" /></a>
            <a className="btn hero-btn secondary-hero" href="#discover"><span>Explore Food</span><FaRegStar aria-hidden="true" /></a>
          </div>
        </div>
        <div className="hero-art">
          <HeroCollage />
          <HeroHands />
        </div>
      </div>

      <div className="hero-foot">
        <JourneyBand />
        <ImpactCard />
        <a className="hero-scroll" href="#story"><span className="mouse" aria-hidden="true"><i /></span>Scroll to explore</a>
      </div>
    </section>
  );
}
