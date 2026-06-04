// src/components/Common/LoadingSpinner.jsx
import React from 'react'
import { motion } from 'framer-motion'

export default function LoadingSpinner({ fullScreen = false, size = 'md', text = '' }) {
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-3',
  }

  const spinner = (
    <div className="flex flex-col items-center gap-3">
      <div
        className={`${sizes[size]} rounded-full border-primary-600/30 border-t-primary-500 animate-spin`}
      />
      {text && <p className="text-white/40 text-sm">{text}</p>}
    </div>
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-dark-900 flex items-center justify-center z-50">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="text-white font-display font-semibold text-xl">StudentsLifeDash</div>
          {spinner}
        </motion.div>
      </div>
    )
  }

  return spinner
}
