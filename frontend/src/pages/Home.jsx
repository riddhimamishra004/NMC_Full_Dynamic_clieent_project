import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Leaf, Star } from 'lucide-react';
import FloatingElements from '../components/FloatingElements';
import BenefitsSection from '../components/BenefitsSection';
import CategoryShowcase from '../components/CategoryShowcase';
import ShowcaseProductCard from '../components/ShowcaseProductCard';
import AnimatedCounter from '../components/AnimatedCounter';
import { Check } from 'lucide-react';

import api from '../api';



const BG_IMAGE = '/nmc-background.jpg';
const LOGO_IMAGE = '/logo.jpeg';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = { show: { transition: { staggerChildren: 0.1 } } };

const ingredients = [
  {
    name: 'Awala',
    desc: 'A revered adaptogen used to support vitality, resilience, and calm.',
    image: '/awala.png',
  },
  {
    name: 'Neem',
    desc: 'Purifying and antibacterial — a cornerstone of traditional skin care.',
    image: '/neem.png',
  },
  {
    name: 'Turmeric',
    desc: 'Prized for centuries for its natural anti-inflammatory properties.',
    image: '/turmeric.png',
  },
  {
    name: 'Shatavari',
    desc: "A nourishing Ayurvedic root traditionally used to support women's wellness.",
    image: '/tulsi.png',
  },
];

const values = [
  '100% Natural', 'Organic Certified', 'No Chemicals', 'GMP Certified',
  'ISO Certified', 'Cruelty Free', 'Made in India', 'Sustainable Farming',
];

const AGRICULTURE_IMAGES = [
  'https://loremflickr.com/1400/600/organic,farm,field',
  'https://loremflickr.com/1400/600/medicinal,plants,herbs',
  'https://loremflickr.com/1400/600/green,landscape,farmland',
  'https://loremflickr.com/1400/600/agriculture,harvest,crop',
];

