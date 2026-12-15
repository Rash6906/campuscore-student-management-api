import { useRef } from 'react';
import { Loader2 } from 'lucide-react';

export default function Button({ variant = 'primary', icon: Icon, loading = false, className = '', children, onClick, disabled, type = 'button', ...rest }) {
  const ref = useRef(null);

  const handleClick = (e) => {
    const el = ref.current;
    if (el && !disabled && !loading) {
      const r = el.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const dot = document.createElement('span');
      dot.className = 'ripple';
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.left = `${(e.clientX || r.left + r.width / 2) - r.left - size / 2}px`;
      dot.style.top = `${(e.clientY || r.top + r.height / 2) - r.top - size / 2}px`;
      el.appendChild(dot);
      setTimeout(() => dot.remove(), 600);
    }
    if (onClick) onClick(e);
  };

  return (
    <button ref={ref} type={type} className={`btn btn-${variant} ${className}`} disabled={disabled || loading} onClick={handleClick} {...rest}>
      {loading ? <Loader2 size={16} className="spin" /> : Icon ? <Icon size={16} /> : null}
      {children}
    </button>
  );
}
