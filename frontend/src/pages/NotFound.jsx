// src/pages/NotFound.jsx
import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        <div className="text-8xl font-display font-bold text-gradient-blue mb-4">404</div>
        <h1 className="text-2xl font-display font-bold text-white mb-2">Page Not Found</h1>
        <p className="text-white/40 mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link to="/" className="btn-secondary gap-2 text-sm py-2.5">
            <ArrowLeft size={16} /> Go Back
          </Link>
          <Link to="/dashboard" className="btn-primary gap-2 text-sm py-2.5">
            <Home size={16} /> Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
