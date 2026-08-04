import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Leaf, Sprout, HeartHandshake, Target, Compass, Quote, Star, CheckCircle2,
} from 'lucide-react';
import api from '../api';
import FloatingElements from '../components/FloatingElements';

const fallback = {
  aboutCompany:
    'NMC brings together the ancient wisdom of Unani medicine, the balance of Ayurveda, and the strength of organic agriculture — all under one certified, trusted brand dedicated to natural wellness and self-reliance.',
  cmdMessage: `My dear fellow Indians, I extend my heartfelt greetings to all of you. Our great nation India has always had the power to become a "Vishwaguru" (Global Leader), and there is no doubt that it will continue to rise as one.

The reason behind this is India's rich Ayurvedic heritage, which is more than five thousand years old and is now being accepted and respected all over the world. Along with Ayurveda, the ancient Unani healing system is also gaining recognition globally.

For the past nine years, we have successfully helped thousands of people move toward healthier, happier lives. Our purpose is not just to sell products, but to bring health, balance, and happiness into people's lives.

With values of honesty, quality, and service, we are moving forward toward building a brighter future — where every individual is healthy, prosperous, and self-dependent.

Jai Hind, Jai Bharat!`,
  cmdName: 'Sunita More',
  cmdDesignation: 'Chairman & Managing Director',
  mission:
    'Our mission is to provide trusted and effective solutions for people\u2019s health, farmers\u2019 growth, and the financial development of the youth through Ayurvedic, Unani, herbal, and organic agro products.',
  missionStatement: 'Creating lasting success and prosperity by connecting wellness, agriculture, and self-reliance.',
  missionPoints: [
    'Encourage people to adopt a healthy and chemical-free lifestyle',
    'Inspire farmers toward eco-friendly and sustainable farming methods',
    'Create self-employment and business opportunities through Direct Selling',
    'Build a strong network based on health, trust, and prosperity',
  ],
  vision:
    'We aspire to become a trusted organization that creates real transformation in the fields of natural wellness, organic agriculture, and financial empowerment.',
  visionStatement: 'Building a better future through natural wellness, prosperous farming, and self-reliant living.',
  visionPoints: [
    'Every family embraces natural wellness',
    'Every farmer prospers through organic farming',
    'Every individual achieves their dreams with confidence and self-reliance',
  ],
  coreValues: [
    { title: 'Authenticity', description: 'Every product rooted in genuine Unani & Ayurvedic tradition.', icon: 'leaf' },
    { title: 'Quality', description: 'Lab-certified formulations you can trust, batch after batch.', icon: 'check' },
    { title: 'Transparency', description: 'Honest sourcing, honest labelling, honest business.', icon: 'heart' },
  ],
  whyChooseUs: [
    { title: '100% Natural', description: 'No harmful chemicals — just nature\u2019s own remedies.', icon: 'leaf' },
    { title: 'Farmer Partnerships', description: 'Direct sourcing from organic farms across India.', icon: 'sprout' },
    { title: 'Certified Quality', description: 'Every batch tested for purity and potency.', icon: 'check' },
  ],
  companyImages: [],
};

const iconMap = { leaf: Leaf, sprout: Sprout, heart: HeartHandshake, check: CheckCircle2 };

