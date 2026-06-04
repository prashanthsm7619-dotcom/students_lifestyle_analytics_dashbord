// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Moon, Dumbbell, Apple, Monitor, BookOpen, Smile,
  Zap, Target, TrendingUp, AlertTriangle, Plus, Brain
} from 'lucide-react'
import { Link } from 'react-router-dom'
import StatCard from '@components/Cards/StatCard'
import SleepChart from '@components/Charts/SleepChart'
import StudyChart from '@components/Charts/StudyChart'
import MoodChart from '@components/Charts/MoodChart'
import { analyticsService } from '@services/analyticsService'
import { useAuth } from '@hooks/useAuth'
import { getMoodEmoji } from '@utils/helpers'
import LoadingSpinner from '@components/Common/LoadingSpinner'
import { goalsService } from '@services/goalsService'
import { aiService } from '@services/aiService'



// ─── No mock data for new users ────────────────────────────────────────────────

// ─── Quick Log Modal ─────────────────────────────────────────────────────────
function QuickLogModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    sleep_hours: '', water_ml: '', study_hours: '',
    mood: 7, steps: '', calories: '',
  })
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    await analyticsService.logLifestyle(form)
    setSaving(false)
    onSave()
    onClose()
  }

  const fields = [
    { key: 'sleep_hours', label: 'Sleep (hours)', placeholder: '7.5', type: 'number' },
    { key: 'water_ml', label: 'Water (ml)', placeholder: '2500', type: 'number' },
    { key: 'study_hours', label: 'Study (hours)', placeholder: '5', type: 'number' },
    { key: 'steps', label: 'Steps', placeholder: '8000', type: 'number' },
    { key: 'calories', label: 'Calories', placeholder: '2200', type: 'number' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="glass-card w-full max-w-md p-6"
      >
        <h3 className="text-xl font-display font-semibold text-white mb-5">📝 Log Today</h3>
        <div className="grid grid-cols-2 gap-3 mb-4">
          {fields.map(f => (
            <div key={f.key}>
              <label htmlFor={`log-${f.key}`} className="text-white/50 text-xs mb-1 block">{f.label}</label>
              <input
                id={`log-${f.key}`}
                name={f.key}
                type={f.type}
                placeholder={f.placeholder}
                value={form[f.key]}
                onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                className="input-field text-sm py-2"
              />
            </div>
          ))}
          <div className="col-span-2">
            <label htmlFor="log-mood" className="text-white/50 text-xs mb-1 block">Mood (1-10) — {getMoodEmoji(form.mood)}</label>
            <input
              id="log-mood"
              name="mood"
              type="range" min="1" max="10" value={form.mood}
              onChange={e => setForm(p => ({ ...p, mood: +e.target.value }))}
              className="w-full accent-primary-500"
            />
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center py-2.5 text-sm">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center py-2.5 text-sm">
            {saving ? 'Saving…' : 'Save Log'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── AI Insight Card ─────────────────────────────────────────────────────────
function AIInsightCard({ insight }) {
  const typeConfig = {
    warning: { color: 'text-orange-400', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.2)', icon: AlertTriangle },
    success: { color: 'text-green-400', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)', icon: TrendingUp },
    info: { color: 'text-cyan-400', bg: 'rgba(34,211,238,0.1)', border: 'rgba(34,211,238,0.2)', icon: Brain },
  }
  const cfg = typeConfig[insight.type] || typeConfig.info
  const Icon = cfg.icon

  return (
    <div className="flex items-start gap-3 p-3 rounded-xl" style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}>
      <Icon size={16} className={`${cfg.color} flex-shrink-0 mt-0.5`} />
      <div>
        <p className={`text-xs font-semibold ${cfg.color} mb-0.5`}>{insight.title}</p>
        <p className="text-white/60 text-xs leading-relaxed">{insight.message}</p>
      </div>
    </div>
  )
}

// ─── Goal Progress Card ──────────────────────────────────────────────────────
function GoalCard({ goal, color }) {
  const pct = Math.min(100, Math.round(goal.progress || 0))
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 min-w-0">
        <div className="flex justify-between mb-1">
          <span className="text-white/80 text-xs font-medium truncate">{goal.title}</span>
          <span className="text-white/40 text-xs flex-shrink-0 ml-2">{pct}%</span>
        </div>
        <div className="progress-bar">
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1, delay: 0.5 }}
            style={{ background: color || 'linear-gradient(90deg, #6170f3, #22d3ee)' }}
          />
        </div>
      </div>
    </div>
  )
}

