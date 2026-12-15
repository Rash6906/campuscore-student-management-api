import { useRef } from 'react';
import { prefersReducedMotion } from '../hooks/useCountUp.js';

// tilt: subtle 3D tilt on hover. spotlight: soft light that follows the cursor.
export default function Card({ tilt = false, spotlight = false, className = '', style, children, ...rest }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (spotlight) { el.style.setProperty('--mx', `${x}px`); el.style.setProperty('--my', `${y}px`); }
    if (tilt) {
      const rx = ((y / r.height) - 0.5) * -6;
      const ry = ((x / r.width) - 0.5) * 6;
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
    }
  };
  const onLeave = () => { if (ref.current && tilt) ref.current.style.transform = ''; };

  return (
    <div
      ref={ref}
      className={`card ${tilt ? 'card-tilt' : ''} ${spotlight ? 'card-spot' : ''} ${className}`}
      style={style}
      onMouseMove={tilt || spotlight ? onMove : undefined}
      onMouseLeave={tilt ? onLeave : undefined}
      {...rest}
    >
      {children}
    </div>
  );
}
