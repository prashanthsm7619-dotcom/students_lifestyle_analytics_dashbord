// src/pages/Home.jsx
import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Brain, Moon, Dumbbell, BarChart3, Target, Zap,
  Shield, Star, ArrowRight, ChevronDown, Sparkles
} from 'lucide-react'

// ========================
// Data
// ========================
const FEATURES = [
  { icon: Brain, title: 'AI-Powered Insights', desc: 'Get personalized recommendations powered by machine learning tailored to your unique lifestyle patterns.', color: '#a855f7', bg: 'rgba(168,85,247,0.1)' },
  { icon: Moon, title: 'Sleep Analytics', desc: 'Track sleep cycles, quality scores, and bedtime patterns to wake up feeling truly refreshed.', color: '#22d3ee', bg: 'rgba(34,211,238,0.1)' },
  { icon: Dumbbell, title: 'Fitness Tracking', desc: 'Log workouts, steps, and exercise data. Monitor your physical progress week by week.', color: '#22c55e', bg: 'rgba(34,197,94,0.1)' },
  { icon: BarChart3, title: 'Academic Analytics', desc: 'Track study hours, attendance, and academic performance with subject-wise breakdowns.', color: '#6170f3', bg: 'rgba(97,112,243,0.1)' },
  { icon: Target, title: 'Smart Goals', desc: 'Set, track, and achieve daily, weekly and monthly goals with AI-powered nudges.', color: '#f97316', bg: 'rgba(249,115,22,0.1)' },
  { icon: Shield, title: 'Burnout Detection', desc: 'AI monitors your lifestyle patterns and warns you before burnout sets in.', color: '#ec4899', bg: 'rgba(236,72,153,0.1)' },
]

const STATS = [
  { value: '15,000+', label: 'Students enrolled' },
  { value: '4.9 / 5', label: 'Average rating' },
  { value: '92%', label: 'Improved GPA' },
  { value: '2.1x', label: 'Productivity boost' },
]

const TESTIMONIALS = [
  { name: 'Madan Kamate', college: 'GAT', text: 'The sleep tracker completely changed how I rest. My focus improved within 2 weeks.', avatar: 'MK', rating: 5 },
  { name: 'Shashanka Reddy', college: 'GAT', text: 'The AI burnout alert was a lifesaver during exams. I never pushed myself too hard again.', avatar: 'SR', rating: 5 },
  { name: 'Vinith ', college: 'GAT', text: 'Finally a dashboard that actually understands student life. Highly recommended!', avatar: 'V', rating: 5 },
]

const PRICING = [
  {
    name: 'Free', price: 0, period: 'forever',
    features: ['Basic dashboard', '7-day history', 'Sleep tracking', 'Goal setting', 'Mobile app'],
    cta: 'Get Started', highlight: false,
  },
  {
    name: 'Student Pro', price: 99, period: 'month',
    features: ['Everything in Free', 'AI insights', '1-year history', 'Burnout detection', 'Timetable AI', 'Export PDF', 'Priority support'],
    cta: 'Start Free Trial', highlight: true,
  },
  {
    name: 'Campus', price: 499, period: 'month',
    features: ['Everything in Pro', 'Admin dashboard', 'Batch analytics', 'API access', 'Custom branding', 'Dedicated support'],
    cta: 'Contact Us', highlight: false,
  },
]

// ========================
// Sections
// ========================
function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #6170f3 0%, transparent 70%)', filter: 'blur(60px)' }}
        />
      </div>

      {/* Grid */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(97,112,243,1) 1px, transparent 1px), linear-gradient(90deg, rgba(97,112,243,1) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative z-10 max-w-4xl mx-auto"
      >
        {/* Badge */}
        <div className="inline-flex items-center gap-2 badge-primary mb-6 text-sm px-4 py-2">
          <Sparkles size={14} />
          AI-Powered Student Analytics Platform
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl font-display font-bold text-white leading-tight tracking-tight mb-6">
          Master your{' '}
          <span className="text-gradient-blue">student life</span>
          {' '}with AI
        </h1>

        <p className="text-white/50 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          Track sleep, study hours, fitness, nutrition, and mental wellness.
          Get personalized AI insights to study smarter and live healthier.
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link to="/register" className="btn-primary text-base px-8 py-4">
            Start Free Today
            <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn-secondary text-base px-8 py-4">
            View Demo
          </Link>
        </div>

        {/* Trust line */}
        <p className="mt-8 text-white/30 text-sm">
          No credit card required · Free forever plan · 15,000+ students
        </p>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-8 text-white/30"
      >
        <ChevronDown size={24} />
      </motion.div>
    </section>
  )
}

