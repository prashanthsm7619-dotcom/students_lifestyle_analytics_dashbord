// src/pages/ScreenTime.jsx
import React, { useMemo, useState } from 'react'
import {
  Monitor,
  Smartphone,
  Globe,
  TrendingDown,
  Plus,
  TimerReset,
  ShieldCheck,
  Trash2,
  Target,
} from 'lucide-react'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import toast from 'react-hot-toast'
import { analyticsService } from '@services/analyticsService'

const CATEGORY_COLORS = {
  Study: '#6170f3',
  Productivity: '#22d3ee',
  Social: '#ec4899',
  Entertainment: '#f97316',
  Communication: '#22c55e',
  Other: '#a855f7',
}

const INITIAL_APPS = [
  { id: 1, name: 'YouTube', hours: 2.5, category: 'Entertainment' },
  { id: 2, name: 'Instagram', hours: 1.8, category: 'Social' },
  { id: 3, name: 'Google Chrome', hours: 3.2, category: 'Study' },
  { id: 4, name: 'WhatsApp', hours: 0.9, category: 'Communication' },
  { id: 5, name: 'VS Code', hours: 2.1, category: 'Productivity' },
  { id: 6, name: 'Twitter/X', hours: 0.6, category: 'Social' },
]

const WEEK_PATTERN = [
  { day: 'Mon', factor: 0.88 },
  { day: 'Tue', factor: 0.96 },
  { day: 'Wed', factor: 0.82 },
  { day: 'Thu', factor: 1 },
  { day: 'Fri', factor: 1.1 },
  { day: 'Sat', factor: 1.22 },
  { day: 'Sun', factor: 1.12 },
]

const emptyForm = {
  name: '',
  hours: 1,
  category: 'Study',
}

const toHours = (value) => Number(Number(value || 0).toFixed(1))

