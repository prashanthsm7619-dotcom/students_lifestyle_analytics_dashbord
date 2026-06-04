// src/pages/Fitness.jsx
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Dumbbell, Flame, Footprints, Heart, Plus } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { EXERCISE_TYPES } from '@utils/constants'
import toast from 'react-hot-toast'

const MOCK_STEPS = [
  { day: 'Mon', steps: 8200 }, { day: 'Tue', steps: 6500 }, { day: 'Wed', steps: 10200 },
  { day: 'Thu', steps: 7800 }, { day: 'Fri', steps: 9100 }, { day: 'Sat', steps: 12400 }, { day: 'Sun', steps: 5500 },
]
const MOCK_CALORIES = [
  { day: 'Mon', burned: 420 }, { day: 'Tue', burned: 310 }, { day: 'Wed', burned: 560 },
  { day: 'Thu', burned: 380 }, { day: 'Fri', burned: 490 }, { day: 'Sat', burned: 650 }, { day: 'Sun', burned: 290 },
]

export default function Fitness() {
  const [form, setForm] = useState({ type: 'Running', duration: '', calories: '', notes: '' })
  const [logs, setLogs] = useState([
    { id: 1, type: 'Running', duration: 30, calories: 280, date: 'Today' },
    { id: 2, type: 'Yoga', duration: 45, calories: 150, date: 'Yesterday' },
    { id: 3, type: 'HIIT', duration: 25, calories: 310, date: '2 days ago' },
  ])

  const handleLog = () => {
    if (!form.duration) { toast.error('Enter workout duration'); return }
    setLogs(prev => [{ id: Date.now(), ...form, date: 'Just now' }, ...prev])
    toast.success('Workout logged! 💪')
    setForm({ type: 'Running', duration: '', calories: '', notes: '' })
  }

  return (
    <div className="space-y-6">
      <div><h2 className="section-title">Fitness Dashboard</h2><p className="section-subtitle">Track workouts, steps and calories burned</p></div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Steps Today', value: '8,200', icon: Footprints, color: '#22c55e' },
          { label: 'Calories Burned', value: '420', icon: Flame, color: '#f97316' },
          { label: 'Active Minutes', value: '55 min', icon: Dumbbell, color: '#6170f3' },
          { label: 'Avg Heart Rate', value: '72 bpm', icon: Heart, color: '#ec4899' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card p-4">
            <s.icon size={18} className="mb-2" style={{ color: s.color }} />
            <div className="text-2xl font-display font-bold text-white mb-0.5">{s.value}</div>
            <div className="text-white/40 text-xs">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-4">Daily Steps — Last 7 Days</h3>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MOCK_STEPS} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" /><YAxis />
                  <Tooltip contentStyle={{ background: 'rgba(15,15,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                  <Bar dataKey="steps" fill="#22c55e" radius={[6,6,0,0]} maxBarSize={36} name="Steps" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Workout logs */}
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-4">Recent Workouts</h3>
            <div className="space-y-3">
              {logs.map(log => (
                <div key={log.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-green-500/10 flex items-center justify-center">
                      <Dumbbell size={16} className="text-green-400" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{log.type}</p>
                      <p className="text-white/40 text-xs">{log.date} · {log.duration} min</p>
                    </div>
                  </div>
                  <span className="text-orange-400 text-sm font-semibold">{log.calories} kcal</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-white font-display font-semibold mb-4">Log Workout</h3>
          <div className="space-y-3">
            <div>
              <label className="text-white/50 text-xs mb-1.5 block">Exercise Type</label>
              <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} className="input-field text-sm">
                {EXERCISE_TYPES.map(t => <option key={t} value={t} className="bg-dark-700">{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-white/50 text-xs mb-1.5 block">Duration (minutes)</label>
              <input type="number" placeholder="30" value={form.duration} onChange={e => setForm(p => ({ ...p, duration: e.target.value }))} className="input-field text-sm" />
            </div>
            <div>
              <label className="text-white/50 text-xs mb-1.5 block">Calories Burned</label>
              <input type="number" placeholder="250" value={form.calories} onChange={e => setForm(p => ({ ...p, calories: e.target.value }))} className="input-field text-sm" />
            </div>
            <div>
              <label className="text-white/50 text-xs mb-1.5 block">Notes</label>
              <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className="input-field text-sm resize-none" rows={2} placeholder="How did it feel?" />
            </div>
            <button onClick={handleLog} className="btn-primary w-full justify-center py-2.5 text-sm">
              <Plus size={16} /> Log Workout
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
