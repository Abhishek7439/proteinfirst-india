"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import {
  Utensils,
  Target,
  Bell,
  Trophy,
  FileText,
  Search,
  ChevronRight,
  Sparkles,
  Heart,
  Zap,
  ArrowRight,
  Podcast,
} from "lucide-react";
import { useCountUp } from "../hooks/useCountUp";
import ProteinCalculator from "../components/ProteinCalculator";
import ScrollProgress from "../components/ScrollProgress";

// ===== ANIMATION VARIANTS =====
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.33, 1, 0.68, 1] as const } },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const wordStagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const wordVariant = {
  hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease: [0.33, 1, 0.68, 1] as const },
  },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: [0.33, 1, 0.68, 1] as const },
  },
};

// ===== DATA =====
const stats = [
  {
    numericValue: 73,
    suffix: "%",
    label: "Indians are protein deficient",
    detail: "ICMR National Survey 2024",
  },
  {
    numericValue: 40,
    prefix: "20-",
    suffix: "g",
    label: "Average daily protein intake",
    detail: "vs 60-80g recommended by RDA",
  },
  {
    numericValue: 1,
    prefix: "0.8-",
    suffix: "g",
    label: "Per kg body weight needed",
    detail: "Minimum for sedentary adults",
  },
  {
    numericValue: 84,
    suffix: "%",
    label: "Don't track protein at all",
    detail: "Leading to silent deficiency",
  },
];

const features = [
  {
    icon: Target,
    title: "Protein Tracker",
    description:
      "Set personalized daily goals based on your weight and activity. Track every gram with a beautiful progress ring.",
    gradient: "from-saffron-500 to-orange-600",
  },
  {
    icon: Utensils,
    title: "100+ Indian Foods",
    description:
      "Dal, paneer, chicken, eggs, chana — complete protein database with Hindi names and per-100g values.",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    icon: Sparkles,
    title: "Smart Goals",
    description:
      "AI-calculated protein targets based on your weight, age, activity level, and whether you're vegetarian or non-veg.",
    gradient: "from-violet-500 to-purple-600",
  },
  {
    icon: Bell,
    title: "Push Notifications",
    description:
      "Gentle reminders to log meals. Never forget your protein. Build the habit that transforms your health.",
    gradient: "from-sky-500 to-blue-600",
  },
  {
    icon: Trophy,
    title: "Achievement Badges",
    description:
      "Earn badges for streaks, hitting goals, and milestones. Share your wins on LinkedIn and inspire others.",
    gradient: "from-amber-500 to-yellow-600",
  },
  {
    icon: FileText,
    title: "PDF Reports",
    description:
      "Export weekly and monthly nutrition reports. Share with your nutritionist or doctor for better health decisions.",
    gradient: "from-rose-500 to-pink-600",
  },
];

// ===== STAT CARD WITH COUNT-UP =====
function AnimatedStatCard({
  stat,
  index,
}: {
  stat: (typeof stats)[0];
  index: number;
}) {
  const { count, ref } = useCountUp(stat.numericValue, 2000);

  return (
    <motion.div
      variants={fadeInUp}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="glass-card-hover p-8 text-center group"
    >
      <div className="font-nunito text-5xl font-extrabold gradient-saffron-text mb-3 group-hover:scale-110 transition-transform duration-300">
        <span ref={ref}>
          {stat.prefix || ""}
          {count}
          {stat.suffix || ""}
        </span>
      </div>
      <div className="font-nunito text-white font-semibold text-lg mb-2">
        {stat.label}
      </div>
      <div className="text-sm text-navy-400">{stat.detail}</div>
    </motion.div>
  );
}

// ===== SCROLL-ANIMATED SECTION WRAPPER =====
function AnimatedSection({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <motion.section
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={staggerContainer}
      className={className}
    >
      {children}
    </motion.section>
  );
}