// ─── Main Dashboard ──────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [goals, setGoals] = useState([])
  const [aiInsights, setAiInsights] = useState([])
  const [loading, setLoading] = useState(true)
  const [showLogModal, setShowLogModal] = useState(false)

  useEffect(() => {
    loadSummary()
  }, [])

  const loadSummary = async () => {
    try {
      const data = await analyticsService.getDashboardSummary()
      setSummary(data)

      const goalsData = await goalsService.get()
      setGoals(goalsData ? goalsData.filter(g => !g.completed).slice(0, 4) : [])

      try {
        const insightsData = await aiService.getInsights()
        const dynamicInsights = []
        
        if (insightsData.burnout && insightsData.burnout.risk !== 'low') {
          dynamicInsights.push({
            type: 'warning',
            title: `Burnout Risk: ${insightsData.burnout.risk.toUpperCase()}`,
            message: insightsData.burnout.advice?.[0] || 'Take a short break to recharge.'
          })
        }
        if (insightsData.sleep && insightsData.sleep.sleep_debt > 2) {
          dynamicInsights.push({
            type: 'warning',
            title: 'Sleep Debt Detected',
            message: `Sleep debt is ${insightsData.sleep.sleep_debt}h. Prioritise consistent sleep.`
          })
        } else if (insightsData.sleep?.recommendations?.[0]) {
          dynamicInsights.push({
            type: 'info',
            title: 'Sleep Improvement Tip',
            message: insightsData.sleep.recommendations[0]
          })
        }
        if (insightsData.productivity?.improvement_potential > 10) {
          dynamicInsights.push({
            type: 'info',
            title: 'Focus Strategy',
            message: 'Use Pomodoro (25m study/5m break) to boost your focus levels.'
          })
        } else {
          dynamicInsights.push({
            type: 'success',
            title: 'Productivity Level Great!',
            message: 'You are maintaining a strong and consistent daily study pattern.'
          })
        }
        
        setAiInsights(dynamicInsights.slice(0, 3))
      } catch (err) {
        setAiInsights([
          { type: 'warning', title: 'Sleep Debt Detected', message: 'You slept less than usual recently. Consider a recovery nap today.' },
          { type: 'success', title: 'Productivity Streak!', message: 'Keep up the consistent sleep and study hours.' },
          { type: 'info', title: 'Hydration Tip', message: 'Ensure you drink at least 2500ml water to stay fully focused.' },
        ])
      }
    } catch {
      setSummary(null)
      setGoals([])
    } finally {
      setLoading(false)
    }
  }

  const stats = [
    {
      title: 'Avg Sleep',
      value: summary?.avg_sleep ?? 0,
      unit: 'hrs',
      icon: Moon,
      iconColor: '#22d3ee',
      iconBg: 'rgba(34,211,238,0.1)',
      change: 5,
      changeLabel: 'vs last week',
      decimals: 1,
    },
    {
      title: 'Study Today',
      value: summary?.study_today ?? 0,
      unit: 'hrs',
      icon: BookOpen,
      iconColor: '#6170f3',
      iconBg: 'rgba(97,112,243,0.1)',
      change: -8,
      changeLabel: 'vs yesterday',
      decimals: 1,
    },
    {
      title: 'Steps Today',
      value: summary?.steps_today ?? 0,
      icon: Dumbbell,
      iconColor: '#22c55e',
      iconBg: 'rgba(34,197,94,0.1)',
      change: 12,
      changeLabel: 'vs goal of 10K',
    },
    {
      title: 'Calories',
      value: summary?.calories_today ?? 0,
      icon: Apple,
      iconColor: '#f97316',
      iconBg: 'rgba(249,115,22,0.1)',
      change: 2,
      changeLabel: 'goal: 2200 kcal',
    },
    {
      title: 'Mood Score',
      value: summary?.mood_today ?? 0,
      unit: '/10',
      icon: Smile,
      iconColor: '#ec4899',
      iconBg: 'rgba(236,72,153,0.1)',
      decimals: 1,
    },
    {
      title: 'Productivity',
      value: summary?.productivity ?? 0,
      unit: '%',
      icon: Zap,
      iconColor: '#eab308',
      iconBg: 'rgba(234,179,8,0.1)',
      change: 6,
      changeLabel: 'this week',
    },
  ]

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  if (loading) return <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">
            {greeting}, {user?.name?.split(' ')[0] || 'Student'} 👋
          </h2>
          <p className="text-white/40 text-sm mt-1">Here&apos;s your lifestyle overview for today</p>
        </div>
        <button
          onClick={() => setShowLogModal(true)}
          className="btn-primary text-sm py-2.5"
        >
          <Plus size={16} />
          Log Today
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((s, i) => (
          <StatCard key={s.title} {...s} delay={i * 0.06} />
        ))}
      </div>

      {/* Charts + AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Sleep Chart */}
        <div className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-white font-display font-semibold">Sleep Pattern</h3>
              <p className="text-white/40 text-xs mt-0.5">Last 7 days — hours & quality</p>
            </div>
            <Link to="/sleep" className="text-primary-400 text-xs hover:text-primary-300 transition-colors">
              View details →
            </Link>
          </div>
          <div style={{ height: 200 }}>
            <SleepChart data={summary?.sleep_data || []} />
          </div>
        </div>

        {/* AI Insights */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Brain size={16} className="text-purple-400" />
            <h3 className="text-white font-display font-semibold">AI Insights</h3>
          </div>
          <div className="space-y-2.5">
            {aiInsights.map((insight, i) => (
              <AIInsightCard key={i} insight={insight} />
            ))}
          </div>
          <Link to="/ai-insights" className="mt-4 flex items-center justify-center gap-1 text-primary-400 text-xs hover:text-primary-300 transition-colors">
            View all insights →
          </Link>
        </div>
      </div>

      {/* Study Chart + Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Study Chart */}
        <div className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-white font-display font-semibold">Study Hours</h3>
              <p className="text-white/40 text-xs mt-0.5">Daily breakdown this week</p>
            </div>
            <Link to="/analytics" className="text-primary-400 text-xs hover:text-primary-300">View details →</Link>
          </div>
          <div style={{ height: 200 }}>
            <StudyChart data={summary?.study_data || []} />
          </div>
        </div>

        {/* Goals */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target size={16} className="text-orange-400" />
              <h3 className="text-white font-display font-semibold">Goals</h3>
            </div>
            <Link to="/goals" className="text-primary-400 text-xs hover:text-primary-300">Manage →</Link>
          </div>
          <div className="space-y-4">
            {goals.map((g, i) => (
              <GoalCard
                key={g.id || i}
                goal={g}
                color={[
                  'linear-gradient(90deg, #22c55e, #22d3ee)',
                  'linear-gradient(90deg, #6170f3, #22d3ee)',
                  'linear-gradient(90deg, #22d3ee, #a855f7)',
                  'linear-gradient(90deg, #f97316, #ec4899)',
                ][i % 4]}
              />
            ))}
            {goals.length === 0 && (
              <p className="text-white/40 text-xs text-center py-5">No active goals. Set one in the Goals tab!</p>
            )}
          </div>
        </div>
      </div>

      {/* Mood Chart */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-white font-display font-semibold">Mood Tracker</h3>
            <p className="text-white/40 text-xs mt-0.5">Emotional wellbeing this week</p>
          </div>
        </div>
        <div style={{ height: 180 }}>
          <MoodChart data={summary?.mood_data || []} />
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/sleep', label: 'Sleep Log', icon: Moon, color: '#22d3ee' },
          { to: '/fitness', label: 'Fitness', icon: Dumbbell, color: '#22c55e' },
          { to: '/diet', label: 'Diet', icon: Apple, color: '#f97316' },
          { to: '/screen-time', label: 'Screen Time', icon: Monitor, color: '#a855f7' },
        ].map(({ to, label, icon: Icon, color }) => (
          <Link key={to} to={to}>
            <motion.div
              whileHover={{ y: -2 }}
              className="glass-card-hover p-4 flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
                <Icon size={16} style={{ color }} />
              </div>
              <span className="text-white/70 text-sm font-medium">{label}</span>
            </motion.div>
          </Link>
        ))}
      </div>

      {/* Quick Log Modal */}
      {showLogModal && (
        <QuickLogModal
          onClose={() => setShowLogModal(false)}
          onSave={loadSummary}
        />
      )}
    </div>
  )
}
