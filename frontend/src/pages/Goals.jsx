// src/pages/Goals.jsx
import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Target, Check, Trash2, Flag, Clock, ChevronDown } from 'lucide-react'
import { GOAL_CATEGORIES, GOAL_PRIORITIES } from '@utils/constants'
import { formatDate } from '@utils/helpers'
import toast from 'react-hot-toast'
import { goalsService } from '@services/goalsService'


const POMODORO_WORK = 25 * 60
const POMODORO_BREAK = 5 * 60

function PomodoroTimer() {
  const [seconds, setSeconds] = useState(POMODORO_WORK)
  const [running, setRunning] = useState(false)
  const [isBreak, setIsBreak] = useState(false)
  const [sessions, setSessions] = useState(0)
  const timerRef = React.useRef(null)

  React.useEffect(() => {
    if (running) {
      timerRef.current = setInterval(() => {
        setSeconds(s => {
          if (s <= 1) {
            clearInterval(timerRef.current)
            setRunning(false)
            if (!isBreak) {
              setSessions(prev => prev + 1)
              setIsBreak(true)
              setSeconds(POMODORO_BREAK)
              toast.success('Work session done! Take a break 🎉')
            } else {
              setIsBreak(false)
              setSeconds(POMODORO_WORK)
              toast('Break over. Back to work! 💪')
            }
            return isBreak ? POMODORO_WORK : POMODORO_BREAK
          }
          return s - 1
        })
      }, 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [running, isBreak])

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  const progress = isBreak
    ? ((POMODORO_BREAK - seconds) / POMODORO_BREAK) * 100
    : ((POMODORO_WORK - seconds) / POMODORO_WORK) * 100

  const reset = () => { setRunning(false); setSeconds(POMODORO_WORK); setIsBreak(false) }

  return (
    <div className="glass-card p-6 text-center">
      <h3 className="text-white font-display font-semibold mb-1">Pomodoro Timer</h3>
      <p className="text-white/40 text-xs mb-5">{isBreak ? '☕ Break Time' : '💻 Focus Mode'} · {sessions} sessions</p>

      {/* Circular progress */}
      <div className="relative w-32 h-32 mx-auto mb-5">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
          <circle
            cx="60" cy="60" r="52" fill="none"
            stroke={isBreak ? '#22c55e' : '#6170f3'} strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 52}`}
            strokeDashoffset={`${2 * Math.PI * 52 * (1 - progress / 100)}`}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl font-mono font-bold text-white">{mm}:{ss}</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button onClick={reset} className="btn-ghost text-sm px-3 py-2">Reset</button>
        <button
          onClick={() => setRunning(!running)}
          className="btn-primary px-6 py-2.5 text-sm"
        >
          {running ? 'Pause' : 'Start'}
        </button>
      </div>
    </div>
  )
}

const GoalCard = React.forwardRef(({ goal, onDelete, onComplete }, ref) => {
  const priority = GOAL_PRIORITIES.find(p => p.value === goal.priority)
  const pct = Math.min(100, goal.progress)

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`glass-card p-5 ${goal.completed ? 'opacity-50' : ''}`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-2.5">
          <button
            onClick={() => onComplete(goal.id)}
            className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
              goal.completed
                ? 'bg-green-500 border-green-500'
                : 'border-white/20 hover:border-primary-400'
            }`}
          >
            {goal.completed && <Check size={10} className="text-white" />}
          </button>
          <div>
            <p className={`text-white text-sm font-medium ${goal.completed ? 'line-through text-white/40' : ''}`}>
              {goal.title}
            </p>
            <div className="flex items-center gap-2 mt-1">
              <span className="badge badge-primary text-[10px]">{goal.category}</span>
              <span className={`text-[10px] font-medium ${priority?.color}`}>
                <Flag size={8} className="inline mr-0.5" />{priority?.label}
              </span>
            </div>
          </div>
        </div>
        <button onClick={() => onDelete(goal.id)} className="text-white/20 hover:text-red-400 transition-colors p-1">
          <Trash2 size={14} />
        </button>
      </div>

      {/* Progress bar */}
      <div className="mb-2">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-white/40">Progress</span>
          <span className="text-white/60 font-medium">{pct}%</span>
        </div>
        <div className="progress-bar">
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8 }}
            style={{
              background: pct >= 100
                ? 'linear-gradient(90deg,#22c55e,#22d3ee)'
                : 'linear-gradient(90deg,#6170f3,#22d3ee)'
            }}
          />
        </div>
      </div>

      <div className="flex items-center gap-1 text-white/30 text-xs">
        <Clock size={10} />
        Due {formatDate(goal.target_date)}
      </div>
    </motion.div>
  )
})

GoalCard.displayName = 'GoalCard'

function AddGoalModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    title: '', category: 'Study', priority: 'medium', target_date: ''
  })

  const handleAdd = () => {
    if (!form.title.trim()) { toast.error('Goal title is required'); return }
    if (!form.target_date) { toast.error('Target date is required'); return }
    onAdd(form)
    onClose()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="glass-card w-full max-w-md p-6"
      >
        <h3 className="text-xl font-display font-semibold text-white mb-5">Create Goal</h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="goal-title" className="text-white/50 text-xs mb-1.5 block">Goal Title</label>
            <input
              id="goal-title"
              name="title"
              type="text" placeholder="e.g. Study 6 hours daily"
              value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="goal-category" className="text-white/50 text-xs mb-1.5 block">Category</label>
              <select id="goal-category" name="category" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="input-field">
                {GOAL_CATEGORIES.map(c => <option key={c} value={c} className="bg-dark-700">{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="goal-priority" className="text-white/50 text-xs mb-1.5 block">Priority</label>
              <select id="goal-priority" name="priority" value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))} className="input-field">
                {GOAL_PRIORITIES.map(p => <option key={p.value} value={p.value} className="bg-dark-700">{p.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="goal-target-date" className="text-white/50 text-xs mb-1.5 block">Target Date</label>
            <input id="goal-target-date" name="target_date" type="date" value={form.target_date} onChange={e => setForm(p => ({ ...p, target_date: e.target.value }))} className="input-field" />
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center py-2.5 text-sm">Cancel</button>
          <button onClick={handleAdd} className="btn-primary flex-1 justify-center py-2.5 text-sm">Create Goal</button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Goals() {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadGoals()
  }, [])

  const loadGoals = async () => {
    try {
      const data = await goalsService.get()
      setGoals(data || [])
    } catch (err) {
      toast.error('Failed to load goals')
    } finally {
      setLoading(false)
    }
  }

  const filtered = goals.filter(g => {
    const isCompleted = !!g.completed
    if (filter === 'active') return !isCompleted
    if (filter === 'completed') return isCompleted
    return true
  })

  const handleDelete = async (id) => {
    try {
      await goalsService.delete(id)
      setGoals(prev => prev.filter(g => g.id !== id))
      toast.success('Goal removed')
    } catch (err) {
      toast.error('Failed to remove goal')
    }
  }

  const handleComplete = async (id) => {
    try {
      const updated = await goalsService.complete(id)
      setGoals(prev => prev.map(g => g.id === id ? updated : g))
    } catch (err) {
      toast.error('Failed to update goal completion')
    }
  }

  const handleAdd = async (goalData) => {
    try {
      const newGoal = await goalsService.create(goalData)
      setGoals(prev => [newGoal, ...prev])
      toast.success('Goal created! 🎯')
    } catch (err) {
      toast.error('Failed to create goal')
    }
  }

  const stats = {
    total: goals.length,
    completed: goals.filter(g => !!g.completed).length,
    active: goals.filter(g => !g.completed).length,
    avgProgress: goals.length ? Math.round(goals.reduce((sum, g) => sum + (g.progress || 0), 0) / goals.length) : 0,
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="section-title">Goals & Productivity</h2>
          <p className="section-subtitle">Track, manage and achieve your targets</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary text-sm py-2.5">
          <Plus size={16} /> Add Goal
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Goals', value: stats.total, color: '#6170f3' },
          { label: 'Active', value: stats.active, color: '#f97316' },
          { label: 'Completed', value: stats.completed, color: '#22c55e' },
          { label: 'Avg Progress', value: `${stats.avgProgress}%`, color: '#22d3ee' },
        ].map(s => (
          <div key={s.label} className="glass-card p-4 text-center">
            <div className="text-2xl font-display font-bold mb-1" style={{ color: s.color }}>{s.value}</div>
            <div className="text-white/40 text-xs">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Goals list */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filter tabs */}
          <div className="flex gap-2">
            {['all', 'active', 'completed'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                  filter === f ? 'bg-primary-600 text-white' : 'text-white/40 hover:text-white bg-white/[0.04]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="w-8 h-8 rounded-full border-2 border-primary-500 border-t-transparent animate-spin" />
            </div>
          ) : (
            <>
              <AnimatePresence mode="popLayout">
                {filtered.map(goal => (
                  <GoalCard key={goal.id} goal={goal} onDelete={handleDelete} onComplete={handleComplete} />
                ))}
              </AnimatePresence>
              {filtered.length === 0 && (
                <div className="glass-card p-10 text-center">
                  <Target size={32} className="text-white/20 mx-auto mb-3" />
                  <p className="text-white/40">No goals found. Create one!</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Pomodoro Timer */}
        <div>
          <PomodoroTimer />
          <div className="glass-card p-5 mt-4">
            <h4 className="text-white font-semibold text-sm mb-3">📊 Habit Streaks</h4>
            <div className="space-y-3">
              {[
                { label: 'Study Streak', streak: 7, icon: '📚' },
                { label: 'Exercise Streak', streak: 4, icon: '💪' },
                { label: 'Sleep on Time', streak: 3, icon: '🌙' },
              ].map(h => (
                <div key={h.label} className="flex items-center justify-between">
                  <span className="text-white/60 text-sm">{h.icon} {h.label}</span>
                  <span className="text-orange-400 text-sm font-bold">🔥 {h.streak} days</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showModal && <AddGoalModal onClose={() => setShowModal(false)} onAdd={handleAdd} />}
      </AnimatePresence>
    </div>
  )
}
