import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useLayoutEffect, useRef, useState } from 'react';
import { stage } from '../../game/stage';
import { flip, go, useApp } from '../../game/store';
import { Key } from '../bits';

gsap.registerPlugin(SplitText);

/**
 * The game opens frozen, like the programs people will call you about.
 * There is exactly one thing to do about it.
 */
export function Title() {
  const { power } = useApp();
  const [ready, setReady] = useState(false);
  const name = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    if (power !== 'on') return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => setReady(true), calm ? 0 : 1250);
    if (!calm && name.current) {
      const split = SplitText.create(name.current, { type: 'words,chars' });
      gsap.from(split.chars, { yPercent: 130, rotate: () => gsap.utils.random(-28, 28), scale: 0.4, opacity: 0, duration: 0.75, ease: 'back.out(2.2)', stagger: 0.045, delay: 0.35 });
    }
    void stage.world?.power.drop();
    return () => clearTimeout(timer);
  }, [power]);

  return (
    <main className={`title ${power}`}>
      {power !== 'on' && (
        <>
          <div className="hung-bar" aria-hidden={power === 'off'}>
            <span>Off &amp; On Again {power === 'hung' && '(Not Responding)'}</span>
            <span className="hung-x" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </div>
          {power === 'hung' && <div className="spinner" aria-hidden="true" />}
          <div className="ask-switch">
            <p>{power === 'hung' ? 'This game has stopped working. Have you tried turning it off and on again?' : 'Good. Now the other half.'}</p>
            <button type="button" className="switch-hit" onClick={() => void flip()}>
              {power === 'hung' ? 'Turn it off' : 'Turn it on again'}
            </button>
          </div>
        </>
      )}
      {power === 'on' && (
        <>
          <h1 ref={name}>
            Off &amp; On
            <br />
            Again
          </h1>
          <div className={`title-foot${ready ? ' in' : ''}`}>
            <p className="edition">A guide to PH careers edition</p>
            <p>Twelve careers in one building, each from zero to job ready. You only need this phone.</p>
            <Key look="go" wide onClick={() => go('careers')}>
              Choose your floor
            </Key>
          </div>
        </>
      )}
    </main>
  );
}
