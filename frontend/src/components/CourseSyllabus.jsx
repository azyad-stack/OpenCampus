import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

const compactReader = '(max-width: 760px)';

export default function CourseSyllabus({ children }) {
  const [open, setOpen] = useState(() => !window.matchMedia(compactReader).matches);

  useEffect(() => {
    const media = window.matchMedia(compactReader);
    const update = () => setOpen(!media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return <aside className="campus-syllabus" aria-label="Programme">
    <details open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Programme <ChevronDown size={18} strokeWidth={1.5} aria-hidden="true" /></summary>
      <div className="campus-syllabus-content">{children}</div>
    </details>
  </aside>;
}