export default function ScreenTime() {
  const [apps, setApps] = useState(INITIAL_APPS)
  const [form, setForm] = useState(emptyForm)
  const [dailyGoal, setDailyGoal] = useState(8)
  const [focusTarget, setFocusTarget] = useState(4)
  const [focusMode, setFocusMode] = useState('balanced')
  const [saving, setSaving] = useState(false)

  const summary = useMemo(() => {
    const total = toHours(apps.reduce((sum, app) => sum + app.hours, 0))
    const byCategory = apps.reduce((acc, app) => {
      acc[app.category] = toHours((acc[app.category] || 0) + app.hours)
      return acc
    }, {})
    const productive = toHours((byCategory.Study || 0) + (byCategory.Productivity || 0))
    const distracting = toHours((byCategory.Social || 0) + (byCategory.Entertainment || 0))
    const focusScore = Math.max(0, Math.min(100, Math.round(70 + productive * 7 - distracting * 8 - Math.max(total - dailyGoal, 0) * 6)))
    const remaining = toHours(dailyGoal - total)
    const categoryRows = Object.entries(byCategory).map(([name, hours]) => ({
      name,
      hours,
      color: CATEGORY_COLORS[name] || CATEGORY_COLORS.Other,
    }))
    const weeklyRows = WEEK_PATTERN.map(({ day, factor }) => ({
      day,
      productive: toHours(productive * factor),
      distracting: toHours(distracting * factor),
      other: toHours(Math.max(total - productive - distracting, 0) * factor),
    }))

    return { total, byCategory, productive, distracting, focusScore, remaining, categoryRows, weeklyRows }
  }, [apps, dailyGoal])

  const recommendations = useMemo(() => {
    const tips = []
    if (summary.total > dailyGoal) {
      tips.push(`Reduce ${toHours(summary.total - dailyGoal)}h to meet today's screen goal.`)
    } else {
      tips.push(`You have ${Math.max(summary.remaining, 0)}h left before today's goal.`)
    }
    if (summary.distracting > summary.productive) {
      tips.push('Social and entertainment time is higher than study time. Block one distracting app during your next focus session.')
    } else {
      tips.push('Productive screen time is leading. Keep entertainment after your study blocks.')
    }
    if (focusMode === 'strict') {
      tips.push('Strict mode: keep only Study and Productivity apps during focus hours.')
    } else if (focusMode === 'exam') {
      tips.push(`Exam mode: reserve at least ${focusTarget}h for study tools before entertainment.`)
    } else {
      tips.push('Balanced mode: use short app checks between longer study blocks.')
    }
    return tips
  }, [dailyGoal, focusMode, focusTarget, summary])

  const addApp = (event) => {
    event.preventDefault()
    if (!form.name.trim()) return

    setApps((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: form.name.trim(),
        hours: toHours(form.hours),
        category: form.category,
      },
    ])
    setForm(emptyForm)
  }

  const updateAppHours = (id, hours) => {
    setApps((prev) => prev.map((app) => (app.id === id ? { ...app, hours: toHours(hours) } : app)))
  }

  const removeApp = (id) => {
    setApps((prev) => prev.filter((app) => app.id !== id))
  }

  const resetApps = () => {
    setApps(INITIAL_APPS)
    setDailyGoal(8)
    setFocusTarget(4)
    setFocusMode('balanced')
  }

  const saveScreenTime = async () => {
    setSaving(true)
    try {
      const socialMinutes = apps
        .filter((app) => app.category === 'Social')
        .reduce((sum, app) => sum + app.hours * 60, 0)

      await analyticsService.logLifestyle({
        screen_time_minutes: Math.round(summary.total * 60),
        social_media_minutes: Math.round(socialMinutes),
        focus_level: Math.max(1, Math.min(10, Math.round(summary.focusScore / 10))),
        productivity: summary.focusScore,
      })

      toast.success('Screen time saved for analytics')
    } catch {
      toast.error('Could not save screen time')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="section-title">Screen Time Analytics</h2>
          <p className="section-subtitle">Enter your real app usage, set limits, and get live focus guidance.</p>
        </div>
        <button onClick={resetApps} className="btn-secondary text-sm py-2 px-3 gap-2">
          <TimerReset size={14} />
          Reset
        </button>
        <button onClick={saveScreenTime} disabled={saving} className="btn-primary text-sm py-2 px-3 gap-2">
          <ShieldCheck size={14} />
          {saving ? 'Saving...' : 'Save Today'}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Today', value: `${summary.total}h`, color: '#a855f7', icon: Monitor },
          { label: 'Productive', value: `${summary.productive}h`, color: '#22d3ee', icon: ShieldCheck },
          { label: 'Distracting', value: `${summary.distracting}h`, color: '#ec4899', icon: TrendingDown },
          { label: 'Focus Score', value: `${summary.focusScore}%`, color: '#22c55e', icon: Target },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="glass-card p-4">
              <Icon size={18} style={{ color: stat.color }} className="mb-2" />
              <div className="text-2xl font-display font-bold text-white mb-0.5">{stat.value}</div>
              <div className="text-white/40 text-xs">{stat.label}</div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-1 glass-card p-5 space-y-5">
          <div>
            <h3 className="text-white font-display font-semibold">Add App Usage</h3>
            <p className="text-white/40 text-xs mt-1">Use today&apos;s actual screen time numbers.</p>
          </div>

          <form onSubmit={addApp} className="space-y-3">
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="App or website name"
              className="input-field text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-white/50 text-xs">Hours</span>
                <input
                  type="number"
                  min="0"
                  max="24"
                  step="0.1"
                  value={form.hours}
                  onChange={(e) => setForm((prev) => ({ ...prev, hours: e.target.value }))}
                  className="input-field text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-white/50 text-xs">Category</span>
                <select
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                  className="input-field text-sm"
                >
                  {Object.keys(CATEGORY_COLORS).map((category) => (
                    <option key={category} value={category} className="bg-[#11111f]">
                      {category}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button type="submit" className="btn-primary w-full justify-center py-2.5">
              <Plus size={15} /> Add Usage
            </button>
          </form>

          <div className="space-y-4 border-t border-white/[0.06] pt-4">
            <label className="space-y-2 block">
              <div className="flex items-center justify-between">
                <span className="text-white/60 text-xs font-semibold">Daily screen goal</span>
                <span className="text-white text-xs">{dailyGoal}h</span>
              </div>
              <input
                type="range"
                min="2"
                max="14"
                step="0.5"
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Number(e.target.value))}
                className="w-full accent-[#6170f3]"
              />
            </label>
            <label className="space-y-2 block">
              <div className="flex items-center justify-between">
                <span className="text-white/60 text-xs font-semibold">Study focus target</span>
                <span className="text-white text-xs">{focusTarget}h</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={focusTarget}
                onChange={(e) => setFocusTarget(Number(e.target.value))}
                className="w-full accent-[#22d3ee]"
              />
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'balanced', label: 'Balanced' },
                { id: 'strict', label: 'Strict' },
                { id: 'exam', label: 'Exam' },
              ].map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setFocusMode(mode.id)}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
                    focusMode === mode.id
                      ? 'bg-primary-600 text-white border-primary-400'
                      : 'bg-white/[0.03] text-white/50 border-white/[0.08] hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="xl:col-span-2 grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-4">Category Split</h3>
            <div style={{ height: 250 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={summary.categoryRows} dataKey="hours" nameKey="name" innerRadius={55} outerRadius={92} paddingAngle={3}>
                    {summary.categoryRows.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(15,15,26,0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {summary.categoryRows.map((row) => (
                <div key={row.name} className="flex items-center gap-2 text-xs text-white/60">
                  <span className="w-2 h-2 rounded-full" style={{ background: row.color }} />
                  {row.name}: {row.hours}h
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-4">Projected Week</h3>
            <div style={{ height: 250 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.weeklyRows} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(15,15,26,0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 12,
                    }}
                  />
                  <Bar dataKey="productive" stackId="a" fill="#22d3ee" name="Productive" />
                  <Bar dataKey="distracting" stackId="a" fill="#ec4899" name="Distracting" />
                  <Bar dataKey="other" stackId="a" fill="#a855f7" name="Other" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 glass-card p-5">
          <h3 className="text-white font-display font-semibold mb-4">Apps Today</h3>
          <div className="space-y-3">
            {[...apps].sort((a, b) => b.hours - a.hours).map((app) => {
              const color = CATEGORY_COLORS[app.category] || CATEGORY_COLORS.Other
              const width = summary.total > 0 ? (app.hours / summary.total) * 100 : 0
              return (
                <div key={app.id} className="grid grid-cols-[auto_1fr_auto] gap-3 items-center">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
                    {app.category === 'Communication' ? <Smartphone size={14} style={{ color }} /> : <Globe size={14} style={{ color }} />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex justify-between gap-3 mb-1">
                      <span className="text-white/80 text-xs font-medium truncate">{app.name}</span>
                      <span className="text-white/40 text-xs flex-shrink-0">{app.hours}h</span>
                    </div>
                    <div className="progress-bar h-1.5">
                      <div className="progress-fill" style={{ width: `${width}%`, background: color }} />
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="8"
                      step="0.1"
                      value={app.hours}
                      onChange={(e) => updateAppHours(app.id, e.target.value)}
                      className="w-full accent-[#6170f3] mt-2"
                    />
                  </div>
                  <button onClick={() => removeApp(app.id)} className="btn-ghost px-2 py-2" aria-label={`Remove ${app.name}`}>
                    <Trash2 size={14} />
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-white font-display font-semibold mb-4">Live Guidance</h3>
          <div className="space-y-3">
            {recommendations.map((tip) => (
              <div key={tip} className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] flex items-start gap-2.5">
                <ShieldCheck size={14} className="text-green-300 mt-0.5 flex-shrink-0" />
                <p className="text-white/65 text-xs leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-white/[0.06]">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-white/50">Goal progress</span>
              <span className={summary.remaining >= 0 ? 'text-green-300' : 'text-red-300'}>
                {summary.remaining >= 0 ? `${summary.remaining}h left` : `${Math.abs(summary.remaining)}h over`}
              </span>
            </div>
            <div className="progress-bar h-2">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, (summary.total / dailyGoal) * 100)}%`,
                  background: summary.total <= dailyGoal ? '#22c55e' : '#ef4444',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
