// src/pages/DietTracker.jsx
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Apple, Droplets, Plus, Flame, Leaf } from 'lucide-react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import toast from 'react-hot-toast'

const MACROS = [
  { name: 'Carbs', value: 55, color: '#f97316', grams: 275 },
  { name: 'Protein', value: 25, color: '#6170f3', grams: 125 },
  { name: 'Fats', value: 20, color: '#22d3ee', grams: 55 },
]

const WATER_LOGS = [8, 6, 10, 7, 8, 9, 8]
const CALORIE_WEEK = [
  { day: 'Mon', cal: 2100 }, { day: 'Tue', cal: 1850 }, { day: 'Wed', cal: 2300 },
  { day: 'Thu', cal: 1950 }, { day: 'Fri', cal: 2150 }, { day: 'Sat', cal: 2400 }, { day: 'Sun', cal: 2050 },
]

const MEAL_LOGS = [
  { id: 1, meal: 'Breakfast', food: 'Oats, banana, milk', calories: 380, time: '08:00' },
  { id: 2, meal: 'Lunch', food: 'Rice, dal, sabzi, curd', calories: 650, time: '13:00' },
  { id: 3, meal: 'Snack', food: 'Peanut butter toast', calories: 220, time: '17:00' },
  { id: 4, meal: 'Dinner', food: 'Roti, paneer curry, salad', calories: 580, time: '20:00' },
]

export default function DietTracker() {
  const [water, setWater] = useState(7)
  const [mealForm, setMealForm] = useState({ meal: 'Breakfast', food: '', calories: '' })
  const [meals, setMeals] = useState(MEAL_LOGS)
  const totalCal = meals.reduce((s, m) => s + m.calories, 0)
  const waterPct = Math.min(100, (water / 10) * 100)

  const addMeal = () => {
    if (!mealForm.food || !mealForm.calories) { toast.error('Fill all fields'); return }
    setMeals(prev => [...prev, { id: Date.now(), ...mealForm, calories: +mealForm.calories, time: new Date().toTimeString().slice(0,5) }])
    toast.success('Meal logged! 🍽️')
    setMealForm(p => ({ ...p, food: '', calories: '' }))
  }

  return (
    <div className="space-y-6">
      <div><h2 className="section-title">Diet & Nutrition</h2><p className="section-subtitle">Track meals, macros, calories and hydration</p></div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Calories Today', value: `${totalCal} kcal`, color: '#f97316', icon: Flame },
          { label: 'Calories Goal', value: '2200 kcal', color: '#22c55e', icon: Apple },
          { label: 'Water Intake', value: `${water * 250} ml`, color: '#22d3ee', icon: Droplets },
          { label: 'Meals Logged', value: meals.length, color: '#a855f7', icon: Leaf },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card p-4">
            <s.icon size={18} style={{ color: s.color }} className="mb-2" />
            <div className="text-2xl font-display font-bold text-white mb-0.5">{s.value}</div>
            <div className="text-white/40 text-xs">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Calorie Chart */}
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-4">Weekly Calorie Intake</h3>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={CALORIE_WEEK} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" /><YAxis domain={[1500, 2500]} />
                  <Tooltip contentStyle={{ background: 'rgba(15,15,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                  <Bar dataKey="cal" fill="#f97316" radius={[6,6,0,0]} maxBarSize={36} name="Calories" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Meal Logs */}
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-4">Today&apos;s Meals</h3>
            <div className="space-y-3">
              {meals.map(m => (
                <div key={m.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-orange-500/10 flex items-center justify-center">
                      <Apple size={16} className="text-orange-400" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{m.meal}</p>
                      <p className="text-white/40 text-xs">{m.food} · {m.time}</p>
                    </div>
                  </div>
                  <span className="text-orange-400 text-sm font-semibold">{m.calories} kcal</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          {/* Macros */}
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-3">Macronutrients</h3>
            <div style={{ height: 160 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={MACROS} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={4} dataKey="value">
                    {MACROS.map((m, i) => <Cell key={i} fill={m.color} />)}
                  </Pie>
                  <Tooltip formatter={(v, name) => [`${v}%`, name]} contentStyle={{ background: 'rgba(15,15,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {MACROS.map(m => (
                <div key={m.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: m.color }} />
                    <span className="text-white/60 text-xs">{m.name}</span>
                  </div>
                  <span className="text-white/60 text-xs font-mono">{m.grams}g · {m.value}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Water tracker */}
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-3 flex items-center gap-2"><Droplets size={16} className="text-cyan-400" /> Water Tracker</h3>
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/40 text-xs">Today: {water * 250}ml / 2500ml</span>
              <span className="text-cyan-400 text-xs font-semibold">{waterPct.toFixed(0)}%</span>
            </div>
            <div className="flex gap-1.5 flex-wrap mb-3">
              {Array.from({ length: 10 }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setWater(i + 1)}
                  className={`w-8 h-8 rounded-lg text-sm transition-all ${i < water ? 'bg-cyan-500 text-white' : 'bg-white/[0.06] text-white/30'}`}
                  title={`${(i+1)*250}ml`}
                >
                  💧
                </button>
              ))}
            </div>
            <p className="text-white/40 text-xs">Each 💧 = 250ml glass</p>
          </div>

          {/* Add Meal */}
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-3">Add Meal</h3>
            <div className="space-y-3">
              <select value={mealForm.meal} onChange={e => setMealForm(p => ({ ...p, meal: e.target.value }))} className="input-field text-sm">
                {['Breakfast','Lunch','Dinner','Snack'].map(m => <option key={m} value={m} className="bg-dark-700">{m}</option>)}
              </select>
              <input type="text" placeholder="Food description" value={mealForm.food} onChange={e => setMealForm(p => ({ ...p, food: e.target.value }))} className="input-field text-sm" />
              <input type="number" placeholder="Calories" value={mealForm.calories} onChange={e => setMealForm(p => ({ ...p, calories: e.target.value }))} className="input-field text-sm" />
              <button onClick={addMeal} className="btn-primary w-full justify-center py-2.5 text-sm"><Plus size={14} /> Add Meal</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
