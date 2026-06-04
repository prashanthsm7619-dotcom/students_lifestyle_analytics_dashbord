// src/components/Cards/StatCard.jsx
import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import CountUp from 'react-countup'

export default function StatCard({
  title,
  value,
  unit = '',
  change,
  changeLabel,
  icon: Icon,
  iconColor = '#6170f3',
  iconBg = 'rgba(97,112,243,0.15)',
  gradient,
  delay = 0,
  prefix = '',
  decimals = 0,
}) {
  const isPositive = change > 0
  const isNeutral = change === 0 || change === undefined

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="glass-card-hover p-5"
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: iconBg }}
        >
          {Icon && <Icon size={18} style={{ color: iconColor }} />}
        </div>

        {/* Change indicator */}
        {!isNeutral && (
          <div className={`flex items-center gap-1 text-xs font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(change)}%
          </div>
        )}
      </div>

      {/* Value */}
      <div className="mb-1">
        <span className="text-2xl font-display font-bold text-white">
          {prefix}
          <CountUp
            end={typeof value === 'number' ? value : 0}
            duration={1.5}
            decimals={decimals}
            separator=","
          />
          {unit && <span className="text-lg font-normal text-white/50 ml-1">{unit}</span>}
        </span>
      </div>

      {/* Title */}
      <p className="text-white/50 text-sm">{title}</p>

      {/* Change label */}
      {changeLabel && (
        <p className="text-white/30 text-xs mt-1">{changeLabel}</p>
      )}

      {/* Optional gradient bar at bottom */}
      {gradient && (
        <div className="mt-3 h-0.5 rounded-full" style={{ background: gradient }} />
      )}
    </motion.div>
  )
}
