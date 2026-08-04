import { motion } from 'framer-motion';
import { Leaf, Flower2, Sprout } from 'lucide-react';

const ICONS = [Leaf, Flower2, Sprout, Leaf, Flower2];

// A handful of decorative, slowly drifting leaves/flowers/sprouts.
// Purely visual — pointer-events-none so it never blocks clicks — and
// positioned absolutely within whatever relatively-positioned section wraps it.
export default function FloatingElements({ count = 6, className = '' }) {
  const items = Array.from({ length: count }).map((_, i) => ({
    Icon: ICONS[i % ICONS.length],
    left: `${(i * 97 + 13) % 100}%`,
    top: `${(i * 61 + 8) % 100}%`,
    size: 18 + ((i * 7) % 22),
    duration: 8 + (i % 5) * 2,
    delay: i * 0.6,
    drift: i % 2 === 0 ? 14 : -14,
  }));

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`} aria-hidden="true">
      {items.map(({ Icon, left, top, size, duration, delay, drift }, i) => (
        <motion.div
          key={i}
          className="absolute text-gold-300/25 dark:text-gold-300/15"
          style={{ left, top }}
          initial={{ y: 0, x: 0, opacity: 0.5, rotate: 0 }}
          animate={{
            y: [0, -24, 0],
            x: [0, drift, 0],
            rotate: [0, drift > 0 ? 12 : -12, 0],
            opacity: [0.35, 0.6, 0.35],
          }}
          transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Icon size={size} strokeWidth={1.2} />
        </motion.div>
      ))}
    </div>
  );
}
