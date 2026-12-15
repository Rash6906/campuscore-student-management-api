import { useEffect } from 'react';

// Calls onOutside when the user clicks/taps outside ref, or presses Escape.
export default function useOutsideClick(ref, active, onOutside) {
  useEffect(() => {
    if (!active) return undefined;
    const down = (e) => { if (ref.current && !ref.current.contains(e.target)) onOutside(); };
    const key = (e) => { if (e.key === 'Escape') onOutside(); };
    document.addEventListener('mousedown', down);
    document.addEventListener('touchstart', down);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', down);
      document.removeEventListener('touchstart', down);
      document.removeEventListener('keydown', key);
    };
  }, [ref, active, onOutside]);
}
