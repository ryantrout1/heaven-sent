'use client';
import { useEffect, useRef } from 'react';

// Phones, home page only: booking stays one tap away once the hero is gone.
// It steps aside while the booking section or the footer is on screen.
export default function BookBar({ href }) {
  const ref = useRef(null);
  useEffect(() => {
    const bar = ref.current;
    const hero = document.querySelector('.hero');
    if (!bar || !hero || !('IntersectionObserver' in window)) return;
    const away = Array.from(document.querySelectorAll('.hero, .book-block, .v4 footer'));
    const seen = new Set([hero]);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? seen.add(en.target) : seen.delete(en.target)));
      bar.classList.toggle('is-on', seen.size === 0);
    });
    away.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <a ref={ref} className="book-bar" href={href} target="_blank" rel="noopener noreferrer">
      Book now <span aria-hidden="true">→</span>
    </a>
  );
}