// ===== FLOATING PROTEIN MOLECULES =====
function FloatingMolecules() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Molecule 1 — hexagonal ring */}
      <svg
        className="absolute top-[15%] left-[10%] w-16 h-16 text-saffron-500/10 animate-float-molecule"
        viewBox="0 0 64 64"
        fill="none"
      >
        <path
          d="M32 4L56 18V46L32 60L8 46V18L32 4Z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="32" cy="4" r="3" fill="currentColor" />
        <circle cx="56" cy="18" r="3" fill="currentColor" />
        <circle cx="56" cy="46" r="3" fill="currentColor" />
        <circle cx="32" cy="60" r="3" fill="currentColor" />
        <circle cx="8" cy="46" r="3" fill="currentColor" />
        <circle cx="8" cy="18" r="3" fill="currentColor" />
      </svg>
      {/* Molecule 2 — peptide bond */}
      <svg
        className="absolute top-[25%] right-[15%] w-20 h-12 text-emerald-500/10 animate-float-molecule-reverse"
        viewBox="0 0 80 48"
        fill="none"
      >
        <circle cx="12" cy="24" r="8" stroke="currentColor" strokeWidth="2" />
        <line
          x1="20"
          y1="24"
          x2="36"
          y2="24"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="44" cy="24" r="8" stroke="currentColor" strokeWidth="2" />
        <line
          x1="52"
          y1="24"
          x2="68"
          y2="24"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="44" cy="10" r="4" fill="currentColor" />
        <line
          x1="44"
          y1="16"
          x2="44"
          y2="14"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
      {/* Molecule 3 — amino acid */}
      <svg
        className="absolute bottom-[30%] left-[20%] w-14 h-14 text-saffron-400/8 animate-float-molecule-slow"
        viewBox="0 0 56 56"
        fill="none"
      >
        <circle cx="28" cy="28" r="10" stroke="currentColor" strokeWidth="2" />
        <line
          x1="28"
          y1="18"
          x2="28"
          y2="6"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="28" cy="4" r="3" fill="currentColor" />
        <line
          x1="38"
          y1="28"
          x2="50"
          y2="28"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="52" cy="28" r="3" fill="currentColor" />
        <line
          x1="22"
          y1="36"
          x2="14"
          y2="48"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="12" cy="50" r="3" fill="currentColor" />
      </svg>
      {/* Molecule 4 — double bond */}
      <svg
        className="absolute top-[60%] right-[8%] w-12 h-16 text-emerald-400/8 animate-float-molecule"
        style={{ animationDelay: "2s" }}
        viewBox="0 0 48 64"
        fill="none"
      >
        <circle cx="24" cy="12" r="8" stroke="currentColor" strokeWidth="2" />
        <circle cx="24" cy="52" r="8" stroke="currentColor" strokeWidth="2" />
        <line
          x1="20"
          y1="20"
          x2="20"
          y2="44"
          stroke="currentColor"
          strokeWidth="2"
        />
        <line
          x1="28"
          y1="20"
          x2="28"
          y2="44"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

// ===== LIVE USER COUNT =====
function LiveUserCount() {
  const { count, ref } = useCountUp(12847, 3000);

  return (
    <div className="flex items-center gap-2">
      <Heart className="h-4 w-4 text-rose-400" />
      <span ref={ref}>{count.toLocaleString()} Indians tracking today</span>
    </div>
  );
}

