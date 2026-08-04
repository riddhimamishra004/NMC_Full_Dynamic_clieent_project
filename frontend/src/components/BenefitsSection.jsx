import { motion } from 'framer-motion';
import { Truck, ThumbsUp, RotateCcw, BadgeCheck } from 'lucide-react';

const benefits = [
  {
    icon: Truck,
    title: 'Free Shipping',
    desc: 'Enjoy free delivery on all prepaid orders above ₹999, straight to your doorstep.',
    side: 'left',
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    desc: 'Not satisfied? Return unopened products within 7 days for a full refund.',
    side: 'left',
  },
  {
    icon: ThumbsUp,
    title: 'Best Price Guarantee',
    desc: 'Premium Unani and Ayurvedic formulations, priced fairly with no hidden costs.',
    side: 'right',
  },
  {
    icon: BadgeCheck,
    title: '100% Certified',
    desc: 'Every batch is lab-tested and certified for purity, potency, and safety.',
    side: 'right',
  },
];

const fadeSide = (side) => ({
  hidden: { opacity: 0, x: side === 'left' ? -24 : 24 },
  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: 'easeOut' } },
});

export default function BenefitsSection() {
  const left = benefits.filter((b) => b.side === 'left');
  const right = benefits.filter((b) => b.side === 'right');

  return (
    <section className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(157,170,90,0.08),transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative text-center max-w-2xl mx-auto px-6 mb-16"
      >
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#9DAA5A] font-semibold mb-3">
          Why Shop With NMC
        </p>
        <h2 className="font-['Cormorant_Garamond',serif] text-[38px] sm:text-[46px] text-[#F5F1E7] leading-tight">
          Rooted in tradition, <em className="italic text-[#C8A85A]">trusted by thousands</em>
        </h2>
        <p className="text-[14px] text-[#D6D2C8]/60 mt-4 leading-relaxed">
          Every NMC product is crafted with authentic Unani and Ayurvedic wisdom, backed by
          certifications, fair pricing, and a promise you can rely on.
        </p>
      </motion.div>

      <div className="relative max-w-6xl mx-auto px-6 grid lg:grid-cols-[1fr_auto_1fr] gap-y-12 lg:gap-x-12 items-center">
        {/* Left benefits */}
        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}
          variants={{ show: { transition: { staggerChildren: 0.15 } } }}
          className="flex flex-col gap-10 order-2 lg:order-1"
        >
          {left.map((b) => (
            <motion.div key={b.title} variants={fadeSide('left')} className="flex gap-4 lg:text-right lg:flex-row-reverse">
              <div className="w-12 h-12 rounded-full bg-[#1B2117] border border-[#555C48]/40 flex items-center justify-center shrink-0">
                <b.icon size={20} className="text-[#9DAA5A]" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-[#F5F1E7] mb-1">{b.title}</h3>
                <p className="text-[13px] text-[#D6D2C8]/55 leading-relaxed max-w-[240px] lg:ml-auto">{b.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Center circular image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative order-1 lg:order-2 mx-auto"
        >
          <div className="relative w-[280px] h-[280px] sm:w-[340px] sm:h-[340px]">
            <div className="absolute -inset-5 rounded-full border border-[#C8A85A]/25" />
            <div className="absolute -inset-2.5 rounded-full border border-[#C8A85A]/15" />
            <div className="w-full h-full rounded-full overflow-hidden border-2 border-[#9DAA5A]/40 shadow-2xl shadow-black/40">
              <img
                src="/circle.png"
                alt="Natural Unani and Ayurvedic ingredients"
                className="w-full h-full object-cover"
              />
            </div>
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -bottom-3 -right-2 bg-[#1B2117] border border-[#C8A85A]/30 rounded-2xl px-4 py-2.5 shadow-xl"
            >
              <span className="text-[11px] font-bold text-[#C8A85A]">100% Natural</span>
            </motion.div>
          </div>
        </motion.div>

        {/* Right benefits */}
        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}
          variants={{ show: { transition: { staggerChildren: 0.15 } } }}
          className="flex flex-col gap-10 order-3"
        >
          {right.map((b) => (
            <motion.div key={b.title} variants={fadeSide('right')} className="flex gap-4">
              <div className="w-12 h-12 rounded-full bg-[#1B2117] border border-[#555C48]/40 flex items-center justify-center shrink-0">
                <b.icon size={20} className="text-[#9DAA5A]" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-[#F5F1E7] mb-1">{b.title}</h3>
                <p className="text-[13px] text-[#D6D2C8]/55 leading-relaxed max-w-[240px]">{b.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}