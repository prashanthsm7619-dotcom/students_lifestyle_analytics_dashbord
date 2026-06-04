// src/pages/Attendance.jsx
import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  CalendarCheck, AlertTriangle, CheckCircle, XCircle, Plus, 
  Trash2, Search, Calendar, UserCheck, TrendingUp, History, Info
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { attendanceService } from '@services/attendanceService'
import { timetableService } from '@services/timetableService'
import LoadingSpinner from '@components/Common/LoadingSpinner'
import toast from 'react-hot-toast'

export default function Attendance() {
  const [subjects, setSubjects] = useState([]) // From Timetable subjects
  const [attendanceSummary, setAttendanceSummary] = useState({})
  const [attendanceHistory, setAttendanceHistory] = useState({})
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('monitor') // 'monitor' or 'history'
  
  // Search & Filter for History
  const [searchQuery, setSearchQuery] = useState('')
  
  // Forms state
  const [newLog, setNewLog] = useState({
    subject: '',
    date: new Date().toISOString().split('T')[0],
    status: 'present',
    notes: ''
  })
  const [customSubject, setCustomSubject] = useState('')
  const [isAddingCustom, setIsAddingCustom] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [subRes, summaryRes, historyRes] = await Promise.all([
        timetableService.getSubjects(),
        attendanceService.getAttendanceSummary(),
        attendanceService.getAttendanceHistory()
      ])
      
      setSubjects(subRes || [])
      setAttendanceSummary(summaryRes?.by_subject || {})
      setAttendanceHistory(historyRes || {})
      
      // Auto-set the first subject in form if available
      if (subRes && subRes.length > 0) {
        setNewLog(prev => ({ ...prev, subject: subRes[0].name }))
      }
    } catch (error) {
      console.error(error)
      toast.error('Failed to load attendance details')
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAttendance = async (e) => {
    if (e) e.preventDefault()
    
    const subjectName = isAddingCustom ? customSubject.trim() : newLog.subject
    if (!subjectName) {
      return toast.error('Please enter or select a subject name')
    }

    try {
      setSubmitting(true)
      await attendanceService.markAttendance({
        subject: subjectName,
        date: newLog.date,
        status: newLog.status,
        notes: newLog.notes
      })

      toast.success(`Attendance marked: ${newLog.status.toUpperCase()}`)
      
      // Reset forms
      setNewLog(prev => ({
        ...prev,
        notes: '',
        status: 'present'
      }))
      setCustomSubject('')
      setIsAddingCustom(false)
      
      // Refresh
      await fetchData()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to mark attendance')
    } finally {
      setSubmitting(false)
    }
  }

  const handleQuickMark = async (subjectName, status) => {
    try {
      await attendanceService.markAttendance({
        subject: subjectName,
        date: new Date().toISOString().split('T')[0],
        status: status,
        notes: 'Quick marked from dashboard'
      })
      toast.success(`${subjectName} marked ${status}`)
      await fetchData()
    } catch {
      toast.error('Failed to quick mark attendance')
    }
  }

  const handleDeleteLog = async (id) => {
    if (!confirm('Are you sure you want to delete this entry?')) return
    try {
      await attendanceService.deleteAttendanceEntry(id)
      toast.success('Attendance entry deleted')
      await fetchData()
    } catch {
      toast.error('Failed to delete attendance entry')
    }
  }

  // Compile subjects to display (merging Timetable subjects and subjects with attendance history)
  const displaySubjects = React.useMemo(() => {
    const map = new Map()
    
    // Add timetable subjects first
    subjects.forEach(s => {
      map.set(s.name, {
        name: s.name,
        color: s.color || '#6170f3',
        total: 0,
        attended: 0,
        percentage: 0,
        required: 75,
        safe: true
      })
    })

    // Overlay summary stats
    Object.entries(attendanceSummary).forEach(([name, stats]) => {
      const existing = map.get(name) || { name, color: '#ec4899', required: 75 }
      map.set(name, {
        ...existing,
        total: stats.total,
        attended: stats.attended,
        percentage: stats.percentage,
        safe: stats.safe
      })
    })

    return Array.from(map.values())
  }, [subjects, attendanceSummary])

  // Overall attendance stats
  const overallStats = React.useMemo(() => {
    let total = 0
    let attended = 0
    displaySubjects.forEach(s => {
      total += s.total
      attended += s.attended
    })
    const percentage = total > 0 ? ((attended / total) * 100).toFixed(1) : '0.0'
    const unsafeCount = displaySubjects.filter(s => s.total > 0 && s.percentage < 75).length
    return {
      total,
      attended,
      percentage,
      unsafeCount
    }
  }, [displaySubjects])

  // Prepare chart data
  const chartData = React.useMemo(() => {
    return displaySubjects.map(s => ({
      name: s.name.length > 10 ? s.name.substring(0, 10) + '..' : s.name,
      attendance: s.total > 0 ? parseFloat(s.percentage) : 0,
    }))
  }, [displaySubjects])

  // Flat history array for filtering
  const flatHistory = React.useMemo(() => {
    const list = []
    Object.entries(attendanceHistory).forEach(([subject, logs]) => {
      logs.forEach(log => {
        list.push({
          ...log,
          subject
        })
      })
    })
    // Sort by date desc, then by id desc
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || b.id - a.id)
  }, [attendanceHistory])

  // Filtered history
  const filteredHistory = React.useMemo(() => {
    return flatHistory.filter(log => {
      const matchesSearch = log.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (log.notes && log.notes.toLowerCase().includes(searchQuery.toLowerCase()))
      return matchesSearch
    })
  }, [flatHistory, searchQuery])

  if (loading) return <div className="flex justify-center h-64 items-center"><LoadingSpinner size="lg" /></div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="section-title flex items-center gap-2">
            <CalendarCheck size={22} className="text-primary-400" /> Attendance Monitor
          </h2>
          <p className="section-subtitle">Track subject-wise attendance, analyze bunking limits, and log history.</p>
        </div>
        
        {/* Navigation tabs */}
        <div className="flex bg-white/[0.04] p-1 rounded-xl border border-white/[0.06] self-start sm:self-auto">
          <button 
            onClick={() => setActiveTab('monitor')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${activeTab === 'monitor' ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/10' : 'text-white/40 hover:text-white'}`}
          >
            <TrendingUp size={14} /> Analytics & Marking
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${activeTab === 'history' ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/10' : 'text-white/40 hover:text-white'}`}
          >
            <History size={14} /> Log History ({flatHistory.length})
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Overall Attendance', value: `${overallStats.percentage}%`, color: parseFloat(overallStats.percentage) >= 75 ? '#22c55e' : '#f97316' },
          { label: 'Classes Attended', value: overallStats.attended, color: '#6170f3' },
          { label: 'Total Classes Logged', value: overallStats.total, color: '#22d3ee' },
          { label: 'Subjects below 75%', value: overallStats.unsafeCount, color: '#ec4899' },
        ].map((s, i) => (
          <motion.div 
            key={s.label} 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: i * 0.05 }} 
            className="glass-card p-4 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-1.5 h-full" style={{ background: s.color }} />
            <div className="text-2xl font-display font-bold mb-0.5" style={{ color: s.color }}>{s.value}</div>
            <div className="text-white/40 text-xs">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'monitor' ? (
          <motion.div 
            key="monitor"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Left/Middle cols: Chart & Subject lists */}
            <div className="lg:col-span-2 space-y-6">
              {/* Recharts graph */}
              {overallStats.total > 0 && (
                <div className="glass-card p-5">
                  <h3 className="text-white font-display font-semibold mb-4">Subject Attendance Percentage (%)</h3>
                  <div style={{ height: 230 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                        <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 100]} stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 11 }} />
                        <Tooltip 
                          contentStyle={{ background: 'rgba(15,15,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} 
                          labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                          formatter={(v) => [`${v}%`, 'Attendance']} 
                        />
                        <Bar dataKey="attendance" radius={[6,6,0,0]} maxBarSize={35} fill="#6170f3" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Subject details & Bunk analysis */}
              <div className="glass-card p-5">
                <h3 className="text-white font-display font-semibold mb-4">Subject Tracking Analysis</h3>
                {displaySubjects.length === 0 ? (
                  <div className="py-12 text-center text-white/40 text-sm">
                    No subjects tracking yet. Mark attendance or add subjects in Timetable to get started!
                  </div>
                ) : (
                  <div className="space-y-4">
                    {displaySubjects.map(s => {
                      const pct = s.total > 0 ? parseFloat(s.percentage) : 0
                      const safe = s.total === 0 || pct >= s.required
                      
                      // Calculate bunk limits mathematically
                      // Bunkable = floor(Attended / 0.75 - Total)
                      const bunkable = s.total > 0 ? Math.max(0, Math.floor(s.attended / 0.75 - s.total)) : 0
                      
                      // Required consecutive attendance = ceil(3 * Total - 4 * Attended)
                      const needAttend = s.total > 0 && !safe ? Math.max(0, Math.ceil(3 * s.total - 4 * s.attended)) : 0

                      return (
                        <div key={s.name} className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                                <span className="text-white font-medium text-sm">{s.name}</span>
                              </div>
                              <span className={`font-bold text-sm ${safe ? 'text-green-400' : 'text-orange-400'}`}>
                                {s.total > 0 ? `${pct.toFixed(1)}%` : 'No logs yet'}
                              </span>
                            </div>
                            
                            {s.total > 0 && (
                              <div className="progress-bar h-2">
                                <div className="progress-fill" style={{ width: `${pct}%`, background: safe ? '#22c55e' : '#f97316' }} />
                              </div>
                            )}

                            <div className="flex justify-between text-xs text-white/40">
                              <span>{s.attended} attended / {s.total} total</span>
                              {s.total > 0 && (
                                safe ? (
                                  <span className="text-green-400 font-medium">✨ You can bunk <b>{bunkable}</b> more class(es)</span>
                                ) : (
                                  <span className="text-orange-400 font-medium">⚠️ Need <b>{needAttend}</b> consecutive class(es)</span>
                                )
                              )}
                            </div>
                          </div>

                          {/* Quick Actions inside list */}
                          <div className="flex gap-2 flex-shrink-0 md:pl-4 md:border-l md:border-white/5">
                            <button
                              onClick={() => handleQuickMark(s.name, 'present')}
                              className="px-3 py-1.5 rounded-lg bg-green-500/10 hover:bg-green-500/25 text-green-400 flex items-center gap-1 text-xs transition-all font-semibold"
                            >
                              <CheckCircle size={12} /> Present
                            </button>
                            <button
                              onClick={() => handleQuickMark(s.name, 'absent')}
                              className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/25 text-red-400 flex items-center gap-1 text-xs transition-all font-semibold"
                            >
                              <XCircle size={12} /> Absent
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right col: Mark Attendance Form */}
            <div className="space-y-6">
              {/* Form */}
              <div className="glass-card p-5">
                <h3 className="text-white font-display font-semibold mb-4 flex items-center gap-2">
                  <UserCheck size={16} className="text-primary-400" /> Log Attendance
                </h3>

                <form onSubmit={handleMarkAttendance} className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-white/50 text-xs">Subject</label>
                      <button 
                        type="button" 
                        onClick={() => setIsAddingCustom(!isAddingCustom)}
                        className="text-[10px] text-primary-400 hover:underline"
                      >
                        {isAddingCustom ? 'Select from list' : 'Add custom name'}
                      </button>
                    </div>
                    {isAddingCustom ? (
                      <input 
                        type="text" 
                        placeholder="Subject Name" 
                        value={customSubject} 
                        onChange={e => setCustomSubject(e.target.value)} 
                        className="input-field w-full text-sm"
                        required 
                      />
                    ) : (
                      <select 
                        value={newLog.subject} 
                        onChange={e => setNewLog({...newLog, subject: e.target.value})} 
                        className="input-field w-full text-sm"
                        required
                      >
                        <option value="">Select Subject</option>
                        {displaySubjects.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                      </select>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-white/50 text-xs mb-1 block">Date</label>
                      <input 
                        type="date" 
                        value={newLog.date} 
                        onChange={e => setNewLog({...newLog, date: e.target.value})} 
                        className="input-field w-full py-2 text-sm" 
                        required 
                      />
                    </div>
                    <div>
                      <label className="text-white/50 text-xs mb-1 block">Status</label>
                      <select 
                        value={newLog.status} 
                        onChange={e => setNewLog({...newLog, status: e.target.value})} 
                        className="input-field w-full py-2 text-sm"
                      >
                        <option value="present">Present ✓</option>
                        <option value="absent">Absent ✗</option>
                        <option value="late">Late ⏰</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-white/50 text-xs mb-1 block">Notes (Optional)</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Midterm exam day, lab class" 
                      value={newLog.notes} 
                      onChange={e => setNewLog({...newLog, notes: e.target.value})} 
                      className="input-field w-full text-sm" 
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={submitting || (!isAddingCustom && !newLog.subject)} 
                    className="btn-primary w-full justify-center py-2.5"
                  >
                    {submitting ? 'Submitting...' : 'Log Attendance'}
                  </button>
                </form>
              </div>

              {/* Informative advice */}
              <div className="glass-card p-5 bg-gradient-to-br from-primary-600/5 to-purple-600/5 border border-primary-500/10">
                <div className="flex items-start gap-2.5">
                  <Info size={16} className="text-primary-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="text-white text-xs font-semibold mb-1">About the 75% Rule</h4>
                    <p className="text-white/50 text-[11px] leading-relaxed">
                      Most colleges enforce a minimum of 75% attendance for exam eligibility. Bunking limits are calculated conservatively to keep your ratios strictly at or above this threshold.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Tab: Log History list */
          <motion.div 
            key="history"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-card p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              <h3 className="text-white font-display font-semibold self-start sm:self-auto flex items-center gap-1.5">
                Attendance Log Entries
              </h3>
              
              {/* Search filter */}
              <div className="relative w-full sm:max-w-xs">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input 
                  type="text" 
                  placeholder="Search subject or notes..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="input-field pl-9 pr-4 py-2 w-full text-xs"
                />
              </div>
            </div>

            {filteredHistory.length === 0 ? (
              <div className="py-16 text-center text-white/40 text-sm">
                No logs match your search. Make a new entry to build logs history!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-[11px] text-white/40 font-semibold uppercase tracking-wider">
                      <th className="pb-3 pl-2">Subject</th>
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Notes</th>
                      <th className="pb-3 text-right pr-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-xs text-white/80">
                    {filteredHistory.map((log) => {
                      const subjectObj = displaySubjects.find(s => s.name === log.subject)
                      return (
                        <tr key={log.id} className="hover:bg-white/[0.02] transition-colors group">
                          <td className="py-3 pl-2 font-medium flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ background: subjectObj?.color || '#ec4899' }} />
                            {log.subject}
                          </td>
                          <td className="py-3 text-white/60">
                            {new Date(log.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>
                          <td className="py-3">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide ${
                              log.status === 'present' 
                                ? 'bg-green-500/10 text-green-400' 
                                : log.status === 'absent' 
                                  ? 'bg-red-500/10 text-red-400' 
                                  : 'bg-yellow-500/10 text-yellow-400'
                            }`}>
                              {log.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-3 text-white/45 max-w-[200px] truncate" title={log.notes}>
                            {log.notes || '—'}
                          </td>
                          <td className="py-3 text-right pr-2">
                            <button 
                              onClick={() => handleDeleteLog(log.id)}
                              className="text-white/20 hover:text-red-400 transition-colors p-1"
                              title="Delete entry"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
