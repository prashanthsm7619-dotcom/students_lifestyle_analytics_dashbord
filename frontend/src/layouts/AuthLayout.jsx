// src/layouts/AuthLayout.jsx
import React from 'react'
import { Outlet, Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-dark-800">
        {/* Gradient mesh */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-primary-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-60 h-60 bg-accent-purple/15 rounded-full blur-3xl" />
          <div className="absolute top-3/4 left-1/3 w-40 h-40 bg-accent-cyan/10 rounded-full blur-2xl" />
        </div>

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'linear-gradient(rgba(97,112,243,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(97,112,243,0.5) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
              <span className="text-white font-display font-bold text-lg">S</span>
            </div>
            <span className="text-white font-display font-semibold text-xl tracking-tight">
              StudentsLifeDash
            </span>
          </Link>

          {/* Hero Text */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h1 className="text-5xl font-display font-bold text-white leading-tight">
                Take control of your{' '}
                <span className="text-gradient-blue">student life</span>
              </h1>
              <p className="mt-4 text-white/50 text-lg leading-relaxed">
                AI-powered analytics to help you study smarter, sleep better,
                and live healthier.
              </p>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex gap-8"
            >
              {[
                { value: '15K+', label: 'Students' },
                { value: '4.9★', label: 'Rating' },
                { value: '92%', label: 'Improved GPA' },
              ].map(stat => (
                <div key={stat.label}>
                  <div className="text-2xl font-display font-bold text-white">{stat.value}</div>
                  <div className="text-white/40 text-sm">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Quote */}
          <blockquote className="border-l-2 border-primary-500/50 pl-4">
            <p className="text-white/50 italic text-sm">
              &ldquo;StudentsLifeDash helped me increase my GPA from 3.1 to 3.8 in just one semester.&rdquo;
            </p>
            <footer className="mt-2 text-white/30 text-xs">— Arjun K., B.Tech CSE</footer>
          </blockquote>
        </div>
      </div>

      {/* Right Side - Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <span className="text-white font-bold">S</span>
            </div>
            <span className="text-white font-display font-semibold text-lg">StudentsLifeDash</span>
          </div>

          <Outlet />
        </div>
      </div>
    </div>
  )
}
