// src/pages/SleepTracker.jsx
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Moon, Sun, Clock, TrendingUp, TrendingDown, Plus } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { SLEEP_QUALITY_OPTIONS } from '@utils/constants'
import { analyticsService } from '@services/analyticsService'
import toast from 'react-hot-toast'

const MOCK_WEEKLY = [
  { day: 'Mon', hours: 7.5, quality: 8, bedtime: '22:30', wake: '06:00' },
  { day: 'Tue', hours: 6.0, quality: 6, bedtime: '00:00', wake: '06:00' },
  { day: 'Wed', hours: 8.0, quality: 9, bedtime: '22:00', wake: '06:00' },
  { day: 'Thu', hours: 5.5, quality: 5, bedtime: '01:00', wake: '06:30' },
  { day: 'Fri', hours: 7.0, quality: 7, bedtime: '23:00', wake: '06:00' },
  { day: 'Sat', hours: 9.0, quality: 9, bedtime: '23:30', wake: '08:30' },
  { day: 'Sun', hours: 8.5, quality: 8, bedtime: '23:00', wake: '07:30' },
]

const SLEEP_TIPS = [
  '📵 Avoid screens 1 hour before bed',
  '🌡️ Keep room temperature 18–22°C',
  '☕ No caffeine after 2 PM',
  '🧘 Try a 5-min bedtime meditation',
  '⏰ Keep consistent sleep/wake times',
]