function StatsSection() {
  return (
    <section className="py-16 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="neon-divider mb-12" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl font-display font-bold text-white mb-1">{stat.value}</div>
              <div className="text-white/40 text-sm">{stat.label}</div>
            </motion.div>
          ))}
        </div>
        <div className="neon-divider mt-12" />
      </div>
    </section>
  )
}

function FeaturesSection() {
  return (
    <section id="features" className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-display font-bold text-white mb-4"
          >
            Everything a student needs
          </motion.h2>
          <p className="text-white/40 text-lg">One platform for your entire academic lifestyle</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feat, i) => (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass-card-hover p-6"
            >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                style={{ background: feat.bg }}>
                <feat.icon size={20} style={{ color: feat.color }} />
              </div>
              <h3 className="text-white font-display font-semibold text-lg mb-2">{feat.title}</h3>
              <p className="text-white/45 text-sm leading-relaxed">{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-display font-bold text-white mb-4">Students love it</h2>
          <p className="text-white/40">Real results from real students across India</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6"
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="text-white/70 text-sm leading-relaxed mb-5">&ldquo;{t.text}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-primary-600/30 border border-primary-500/30 flex items-center justify-center text-primary-300 text-sm font-bold">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-white text-sm font-medium">{t.name}</p>
                  <p className="text-white/40 text-xs">{t.college}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function PricingSection() {
  return (
    <section id="pricing" className="py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-display font-bold text-white mb-4">Simple pricing</h2>
          <p className="text-white/40">Start free, upgrade when you need more</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PRICING.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`relative glass-card p-6 ${plan.highlight ? 'border-primary-500/40' : ''}`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 badge-primary text-xs px-3 py-1">
                  Most Popular
                </div>
              )}
              <h3 className="text-white font-display font-bold text-xl mb-2">{plan.name}</h3>
              <div className="mb-6">
                <span className="text-4xl font-display font-bold text-white">
                  {plan.price === 0 ? 'Free' : `₹${plan.price}`}
                </span>
                {plan.price > 0 && <span className="text-white/40 text-sm">/{plan.period}</span>}
              </div>
              <ul className="space-y-2.5 mb-6">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-white/60 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className={`block text-center py-3 rounded-xl font-semibold text-sm transition-all ${
                  plan.highlight ? 'btn-primary w-full justify-center' : 'btn-secondary w-full justify-center'
                }`}
              >
                {plan.cta}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function CTASection() {
  return (
    <section className="py-20 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-12"
          style={{ background: 'linear-gradient(135deg, rgba(97,112,243,0.08), rgba(168,85,247,0.05))' }}
        >
          <h2 className="text-4xl font-display font-bold text-white mb-4">
            Ready to transform your student life?
          </h2>
          <p className="text-white/50 mb-8">
            Join 15,000+ students already using AI to study smarter.
          </p>
          <Link to="/register" className="btn-primary text-base px-10 py-4 inline-flex">
            Get Started Free
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
      style={{ background: 'rgba(10,10,15,0.8)', borderBottom: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)' }}>
      <Link to="/" className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
          <Zap size={16} className="text-white" />
        </div>
        <span className="text-white font-display font-semibold">StudentsLifeDash</span>
      </Link>

      <div className="hidden md:flex items-center gap-6">
        {['Features', 'Testimonials', 'Pricing'].map(item => (
          <a key={item} href={`#${item.toLowerCase()}`}
            className="text-white/50 hover:text-white text-sm transition-colors">
            {item}
          </a>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <Link to="/login" className="btn-ghost text-sm hidden sm:flex">Login</Link>
        <Link to="/register" className="btn-primary text-sm py-2 px-4">Sign Up Free</Link>
      </div>
    </nav>
  )
}

export default function Home() {
  return (
    <div className="bg-dark-900 min-h-screen">
      <Navbar />
      <main className="pt-16">
        <HeroSection />
        <StatsSection />
        <FeaturesSection />
        <TestimonialsSection />
        <PricingSection />
        <CTASection />
      </main>
      <footer className="py-8 px-6 border-t border-white/[0.06] text-center text-white/30 text-sm">
        © 2025 StudentsLifeDash. Built with ❤️ for students.
      </footer>
    </div>
  )
}