export default function About() {
  const [about, setAbout] = useState(null);
  const [team, setTeam] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [testiSlide, setTestiSlide] = useState(0);

  useEffect(() => {
    api.get('/about').then((res) => setAbout(res.data)).catch(() => setAbout({}));
    api.get('/team').then((res) => setTeam(res.data.team || [])).catch(() => {});
    api.get('/testimonials').then((res) => setTestimonials(res.data.testimonials || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (testimonials.length < 2) return undefined;
    const timer = setInterval(() => {
      setTestiSlide((s) => (s + 1) % testimonials.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  // Merge CMS content over sensible defaults so the page always looks complete,
  // even before an admin has filled every field in.
  const c = { ...fallback, ...Object.fromEntries(Object.entries(about || {}).filter(([, v]) => v && (!Array.isArray(v) || v.length))) };

  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  };

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden pt-16 pb-10">
        <div className="hidden md:block absolute -right-32 -top-36 w-[520px] h-[520px] rounded-full border border-gold-400/40">
          <div className="absolute inset-3.5 rounded-full border border-gold-400/40" />
        </div>
        <motion.div
          initial="hidden" animate="show" variants={fadeUp}
          className="max-w-5xl mx-auto px-6 text-center"
        >
          <div className="inline-flex items-center gap-2 text-[12px] font-bold tracking-widest uppercase text-forest-700 dark:text-leaf-400 bg-forest-900/5 dark:bg-cream-100/10 border border-forest-700/10 dark:border-gold-300/10 px-3.5 py-1.5 rounded-full mb-6">
            🇮🇳 Jai Bharat, Jai Hind
          </div>
          <h1 className="font-display text-[34px] sm:text-[44px] lg:text-[52px] font-medium leading-[1.1]">
            About <em className="italic text-forest-700 dark:text-leaf-400 font-medium">NMC</em>
          </h1>
          <p className="mt-5 text-[16.5px] text-ink-900/60 dark:text-cream-100/60 max-w-2xl mx-auto leading-relaxed">
            {c.aboutCompany}
          </p>
        </motion.div>
      </section>

      {/* Company gallery, if admin uploaded any */}
      {c.companyImages?.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {c.companyImages.map((img, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="aspect-square rounded-2xl overflow-hidden bg-forest-900/5"
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* CMD MESSAGE */}
      <motion.section
        initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6 }}
        className="max-w-5xl mx-auto px-6 py-10"
      >
        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-[28px] shadow-xl p-8 md:p-12 relative">
          <Quote size={40} className="text-gold-400/70 mb-4" strokeWidth={1.3} />
          <div className="flex items-center gap-2 text-[11px] font-bold tracking-widest uppercase text-forest-700 dark:text-leaf-400 mb-6">
            <HeartHandshake size={16} /> CMD Message
          </div>

          <div className="space-y-5 text-[15.5px] leading-relaxed text-ink-900/80 dark:text-cream-100/80 whitespace-pre-line">
            {c.cmdMessage}
          </div>

          <div className="mt-8 pt-6 border-t border-forest-700/10 dark:border-gold-300/10 flex items-center gap-3">
            {c.cmdPhoto ? (
              <img src={c.cmdPhoto} alt={c.cmdName} className="w-11 h-11 rounded-full object-cover" />
            ) : (
              <div className="w-11 h-11 rounded-full bg-forest-700 dark:bg-leaf-500 flex items-center justify-center text-white dark:text-forest-900 font-display font-semibold">
                {c.cmdName?.split(' ').map((w) => w[0]).slice(0, 2).join('')}
              </div>
            )}
            <div>
              <div className="font-display font-semibold text-[15px]">{c.cmdName}</div>
              <div className="text-[12.5px] text-ink-900/50 dark:text-cream-100/50">{c.cmdDesignation}</div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* VISION & MISSION */}
      <section className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-[26px] p-8"
          >
            <div className="w-12 h-12 rounded-2xl bg-forest-900/5 dark:bg-cream-100/10 flex items-center justify-center mb-5">
              <Compass size={22} className="text-forest-700 dark:text-leaf-400" />
            </div>
            <h2 className="font-display text-2xl font-semibold mb-3">Our Vision</h2>
            <p className="text-[14.5px] text-ink-900/70 dark:text-cream-100/70 leading-relaxed mb-5">{c.vision}</p>
            <ul className="space-y-3 mb-6">
              {c.visionPoints.map((v) => (
                <li key={v} className="flex items-start gap-2.5 text-[14px] text-ink-900/80 dark:text-cream-100/80">
                  <Leaf size={16} className="text-leaf-500 mt-0.5 shrink-0" />
                  {v}
                </li>
              ))}
            </ul>
            <div className="bg-forest-900/5 dark:bg-cream-100/10 rounded-2xl p-5 border border-forest-700/10 dark:border-gold-300/10">
              <div className="text-[11px] font-bold tracking-widest uppercase text-forest-700 dark:text-leaf-400 mb-1.5">
                Vision Statement
              </div>
              <p className="font-display text-[16px] italic leading-snug">"{c.visionStatement}"</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-[26px] p-8"
          >
            <div className="w-12 h-12 rounded-2xl bg-forest-900/5 dark:bg-cream-100/10 flex items-center justify-center mb-5">
              <Target size={22} className="text-forest-700 dark:text-leaf-400" />
            </div>
            <h2 className="font-display text-2xl font-semibold mb-3">Our Mission</h2>
            <p className="text-[14.5px] text-ink-900/70 dark:text-cream-100/70 leading-relaxed mb-5">{c.mission}</p>
            <ul className="space-y-3 mb-6">
              {c.missionPoints.map((m) => (
                <li key={m} className="flex items-start gap-2.5 text-[14px] text-ink-900/80 dark:text-cream-100/80">
                  <Sprout size={16} className="text-gold-500 mt-0.5 shrink-0" />
                  {m}
                </li>
              ))}
            </ul>
            <div className="bg-forest-900/5 dark:bg-cream-100/10 rounded-2xl p-5 border border-forest-700/10 dark:border-gold-300/10">
              <div className="text-[11px] font-bold tracking-widest uppercase text-forest-700 dark:text-leaf-400 mb-1.5">
                Mission Statement
              </div>
              <p className="font-display text-[16px] italic leading-snug">"{c.missionStatement}"</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CORE VALUES */}
      {c.coreValues?.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 py-10">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-center mb-10">Our Core Values</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {c.coreValues.map((v, i) => {
              const Icon = iconMap[v.icon] || Leaf;
              return (
                <motion.div
                  key={v.title + i}
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-7 text-center"
                >
                  <div className="w-12 h-12 rounded-2xl bg-forest-900/5 dark:bg-cream-100/10 flex items-center justify-center mb-4 mx-auto">
                    <Icon size={22} className="text-forest-700 dark:text-leaf-400" />
                  </div>
                  <h3 className="font-display font-semibold text-lg mb-2">{v.title}</h3>
                  <p className="text-[13.5px] text-ink-900/60 dark:text-cream-100/60 leading-relaxed">{v.description}</p>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* WHY CHOOSE US */}
      {c.whyChooseUs?.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 py-10">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-center mb-10">Why Choose Us</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {c.whyChooseUs.map((w, i) => {
              const Icon = iconMap[w.icon] || CheckCircle2;
              return (
                <motion.div
                  key={w.title + i}
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="flex items-start gap-4 bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6"
                >
                  <div className="w-10 h-10 rounded-xl bg-gold-500/10 flex items-center justify-center shrink-0">
                    <Icon size={18} className="text-gold-600 dark:text-gold-300" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold mb-1">{w.title}</h3>
                    <p className="text-[13.5px] text-ink-900/60 dark:text-cream-100/60 leading-relaxed">{w.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* TEAM */}
      {team.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 py-10">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-center mb-10">Meet Our Team</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
            {team.map((m, i) => (
              <motion.div
                key={m._id}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className="text-center"
              >
                <div className="w-24 h-24 rounded-full overflow-hidden bg-forest-900/5 mx-auto mb-4">
                  {m.photo && <img src={m.photo} alt={m.name} className="w-full h-full object-cover" />}
                </div>
                <div className="font-display font-semibold">{m.name}</div>
                <div className="text-[12.5px] text-ink-900/50 dark:text-cream-100/50">{m.designation}</div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="max-w-3xl mx-auto px-6 py-10">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-center mb-10">What People Say</h2>
          <div className="relative bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-[26px] p-8 md:p-10 min-h-[260px] overflow-hidden">
            {testimonials.map((t, i) => (
              <motion.div
                key={t._id}
                className="text-center"
                initial={false}
                animate={{
                  opacity: i === testiSlide ? 1 : 0,
                  position: i === testiSlide ? 'relative' : 'absolute',
                }}
                transition={{ duration: 0.5 }}
                style={{ display: i === testiSlide ? 'block' : 'none' }}
              >
                <img
                  src={t.image || `https://loremflickr.com/100/100/portrait,face,person?lock=${i}`}
                  alt={t.customerName}
                  className="w-16 h-16 rounded-full object-cover mx-auto mb-4"
                />
                <div className="flex justify-center text-gold-500 mb-3">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} size={14} fill={s < (t.rating || 5) ? 'currentColor' : 'none'} strokeWidth={1.5} />
                  ))}
                </div>
                <p className="text-[15px] text-ink-900/70 dark:text-cream-100/70 leading-relaxed mb-4 max-w-xl mx-auto">
                  "{t.review}"
                </p>
                <div className="font-display font-semibold">{t.customerName}</div>
              </motion.div>
            ))}
          </div>
          {testimonials.length > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setTestiSlide(i)}
                  aria-label={`Testimonial ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${i === testiSlide ? 'w-6 bg-forest-700 dark:bg-leaf-400' : 'w-1.5 bg-forest-700/20 dark:bg-cream-100/20'}`}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* CLOSING BAND */}
      <section className="max-w-7xl mx-auto px-6 pb-16">
        <div className="relative rounded-[26px] overflow-hidden bg-gradient-to-br from-forest-900 via-forest-700 to-leaf-600 text-[#F6F1E1] p-8 md:p-12 text-center">
          <FloatingElements count={5} />
          <div className="absolute -right-16 -bottom-24 w-72 h-72 rounded-full border border-gold-300/40" />
          <h2 className="relative z-10 font-display text-[24px] md:text-[28px] font-semibold max-w-2xl mx-auto">
            Healthy individuals, prosperous farmers, and financially independent youth — the true foundation of a
            strong nation.
          </h2>
          <p className="relative z-10 opacity-85 mt-3 max-w-xl mx-auto text-[14.5px] leading-relaxed">
            Join us in building a healthy, self-reliant India through Ayurveda, Unani wellness, and organic
            agriculture.
          </p>
        </div>
      </section>
    </>
  );
}