export default function Home() {
  const [bestSellers, setBestSellers] = useState([]);
  const [agriSlide, setAgriSlide] = useState(0);
  const [banners, setBanners] = useState([]);
  const [heroSlide, setHeroSlide] = useState(0);
  const [testimonials, setTestimonials] = useState([]);
  const [testiSlide, setTestiSlide] = useState(0);

  useEffect(() => {
    api.get('/products', { params: { bestSeller: true } })
      .then((res) => setBestSellers((res.data.products || []).slice(0, 4)))
      .catch(() => setBestSellers([]));
  }, []);

  useEffect(() => {
    api.get('/banners').then((res) => setBanners(res.data.banners || [])).catch(() => setBanners([]));
  }, []);

  useEffect(() => {
    if (banners.length < 2) return undefined;
    const timer = setInterval(() => setHeroSlide((s) => (s + 1) % banners.length), 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      setAgriSlide((s) => (s + 1) % AGRICULTURE_IMAGES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    api.get('/testimonials').then((res) => setTestimonials(res.data.testimonials || [])).catch(() => setTestimonials([]));
  }, []);

  useEffect(() => {
    if (testimonials.length < 2) return undefined;
    const timer = setInterval(() => setTestiSlide((s) => (s + 1) % testimonials.length), 4500);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  return (
    <div className="relative bg-[#111510] text-[#F5F1E7] font-['Inter',sans-serif] overflow-x-hidden">

      {/* ================= HERO ================= */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Scoped hero background — falls back to this static photo when no
            admin banners exist yet, otherwise the carousel below covers it. */}
        <div className="absolute inset-0 z-0">
          <img src={BG_IMAGE} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#111510]/40 via-[#111510]/70 to-[#1b2c17]" />
        </div>

        {banners.length > 0 && (
          <div className="absolute inset-0 z-0">
            <AnimatePresence>
              {banners.map((b, i) => (
                i === heroSlide && (
                  <motion.div
                    key={b._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2 }}
                    className="absolute inset-0"
                  >
                    {b.mediaType === 'video' ? (
                      <video
                        src={b.desktopImage}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img src={b.desktopImage} alt={b.title || 'NMC'} className="w-full h-full object-cover" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111510] via-[#111510]/60 to-[#111510]/30" />
                  </motion.div>
                )
              ))}
            </AnimatePresence>

            {banners.length > 1 && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                {banners.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setHeroSlide(i)}
                    aria-label={`Slide ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all ${i === heroSlide ? 'w-8 bg-[#C8A85A]' : 'w-1.5 bg-[#F5F1E7]/30'}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {banners.length === 0 && (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(138,154,61,0.14),transparent_60%)]" />
        )}
        <FloatingElements count={8} />
        <div className="max-w-4xl mx-auto px-6 flex flex-col items-center text-center relative z-10">
          <motion.div initial="hidden" animate="show" variants={stagger} className="flex flex-col items-center">
            <motion.div variants={fadeUp} className="mb-8">
              <img src={LOGO_IMAGE} alt="NMC — Unani, Ayurveda, Agro" className="h-20 w-20 object-contain" />
            </motion.div>
            <motion.p variants={fadeUp} className="text-[11px] tracking-[0.3em] uppercase text-[#9DAA5A] font-semibold mb-6">
              Unani &middot; Ayurveda &middot; Agro
            </motion.p>
            <motion.h1 variants={fadeUp} className="font-['Cormorant_Garamond',serif] text-[52px] sm:text-[72px] leading-[1.05] text-[#F5F1E7]">
              {banners[heroSlide]?.title || (
                <>Rooted in Nature<br /><span className="italic text-[#C8A85A]">Powered by Tradition</span></>
              )}
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-7 text-[15.5px] leading-relaxed text-[#F5F1E7]/60 max-w-md">
              {banners[heroSlide]?.subtitle ||
                'Premium Unani and Ayurvedic wellness products crafted with time-honoured herbal wisdom and modern science — supporting healthy living, sustainable farming, and natural healing.'}
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-4 mt-10">
              <Link
                to={banners[heroSlide]?.buttonLink || '/shop'}
                className="inline-flex items-center gap-2 bg-[#9DAA5A] text-[#111510] font-semibold text-sm px-8 py-4 rounded-full hover:bg-[#9CAD48] transition-colors"
              >
                {banners[heroSlide]?.buttonText || 'Explore Products'} <ArrowRight size={16} />
              </Link>
              <Link to="/register" className="inline-flex items-center gap-2 border border-[#F5F1E7]/25 text-[#F5F1E7] font-semibold text-sm px-8 py-4 rounded-full hover:border-[#9DAA5A] hover:text-[#9DAA5A] transition-colors">
                Become Distributor
              </Link>
            </motion.div>
          </motion.div>

          {/* floating badges — now centered below content in a row instead of absolute right column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="hidden sm:flex flex-wrap justify-center gap-3 mt-14"
          >
            {[
              { label: '100% Natural' },
              { label: 'GMP Certified' },
              { label: 'Organic Farming' },
              { label: 'Ayurvedic Formula' },
            ].map((c, i) => (
              <motion.div
                key={c.label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.12, duration: 0.6 }}
                className="bg-[#1B2117]/70 backdrop-blur-md border border-[#F5F1E7]/10 rounded-2xl px-4 py-2.5 text-[11.5px] font-medium text-[#F5F1E7]/90 shadow-xl"
              >
                {c.label}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ================= ABOUT US ================= */}
      <section className="max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-16 items-center">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger}>
          <motion.p variants={fadeUp} className="text-[11px] tracking-[0.3em] uppercase text-[#9DAA5A] font-semibold mb-4">
            About Us
          </motion.p>
          <motion.h2 variants={fadeUp} className="font-['Cormorant_Garamond',serif] text-[38px] sm:text-[46px] leading-[1.1] text-[#F5F1E7]">
            We Care About <br /><span className="italic text-[#C8A85A]">Your Well-Being</span>
          </motion.h2>
          <motion.div variants={fadeUp} className="flex items-center gap-2 mt-6 mb-6">
            <span className="w-10 h-[1.5px] bg-[#9DAA5A]" />
            <Leaf size={14} className="text-[#9DAA5A]" />
          </motion.div>
          <motion.p variants={fadeUp} className="text-[15px] leading-relaxed text-[#D6D2C8]/60 max-w-md">
            At NMC, we believe true wellness comes from a balance of ancient wisdom and modern
            science. Our mission is to bring you authentic Unani and Ayurvedic formulations,
            grown and crafted with integrity — from our farms to your home.
          </motion.p>
          <motion.div variants={fadeUp}>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 mt-8 bg-[#9DAA5A] hover:bg-[#C8A85A] text-[#111510] font-semibold text-sm px-8 py-3.5 rounded-full transition-colors"
            >
              Learn More <ArrowRight size={15} />
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[28px] overflow-hidden aspect-[4/3] border border-[#F5F1E7]/8"
        >
          <img
            src="/circle.png"
            alt="NMC wellness"
            className="w-full h-full object-cover"
          />
        </motion.div>
      </section>
      <CategoryShowcase />


      {/* ================= BENEFITS ================= */}
      <BenefitsSection />

      {/* ================= EXPLORE CATEGORIES ================= */}

      {/* ================= BEST SELLERS (new card style) ================= */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-['Cormorant_Garamond',serif] text-[38px] sm:text-[46px] text-[#F5F1E7] leading-tight">
              Best Sellers
            </h2>
            <p className="text-[13.5px] text-[#D6D2C8]/55 mt-2 max-w-md">
              Discover the products our community reaches for again and again.
            </p>
          </div>
          <Link to="/shop?bestSeller=true" className="flex items-center gap-1.5 text-[13px] font-semibold text-[#9DAA5A] hover:text-[#C8A85A] transition-colors">
            Shop all best sellers <ArrowRight size={14} />
          </Link>
        </div>

        {bestSellers.length === 0 ? (
          <p className="text-[#D6D2C8]/40 text-sm">No best sellers yet — check back soon.</p>
        ) : (
          <motion.div
            initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} variants={stagger}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5"
          >
            {bestSellers.map((p) => (
              <motion.div key={p._id} variants={fadeUp}>
                <ShowcaseProductCard product={p} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      {/* ================= SCIENCE + AYURVEDA ================= */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="text-center mb-14">
          <p className="text-[15px] tracking-[0.3em] uppercase text-[#9DAA5A] font-semibold mb-3">Unani + Ayurveda + Science</p>
          <h2 className="font-['Cormorant_Garamond',serif] text-[45px] text-[#F5F1E7]">Two traditions, one philosophy</h2>
        </motion.div>

        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} variants={stagger}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ingredients.map((ing) => (
            <motion.div key={ing.name} variants={fadeUp} className="bg-[#1B2117]/60 backdrop-blur-sm border border-[#F5F1E7]/8 rounded-2xl overflow-hidden hover:border-[#9DAA5A]/40 transition-colors">
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={ing.image}
                  alt={ing.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <Leaf size={20} className="text-[#9DAA5A] mb-4" strokeWidth={1.4} />
                <h4 className="font-['Cormorant_Garamond',serif] text-lg text-[#F5F1E7]">{ing.name}</h4>
                <p className="text-[12.5px] text-[#F5F1E7]/50 mt-1.5 leading-relaxed">{ing.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ================= AGRICULTURE ================= */}
      {/* ================= BECOME DISTRIBUTOR CTA ================= */}


      {/* ================= WHY CHOOSE US ================= */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          variants={stagger}
          className="grid lg:grid-cols-2 gap-16 items-center"
        >
          {/* Image side */}
          <motion.div variants={fadeUp} className="relative flex items-center justify-center">
            <div className="absolute w-[340px] h-[340px] rounded-full bg-[#C8A85A]/15 blur-3xl" />
            <div className="relative w-[300px] h-[300px] sm:w-[360px] sm:h-[360px] rounded-full p-[6px] bg-gradient-to-br from-[#C8A85A] via-[#9DAA5A] to-[#C8A85A]">
              <div className="w-full h-full rounded-full overflow-hidden border-4 border-[#111510]">
                <img
                  src="/circle.png"
                  alt="NMC — Ayurveda, Unani and Agro wellness"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>

          {/* Content side */}
          <div>
            <motion.p variants={fadeUp} className="text-[15px] tracking-[0.3em] uppercase text-[#9DAA5A] font-semibold mb-4">
              Why Choose NMC
            </motion.p>
            <motion.h2 variants={fadeUp} className="font-['Cormorant_Garamond',serif] text-[45px] sm:text-[46px] leading-[1.1] text-[#F5F1E7]">
              Nature's Wellness, <span className="italic text-[#C8A85A]">Trusted</span>
            </motion.h2>

            <motion.ul variants={stagger} className="mt-8 space-y-4">
              {[
                '100% Natural Ingredients',
                'Premium Quality Assurance',
                'Ayurveda and Unani Expertise',
                'Sustainable Agro Solutions',
                'Scientifically Formulated',
                'Trusted by Thousands',
              ].map((point) => (
                <motion.li key={point} variants={fadeUp} className="flex items-center gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#9DAA5A]/15 flex items-center justify-center">
                    <Check size={14} className="text-[#9DAA5A]" strokeWidth={2.5} />
                  </span>
                  <span className="text-[14.5px] text-[#F5F1E7]/85">{point}</span>
                </motion.li>
              ))}
            </motion.ul>

            <motion.div variants={fadeUp}>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 mt-9 bg-[#9DAA5A] hover:bg-[#C8A85A] text-[#111510] font-semibold text-sm px-8 py-3.5 rounded-full transition-colors"
              >
                Explore Products <ArrowRight size={15} />
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* ================= SHOP BY HEALTH CONCERN ================= */}
      <section className="max-w-7xl mx-auto px-6 ">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="text-center mb-14">
          <p className="text-[15px] tracking-[0.3em] uppercase text-[#9DAA5A] font-semibold mb-3">Shop by Concern</p>
          <h2 className="font-['Cormorant_Garamond',serif] text-[42px] text-[#F5F1E7]">Find what your body needs</h2>
        </motion.div>
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} variants={stagger}
          className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          {[
            'Immunity', 'Hair Fall', 'Skin Care', 'Diabetes',
            'Digestion', 'Joint Care', 'Stress Relief', 'Weight Management',
          ].map((concern) => (
            <motion.div key={concern} variants={fadeUp}>
              <Link
                to={`/shop?search=${encodeURIComponent(concern)}`}
                className="flex items-center justify-center text-center bg-[#1B2117]/60 backdrop-blur-sm border border-[#F5F1E7]/8 rounded-2xl py-8 px-4 h-full hover:border-[#9DAA5A]/50 hover:bg-[#30352C]/70 transition-colors"
              >
                <span className="font-['Cormorant_Garamond',serif] text-lg text-[#F5F1E7]">{concern}</span>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ================= BECOME DISTRIBUTOR CTA ================= */}
      {/* <section className="max-w-7xl mx-auto px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
          className="relative rounded-[28px] overflow-hidden border border-[#C8A85A]/20 bg-gradient-to-br from-[#1B2117] via-[#111510] to-[#1B2117] p-10 md:p-16 text-center"
        >
          <FloatingElements count={6} />
          <div className="absolute -left-20 -top-20 w-72 h-72 rounded-full bg-[#9DAA5A]/10 blur-3xl" />
          <div className="absolute -right-20 -bottom-20 w-72 h-72 rounded-full bg-[#C8A85A]/10 blur-3xl" />
          <p className="relative z-10 text-[11px] tracking-[0.3em] uppercase text-[#C8A85A] font-semibold mb-4">Join the Movement</p>
          <h2 className="relative z-10 font-['Cormorant_Garamond',serif] text-[36px] md:text-[48px] text-[#F5F1E7] max-w-2xl mx-auto leading-tight">
            Become an NMC Distributor
          </h2>
          <p className="relative z-10 text-[#D6D2C8]/70 mt-4 max-w-xl mx-auto leading-relaxed">
            Build a business rooted in wellness, agriculture, and self-reliance. Join thousands of distributors
            bringing Unani, Ayurveda, and organic living to every home.
          </p>
          <Link
            to="/register"
            className="relative z-10 inline-flex items-center gap-2 mt-8 bg-[#9DAA5A] hover:bg-[#C8A85A] text-[#111510] font-bold text-sm uppercase tracking-wider px-8 py-4 rounded-full transition-colors"
          >
            Become a Distributor <ArrowRight size={16} />
          </Link>
        </motion.div>
      </section> */}

      {/* ================= TESTIMONIALS ================= */}
      {testimonials.length > 0 && (
        <section className="max-w-3xl mx-auto px-6 py-24">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="text-center mb-12">
            <p className="text-[15px] tracking-[0.3em] uppercase text-[#9DAA5A] font-semibold mb-3">Testimonials</p>
            <h2 className="font-['Cormorant_Garamond',serif] text-[45px] sm:text-[52px] text-[#F5F1E7]">Words from our community</h2>
          </motion.div>

          <div className="relative bg-[#1B2117]/60 backdrop-blur-sm border border-[#F5F1E7]/8 rounded-[26px] p-8 md:p-12 min-h-[260px] overflow-hidden">
            {testimonials.map((t, i) => (
              <motion.div
                key={t._id}
                className="text-center"
                initial={false}
                animate={{ opacity: i === testiSlide ? 1 : 0 }}
                transition={{ duration: 0.5 }}
                style={{ display: i === testiSlide ? 'block' : 'none' }}
              >
                <img
                  src={t.image || `https://loremflickr.com/100/100/portrait,face,person?lock=${i}`}
                  alt={t.customerName}
                  className="w-16 h-16 rounded-full object-cover mx-auto mb-4"
                />
                <div className="flex justify-center text-[#C8A85A] mb-4">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} size={15} fill={s < (t.rating || 5) ? 'currentColor' : 'none'} strokeWidth={1.5} />
                  ))}
                </div>
                <p className="text-[15px] text-[#F5F1E7]/70 leading-relaxed italic max-w-xl mx-auto">"{t.review}"</p>
                <div className="mt-5 font-['Cormorant_Garamond',serif] text-lg text-[#F5F1E7]">{t.customerName}</div>
              </motion.div>
            ))}
          </div>

          {testimonials.length > 1 && (
            <div className="flex justify-center gap-2 mt-7">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setTestiSlide(i)}
                  aria-label={`Testimonial ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${i === testiSlide ? 'w-7 bg-[#C8A85A]' : 'w-1.5 bg-[#F5F1E7]/25'}`}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ================= NEWSLETTER ================= */}
      <section className="relative py-28 bg-[#111510]/60 overflow-hidden">
        <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_70%_50%,rgba(201,166,107,0.25),transparent_55%)]" />
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}
          className="relative max-w-xl mx-auto px-6 text-center">
          <h2 className="font-['Cormorant_Garamond',serif] text-[38px] sm:text-[46px] text-[#F5F1E7]">
            Join the <span className="italic text-[#C8A85A]">NMC</span> journal
          </h2>
          <p className="mt-4 text-[14px] text-[#F5F1E7]/55">
            Seasonal harvest notes, new formulations, and wellness rituals — no noise.
          </p>
          <form className="flex flex-col sm:flex-row gap-3 mt-8" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="Your email address"
              className="flex-1 bg-transparent border border-[#F5F1E7]/25 rounded-full px-6 py-3.5 text-sm text-[#F5F1E7] placeholder:text-[#F5F1E7]/35 outline-none focus:border-[#9DAA5A] transition-colors"
            />
            <button type="submit" className="bg-[#9DAA5A] text-[#111510] font-semibold text-sm px-8 py-3.5 rounded-full hover:bg-[#9CAD48] transition-colors">
              Subscribe
            </button>
          </form>
        </motion.div>
      </section>

    </div>
  );
}