// src/components/Charts/MoodChart.jsx
import React from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const score = payload[0].value
    const emoji = score >= 8 ? '😄' : score >= 6 ? '😊' : score >= 4 ? '😐' : '😟'
    return (
      <div className="glass-card p-3 text-sm">
        <p className="text-white/60 mb-1">{label}</p>
        <p className="text-pink-400 font-semibold">{emoji} {score}/10</p>
      </div>
    )
  }
  return null
}

export default function MoodChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="moodLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="day" />
        <YAxis domain={[0, 10]} />
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine y={5} stroke="rgba(255,255,255,0.1)" strokeDasharray="4 4" />
        <Line
          type="monotone"
          dataKey="score"
          stroke="url(#moodLine)"
          strokeWidth={2.5}
          dot={{ fill: '#ec4899', r: 4, strokeWidth: 0 }}
          activeDot={{ r: 6, fill: '#a855f7' }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