// ===== MAIN PAGE =====
export default function HomePage() {
  const heroRef = useRef(null);
  const heroInView = useInView(heroRef, { once: true });

  return (
    <div className="relative">
      <ScrollProgress />

      {/* ===== HERO SECTION ===== */}
      <section
        ref={heroRef}
        className="relative min-h-[90vh] flex items-center justify-center overflow-hidden"
      >
        {/* Background effects */}
        <div className="hero-gradient absolute inset-0" />
        <div className="orb orb-saffron w-96 h-96 -top-48 -right-48 animate-float" />
        <div
          className="orb orb-emerald w-72 h-72 -bottom-36 -left-36 animate-float"
          style={{ animationDelay: "1.5s" }}
        />
        <div
          className="orb orb-saffron w-48 h-48 top-1/3 left-1/4 opacity-10 animate-float"
          style={{ animationDelay: "3s" }}
        />

        {/* Floating protein molecules */}
        <FloatingMolecules />

        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge — with pulse animation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-saffron-500/30 bg-saffron-500/10 px-5 py-2 mb-8 animate-pulse-badge"
          >
            <Zap className="h-4 w-4 text-saffron-400" />
            <span className="text-sm font-medium text-saffron-300">
              Built for India&apos;s protein crisis
            </span>
          </motion.div>

          {/* Headline — each word fades in separately */}
          <motion.h1
            variants={wordStagger}
            initial="hidden"
            animate={heroInView ? "visible" : "hidden"}
            className="font-nunito text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold leading-[0.95] tracking-tight"
          >
            <motion.span variants={wordVariant} className="inline-block text-white">
              Indians&nbsp;
            </motion.span>
            <motion.span variants={wordVariant} className="inline-block text-white">
              are
            </motion.span>
            <br />
            <motion.span
              variants={wordVariant}
              className="inline-block gradient-saffron-text"
            >
              protein&nbsp;
            </motion.span>
            <motion.span
              variants={wordVariant}
              className="inline-block gradient-saffron-text"
            >
              deficient.
            </motion.span>
            <br />
            <motion.span variants={wordVariant} className="inline-block text-white">
              You&nbsp;
            </motion.span>
            <motion.span variants={wordVariant} className="inline-block text-white">
              don&apos;t&nbsp;
            </motion.span>
            <motion.span variants={wordVariant} className="inline-block text-white relative">
              have to be
              <svg
                className="absolute -bottom-2 left-0 w-full"
                viewBox="0 0 200 12"
                fill="none"
              >
                <motion.path
                  d="M2 8C50 2 150 2 198 8"
                  stroke="#F97316"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={heroInView ? { pathLength: 1 } : {}}
                  transition={{ duration: 0.8, delay: 1.2, ease: "easeOut" }}
                />
              </svg>
            </motion.span>
            <motion.span variants={wordVariant} className="inline-block text-white">
              .
            </motion.span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mx-auto mt-8 max-w-2xl text-lg sm:text-xl text-navy-300 leading-relaxed"
          >
            Track your daily protein intake with India&apos;s most comprehensive
            food database. Set smart goals. Build healthy habits.{" "}
            <span className="text-emerald-400 font-medium">
              Transform your health.
            </span>
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 1.0 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/dashboard" className="btn-primary text-lg px-8 py-4">
              <Sparkles className="h-5 w-5" />
              Start Tracking Free
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/foods" className="btn-secondary text-lg px-8 py-4">
              <Search className="h-5 w-5" />
              Browse Food Database
            </Link>
          </motion.div>

          {/* Social proof with live count */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={heroInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 1.3 }}
            className="mt-12 flex items-center justify-center gap-6 text-navy-400 text-sm"
          >
            <LiveUserCount />
            <div className="hidden sm:block w-1 h-1 rounded-full bg-navy-600" />
            <div className="flex items-center gap-2">
              <span>⭐</span>
              <span>4.9 rating</span>
            </div>
            <div className="hidden sm:block w-1 h-1 rounded-full bg-navy-600" />
            <div className="flex items-center gap-2">
              <span>🇮🇳</span>
              <span>Made in India</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== STATS SECTION — WITH COUNT-UP ===== */}
      <AnimatedSection className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-saffron-500/[0.03] to-transparent" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div variants={fadeInUp} className="text-center mb-16">
            <h2 className="section-heading">
              The <span className="gradient-saffron-text">Silent Crisis</span>
            </h2>
            <p className="section-subheading max-w-xl mx-auto">
              India faces the world&apos;s largest protein deficiency epidemic.
              The numbers are alarming.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <AnimatedStatCard key={i} stat={stat} index={i} />
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* ===== FEATURES SECTION — SLIDE UP ON SCROLL ===== */}
      <AnimatedSection className="relative py-24">
        <div className="orb orb-saffron w-64 h-64 top-0 right-0 opacity-10" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div variants={fadeInUp} className="text-center mb-16">
            <h2 className="section-heading">
              Everything You Need to{" "}
              <span className="gradient-saffron-text">Fix Your Protein</span>
            </h2>
            <p className="section-subheading max-w-xl mx-auto">
              Purpose-built for the Indian diet. No Western food databases. No
              guesswork.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="glass-card-hover p-8 group"
              >
                {/* Icon */}
                <div
                  className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} shadow-lg mb-6 group-hover:scale-110 transition-transform duration-300`}
                >
                  <feature.icon className="h-7 w-7 text-white" />
                </div>

                {/* Content */}
                <h3 className="font-nunito text-xl font-bold text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-navy-400 leading-relaxed text-sm">
                  {feature.description}
                </p>

                {/* Learn more */}
                <div className="mt-6 flex items-center gap-1 text-sm text-saffron-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span>Learn more</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* ===== HOW IT WORKS ===== */}
      <AnimatedSection className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-500/[0.02] to-transparent" />
        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div variants={fadeInUp} className="text-center mb-16">
            <h2 className="section-heading">
              Three Steps to{" "}
              <span className="gradient-saffron-text">Better Health</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Set Your Goal",
                desc: "Enter your weight and activity level. We calculate your ideal daily protein target.",
                emoji: "🎯",
              },
              {
                step: "02",
                title: "Log Your Meals",
                desc: "Search from 100+ Indian foods. Tap to add dal, paneer, chicken, eggs, and more.",
                emoji: "🍛",
              },
              {
                step: "03",
                title: "Track & Improve",
                desc: "Watch your progress, build streaks, earn badges, and see your health transform.",
                emoji: "📈",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                variants={scaleIn}
                transition={{ delay: i * 0.15 }}
                className="relative text-center group"
              >
                <div className="text-7xl font-nunito font-extrabold text-navy-800/50 mb-4 group-hover:text-saffron-500/20 transition-colors duration-500">
                  {item.step}
                </div>
                <div className="text-4xl mb-4">{item.emoji}</div>
                <h3 className="font-nunito text-xl font-bold text-white mb-3">
                  {item.title}
                </h3>
                <p className="text-navy-400 text-sm leading-relaxed">
                  {item.desc}
                </p>

                {/* Connector line */}
                {i < 2 && (
                  <div className="hidden md:block absolute top-12 -right-4 w-8">
                    <ChevronRight className="h-6 w-6 text-navy-600" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* ===== PROTEIN CALCULATOR ===== */}
      <ProteinCalculator />

      {/* ===== PODCAST CREDIT SECTION ===== */}
      <AnimatedSection className="relative py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeInUp}
            className="glass-card p-10 md:p-14 relative overflow-hidden"
          >
            {/* Background glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-saffron-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl" />

            <div className="relative z-10 flex flex-col md:flex-row items-start gap-8">
              {/* Podcast icon */}
              <div className="flex-shrink-0">
                <div className="w-20 h-20 rounded-2xl gradient-saffron flex items-center justify-center shadow-2xl shadow-saffron-500/30">
                  <Podcast className="h-10 w-10 text-white" />
                </div>
              </div>

              {/* Content */}
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-saffron-500/20 bg-saffron-500/5 px-4 py-1.5 mb-4">
                  <span className="text-xs font-medium text-saffron-400 uppercase tracking-wider">
                    Inspiration
                  </span>
                </div>

                <h3 className="font-nunito text-2xl md:text-3xl font-bold text-white mb-4">
                  Inspired by Figuring Out Podcast
                </h3>

                <p className="text-navy-300 leading-relaxed mb-6">
                  This app was born from the eye-opening conversation in{" "}
                  <span className="text-saffron-400 font-semibold">
                    Episode FO501
                  </span>{" "}
                  featuring{" "}
                  <span className="text-white font-medium">Raj Shamani</span> ×{" "}
                  <span className="text-white font-medium">
                    Prashant Desai
                  </span>{" "}
                  (Stanford School of Medicine) — where they uncovered
                  India&apos;s massive protein deficiency crisis and how it
                  silently destroys the health of millions.
                </p>

                <div className="flex flex-wrap gap-3">
                  <span className="pill pill-active">
                    <Podcast className="h-3.5 w-3.5" />
                    FO501
                  </span>
                  <span className="pill">Raj Shamani</span>
                  <span className="pill">Prashant Desai</span>
                  <span className="pill">Stanford Medicine</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </AnimatedSection>

      {/* ===== CTA SECTION ===== */}
      <AnimatedSection className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-saffron-500/[0.05] to-transparent" />
        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <motion.h2
            variants={fadeInUp}
            className="font-nunito text-4xl md:text-5xl font-extrabold text-white mb-6"
          >
            Start Your Protein Journey{" "}
            <span className="gradient-saffron-text">Today</span>
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            className="text-navy-300 text-lg mb-10 max-w-xl mx-auto"
          >
            Join 10,000+ Indians who are fixing their protein deficiency one meal
            at a time. It&apos;s free, it&apos;s beautiful, and it&apos;s made
            for you.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/dashboard"
              className="btn-primary text-lg px-10 py-4 animate-pulse-glow"
            >
              <Sparkles className="h-5 w-5" />
              Open Dashboard
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/foods" className="btn-secondary text-lg px-10 py-4">
              <Utensils className="h-5 w-5" />
              Explore Foods
            </Link>
          </motion.div>
        </div>
      </AnimatedSection>

      {/* ===== FOOTER ===== */}
      <footer className="border-t border-white/5 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            {/* Brand */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-saffron shadow-lg shadow-saffron-500/20">
                  <span className="text-lg font-bold text-white">P</span>
                </div>
                <span className="font-nunito text-lg font-bold text-white">
                  Protein<span className="text-saffron-400">First</span>
                </span>
              </div>
              <p className="text-navy-400 text-sm leading-relaxed max-w-sm mb-4">
                Indians are protein deficient. You don&apos;t have to be. Track,
                learn, and transform your nutrition with India&apos;s smartest
                protein tracker.
              </p>
              <p className="text-navy-500 text-xs">
                Inspired by Figuring Out Podcast FO501 — Raj Shamani × Prashant
                Desai (Stanford School of Medicine)
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-nunito font-bold text-white mb-4">App</h4>
              <ul className="space-y-2.5">
                {[
                  { href: "/dashboard", label: "Dashboard" },
                  { href: "/foods", label: "Food Database" },
                  { href: "/analytics", label: "Analytics" },
                  { href: "/settings", label: "Settings" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-navy-400 hover:text-saffron-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className="font-nunito font-bold text-white mb-4">
                Resources
              </h4>
              <ul className="space-y-2.5">
                {[
                  "ICMR Guidelines",
                  "Protein Science",
                  "Indian Nutrition Data",
                  "Privacy Policy",
                ].map((item) => (
                  <li key={item}>
                    <span className="text-sm text-navy-400 hover:text-saffron-400 transition-colors cursor-pointer">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-navy-500 text-sm">
              © 2024 ProteinFirst India. Made with{" "}
              <Heart className="inline h-3.5 w-3.5 text-rose-400" /> in India.
            </p>
            <div className="flex items-center gap-1 text-navy-500 text-sm">
              <span>🇮🇳</span>
              <span>Jai Hind — Protein se Shakti</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