function SleepLogForm({ onSave }) {
  const [form, setForm] = useState({
    bedtime: '', wake_time: '', quality: 'good',
    notes: '', date: new Date().toISOString().split('T')[0],
  })
  const [saving, setSaving] = useState(false)

  const calcHours = () => {
    if (!form.bedtime || !form.wake_time) return null
    const [bh, bm] = form.bedtime.split(':').map(Number)
    const [wh, wm] = form.wake_time.split(':').map(Number)
    let mins = (wh * 60 + wm) - (bh * 60 + bm)
    if (mins < 0) mins += 24 * 60
    return (mins / 60).toFixed(1)
  }

  const hours = calcHours()

  const handleSave = async () => {
    if (!form.bedtime || !form.wake_time) { toast.error('Please enter bedtime and wake time'); return }
    setSaving(true)
    try {
      await analyticsService.logLifestyle({ sleep_bedtime: form.bedtime, sleep_wake: form.wake_time, sleep_quality: form.quality, sleep_notes: form.notes, date: form.date })
      toast.success('Sleep logged! 🌙')
      onSave()
    } catch {
      toast.error('Failed to save sleep log')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="glass-card p-5">
      <h3 className="text-white font-display font-semibold mb-4">Log Sleep</h3>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-white/50 text-xs mb-1.5 block flex items-center gap-1"><Moon size={10} /> Bedtime</label>
            <input type="time" value={form.bedtime} onChange={e => setForm(p => ({ ...p, bedtime: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="text-white/50 text-xs mb-1.5 block flex items-center gap-1"><Sun size={10} /> Wake Time</label>
            <input type="time" value={form.wake_time} onChange={e => setForm(p => ({ ...p, wake_time: e.target.value }))} className="input-field" />
          </div>
        </div>

        {hours && (
          <div className="flex items-center justify-center gap-2 py-3 rounded-xl" style={{ background: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.15)' }}>
            <Clock size={14} className="text-cyan-400" />
            <span className="text-cyan-400 font-semibold">{hours} hours of sleep</span>
            {Number(hours) >= 8
              ? <TrendingUp size={14} className="text-green-400" />
              : <TrendingDown size={14} className="text-orange-400" />}
          </div>
        )}

        <div>
          <label className="text-white/50 text-xs mb-1.5 block">Sleep Quality</label>
          <div className="grid grid-cols-4 gap-2">
            {SLEEP_QUALITY_OPTIONS.map(q => (
              <button
                key={q.value}
                onClick={() => setForm(p => ({ ...p, quality: q.value }))}
                className={`py-2 px-2 rounded-xl text-xs font-medium transition-all ${
                  form.quality === q.value
                    ? 'bg-primary-600 text-white border border-primary-500'
                    : 'bg-white/[0.04] text-white/50 border border-white/[0.08] hover:border-white/20'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-white/50 text-xs mb-1.5 block">Notes (optional)</label>
          <textarea
            value={form.notes}
            onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
            placeholder="Dreams, disturbances, how you felt..."
            className="input-field resize-none text-sm"
            rows={2}
          />
        </div>

        <div>
          <label className="text-white/50 text-xs mb-1.5 block">Date</label>
          <input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} className="input-field" />
        </div>

        <button onClick={handleSave} disabled={saving} className="btn-primary w-full justify-center py-3 text-sm">
          {saving ? 'Saving…' : 'Log Sleep'}
        </button>
      </div>
    </div>
  )
}

export default function SleepTracker() {
  const [_refreshKey, setRefreshKey] = useState(0)
  const avgHours = (MOCK_WEEKLY.reduce((s, d) => s + d.hours, 0) / MOCK_WEEKLY.length).toFixed(1)
  const avgQuality = (MOCK_WEEKLY.reduce((s, d) => s + d.quality, 0) / MOCK_WEEKLY.length).toFixed(1)

  return (
    <div key={_refreshKey} className="space-y-6">
      <div>
        <h2 className="section-title">Sleep Tracker</h2>
        <p className="section-subtitle">Monitor your sleep patterns and improve rest quality</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Avg Sleep', value: `${avgHours}h`, color: '#22d3ee', icon: Moon },
          { label: 'Avg Quality', value: `${avgQuality}/10`, color: '#6170f3', icon: TrendingUp },
          { label: 'Avg Bedtime', value: '23:02', color: '#a855f7', icon: Moon },
          { label: 'Sleep Debt', value: '4.5h', color: '#f97316', icon: Clock },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card p-4">
            <s.icon size={18} className="mb-2" style={{ color: s.color }} />
            <div className="text-2xl font-display font-bold text-white mb-0.5">{s.value}</div>
            <div className="text-white/40 text-xs">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Charts */}
        <div className="lg:col-span-2 space-y-5">
          {/* Hours Chart */}
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-4">Sleep Duration — Last 7 Days</h3>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOCK_WEEKLY} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sleepArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis domain={[0, 12]} />
                  <Tooltip contentStyle={{ background: 'rgba(15,15,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                  {/* Reference line at 8 hours */}
                  <Area type="monotone" dataKey="hours" stroke="#22d3ee" fill="url(#sleepArea)" strokeWidth={2} dot={{ fill: '#22d3ee', r: 4, strokeWidth: 0 }} name="Hours" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quality Chart */}
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-4">Sleep Quality Score</h3>
            <div style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MOCK_WEEKLY} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip contentStyle={{ background: 'rgba(15,15,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                  <Bar dataKey="quality" name="Quality" fill="#6170f3" radius={[6, 6, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sleep log table */}
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-4">Sleep Log History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {['Day', 'Bedtime', 'Wake', 'Hours', 'Quality'].map(h => (
                      <th key={h} className="text-white/40 text-xs font-medium text-left pb-3 pr-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {MOCK_WEEKLY.map(row => (
                    <tr key={row.day}>
                      <td className="py-2.5 pr-4 text-white/80">{row.day}</td>
                      <td className="py-2.5 pr-4 text-white/60 font-mono">{row.bedtime}</td>
                      <td className="py-2.5 pr-4 text-white/60 font-mono">{row.wake}</td>
                      <td className="py-2.5 pr-4">
                        <span className={`font-semibold ${row.hours >= 8 ? 'text-green-400' : row.hours >= 7 ? 'text-cyan-400' : 'text-orange-400'}`}>
                          {row.hours}h
                        </span>
                      </td>
                      <td className="py-2.5">
                        <div className="flex items-center gap-1.5">
                          <div className="w-16 h-1.5 rounded-full bg-white/[0.08]">
                            <div className="h-full rounded-full bg-primary-500" style={{ width: `${row.quality * 10}%` }} />
                          </div>
                          <span className="text-white/50 text-xs">{row.quality}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-5">
          <SleepLogForm onSave={() => setRefreshKey(k => k + 1)} />

          {/* Sleep Tips */}
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-3">💡 Sleep Tips</h3>
            <div className="space-y-2.5">
              {SLEEP_TIPS.map((tip, i) => (
                <p key={i} className="text-white/55 text-xs leading-relaxed">{tip}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
