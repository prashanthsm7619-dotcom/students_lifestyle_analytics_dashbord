// src/pages/Analytics.jsx
import React, { useState, useEffect } from 'react'
import {
  AreaChart, Area, BarChart, Bar, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import { Download, Calendar } from 'lucide-react'
import { analyticsService } from '@services/analyticsService'
import toast from 'react-hot-toast'
import LoadingSpinner from '@components/Common/LoadingSpinner'

const RANGES = ['week', 'month', 'quarter']

const toMinutes = (item, minutesKey, legacyMinutesKey, hoursKey) => {
  const rawMinutes = item[minutesKey] ?? item[legacyMinutesKey]
  if (rawMinutes !== undefined && rawMinutes !== null) return Math.round(Number(rawMinutes) || 0)
  return Math.round((Number(item[hoursKey]) || 0) * 60)
}

function ChartCard({ title, subtitle, children, className = '' }) {
  return (
    <div className={`glass-card p-5 ${className}`}>
      <div className="mb-4">
        <h3 className="text-white font-display font-semibold">{title}</h3>
        {subtitle && <p className="text-white/40 text-xs mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

function EmptyChart({ message = "No data logged yet" }) {
  return (
    <div className="flex h-full items-center justify-center border border-dashed border-white/10 rounded-xl">
      <p className="text-white/40 text-sm">{message}</p>
    </div>
  )
}

export default function Analytics() {
  const [range, setRange] = useState('week')
  const [exporting] = useState(false)
  const [loading, setLoading] = useState(true)
  
  const [productivityData, setProductivityData] = useState([])
  const [lifestyleRadar, setLifestyleRadar] = useState([])
  const [screenTimePie, setScreenTimePie] = useState([])
  const [calorieData, setCalorieData] = useState([])

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [studyRes, screenTimeRes, dietRes, moodRes, sleepRes] = await Promise.all([
        analyticsService.getStudy(range),
        analyticsService.getScreenTime(range),
        analyticsService.getDiet(range),
        analyticsService.getMood(range),
        analyticsService.getSleep(range)
      ])

      // Map Productivity Data (Focus vs Screen Time)
      const studyData = studyRes.data || []
      const stData = screenTimeRes.data || []
      const pDataMap = {}
      studyData.forEach(s => {
        pDataMap[s.date] = { day: s.day, focus: s.focus * 10, productive: s.hours * 10 } // scale focus to 100
      })
      stData.forEach(s => {
        if (!pDataMap[s.date]) pDataMap[s.date] = { day: s.day, focus: 0, productive: 0 }
        pDataMap[s.date].screen = s.screen_hours * 10 // scale to 100ish for area chart
      })
      setProductivityData(Object.values(pDataMap))

      // Map Radar Data
      const avgSleep = sleepRes.avg_hours ? Math.min(100, (sleepRes.avg_hours / 8) * 100) : 0
      const avgStudy = studyRes.avg_hours ? Math.min(100, (studyRes.avg_hours / 6) * 100) : 0
      const avgMood = moodRes.avg_mood ? (moodRes.avg_mood / 10) * 100 : 0
      setLifestyleRadar([
        { subject: 'Sleep', A: avgSleep, fullMark: 100 },
        { subject: 'Study', A: avgStudy, fullMark: 100 },
        { subject: 'Mental', A: avgMood, fullMark: 100 },
      ])

      // Map Screen Time Pie
      const screenMinutesFromRows = stData.reduce(
        (sum, item) => sum + toMinutes(item, 'screen_minutes', 'screen_time_minutes', 'screen_hours'),
        0
      )
      const socialMinutesFromRows = stData.reduce(
        (sum, item) => sum + toMinutes(item, 'social_minutes', 'social_media_minutes', 'social_hours'),
        0
      )
      const totalScreen = screenMinutesFromRows || Number(screenTimeRes.avg_screen || 0)
      const totalSocial = socialMinutesFromRows || Number(screenTimeRes.avg_social || 0)
      const screenBreakdown = [
        { name: 'Social Media', value: Math.min(totalSocial, totalScreen), color: '#ec4899' },
        { name: 'Other Screen', value: Math.max(0, totalScreen - totalSocial), color: '#6170f3' },
      ].filter(item => item.value > 0)

      if (screenBreakdown.length > 0) {
        setScreenTimePie(screenBreakdown)
      } else {
        setScreenTimePie([])
      }

      // Map Calories
      const dData = dietRes.data || []
      setCalorieData(dData.map(d => ({
        day: d.day,
        consumed: d.calories,
        burned: 2000 // Placeholder for burned as we don't have fitness joined yet
      })))

    } catch (err) {
      console.error("Failed to fetch analytics", err)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = () => {
    try {
      const token = localStorage.getItem('token')
      const url = `http://localhost:8000/api/analytics/export-pdf?range=${range}&token=${token}`
      window.open(url, '_blank')
      toast.success('Executive Report preview opened!')
    } catch {
      toast.error('Export failed. Please try again.')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="section-title">Analytics Overview</h2>
          <p className="section-subtitle">Deep dive into your lifestyle data</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Range selector */}
          <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            {RANGES.map(r => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                  range === r ? 'bg-primary-600 text-white' : 'text-white/40 hover:text-white'
                }`}
              >
                {r === 'week' ? '7 Days' : r === 'month' ? '30 Days' : '3 Months'}
              </button>
            ))}
          </div>
          <button onClick={handleExport} disabled={exporting} className="btn-secondary text-sm py-2 px-3 gap-2">
            <Download size={14} />
            {exporting ? 'Exporting…' : 'Export PDF'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>
      ) : (
        <>
          {/* Productivity Trends */}
          <ChartCard title="Productivity & Focus Trends" subtitle="Focus, productive time vs screen time (%)">
            <div style={{ height: 220 }}>
              {productivityData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={productivityData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="focusGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6170f3" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6170f3" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="productiveGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{ background: 'rgba(15,15,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                      labelStyle={{ color: 'rgba(255,255,255,0.6)' }}
                    />
                    <Area type="monotone" dataKey="focus" name="Focus" stroke="#6170f3" fill="url(#focusGrad)" strokeWidth={2} />
                    <Area type="monotone" dataKey="productive" name="Productive" stroke="#22c55e" fill="url(#productiveGrad)" strokeWidth={2} />
                    <Area type="monotone" dataKey="screen" name="Screen Time" stroke="#ec4899" fill="none" strokeWidth={2} strokeDasharray="4 4" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : <EmptyChart message="Log study and screen time to see trends" />}
            </div>
            <div className="flex gap-4 mt-3">
              {[{ color: '#6170f3', label: 'Focus' }, { color: '#22c55e', label: 'Productive' }, { color: '#ec4899', label: 'Screen Time' }].map(l => (
                <div key={l.label} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: l.color }} />
                  <span className="text-white/40 text-xs">{l.label}</span>
                </div>
              ))}
            </div>
          </ChartCard>

          {/* Radar + Screen Time Pie */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard title="Lifestyle Balance" subtitle="Holistic wellness radar">
              <div style={{ height: 240 }}>
                {lifestyleRadar.some(r => r.A > 0) ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={lifestyleRadar}>
                      <PolarGrid stroke="rgba(255,255,255,0.06)" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar name="Score" dataKey="A" stroke="#6170f3" fill="#6170f3" fillOpacity={0.2} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : <EmptyChart message="Insufficient data for lifestyle balance" />}
              </div>
            </ChartCard>

            <ChartCard title="Screen Time Breakdown" subtitle="How you spend your digital time">
              <div style={{ height: 240 }}>
                {screenTimePie.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={screenTimePie} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                        {screenTimePie.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: 'rgba(15,15,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                        formatter={(val) => [`${val} mins`, '']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <EmptyChart message="Log screen time to see breakdown" />}
              </div>
              <div className="grid grid-cols-2 gap-1.5 mt-1">
                {screenTimePie.map(item => (
                  <div key={item.name} className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
                    <span className="text-white/50 text-xs">{item.name} — {item.value} mins</span>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>

          {/* Calorie Balance */}
          <ChartCard title="Calorie Balance" subtitle="Consumed vs Burned">
            <div style={{ height: 220 }}>
              {calorieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={calorieData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip
                      contentStyle={{ background: 'rgba(15,15,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                      labelStyle={{ color: 'rgba(255,255,255,0.6)' }}
                    />
                    <Bar dataKey="consumed" name="Consumed (kcal)" fill="#f97316" radius={[6,6,0,0]} maxBarSize={30} />
                    <Bar dataKey="burned" name="Burned (kcal)" fill="#22c55e" radius={[6,6,0,0]} maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <EmptyChart message="Log diet and fitness to see calories" />}
            </div>
          </ChartCard>
        </>
      )}
    </div>
  )
}
