// src/components/Charts/SleepChart.jsx
import React from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card p-3 text-sm">
        <p className="text-white/60 mb-1">{label}</p>
        <p className="text-cyan-400 font-semibold">{payload[0].value}h sleep</p>
        {payload[1] && <p className="text-primary-300">{payload[1].value}/10 quality</p>}
      </div>
    )
  }
  return null
}

export default function SleepChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="sleepGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="qualityGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6170f3" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6170f3" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="day" />
        <YAxis />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="hours"
          stroke="#22d3ee"
          strokeWidth={2}
          fill="url(#sleepGradient)"
          dot={{ fill: '#22d3ee', r: 4, strokeWidth: 0 }}
          activeDot={{ r: 6 }}
        />
        <Area
          type="monotone"
          dataKey="quality"
          stroke="#6170f3"
          strokeWidth={2}
          fill="url(#qualityGradient)"
          dot={{ fill: '#6170f3', r: 4, strokeWidth: 0 }}
          activeDot={{ r: 6 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
