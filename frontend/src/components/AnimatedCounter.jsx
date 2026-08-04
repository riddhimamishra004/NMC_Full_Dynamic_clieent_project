import { useEffect, useRef, useState } from 'react';
import { motion, useInView, animate } from 'framer-motion';

// Parses "100K+" -> {value: 100000, suffix: '+'} roughly, but since exact
// large-number formatting varies, we animate the numeric part found in the
// string and re-append everything else around it verbatim.
export default function AnimatedCounter({ text }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const [display, setDisplay] = useState(text.replace(/[0-9]/g, '0'));

  const match = text.match(/[\d,]+/);
  const numeric = match ? parseInt(match[0].replace(/,/g, ''), 10) : 0;
  const prefix = match ? text.slice(0, match.index) : '';
  const suffix = match ? text.slice(match.index + match[0].length) : text;

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(0, numeric, {
      duration: 1.6,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(`${prefix}${Math.floor(v).toLocaleString()}${suffix}`),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInView]);

  return (
    <motion.b ref={ref} className="font-['Cormorant_Garamond',serif] text-3xl text-[#C8A85A] block">
      {display}
    </motion.b>
  );
}
