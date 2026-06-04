// src/pages/Timetable.jsx
import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Plus, Trash2, Book, Clock, MapPin } from 'lucide-react'
import { timetableService } from '@services/timetableService'
import toast from 'react-hot-toast'
import LoadingSpinner from '@components/Common/LoadingSpinner'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const TIME_SLOTS = Array.from({ length: 14 }, (_, i) => `${(i + 8).toString().padStart(2, '0')}:00`) // 8 AM to 9 PM

export default function Timetable() {
  const [subjects, setSubjects] = useState([])
  const [timetable, setTimetable] = useState([])
  const [loading, setLoading] = useState(true)

  // Forms
  const [newSubject, setNewSubject] = useState({ name: '', color: '#6170f3' })
  const [newEntry, setNewEntry] = useState({ subject_id: '', day_of_week: 'Monday', start_time: '08:00', end_time: '09:00', room: '' })
  
  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [subRes, timeRes] = await Promise.all([
        timetableService.getSubjects(),
        timetableService.getTimetable()
      ])
      setSubjects(subRes || [])
      setTimetable(timeRes || [])
    } catch (error) {
      toast.error('Failed to load timetable data')
    } finally {
      setLoading(false)
    }
  }

  const handleAddSubject = async (e) => {
    e.preventDefault()
    if (!newSubject.name) return toast.error('Subject name is required')
    try {
      await timetableService.createSubject(newSubject)
      toast.success('Subject added')
      setNewSubject({ name: '', color: '#6170f3' })
      fetchData()
    } catch {
      toast.error('Failed to add subject')
    }
  }

  const handleDeleteSubject = async (id) => {
    if (!confirm('Are you sure? This will delete all timetable entries for this subject.')) return
    try {
      await timetableService.deleteSubject(id)
      toast.success('Subject deleted')
      fetchData()
    } catch {
      toast.error('Failed to delete subject')
    }
  }

  const handleAddEntry = async (e) => {
    e.preventDefault()
    if (!newEntry.subject_id) return toast.error('Please select a subject')
    try {
      await timetableService.createEntry(newEntry)
      toast.success('Timetable entry added')
      setNewEntry({ ...newEntry, room: '' })
      fetchData()
    } catch {
      toast.error('Failed to add entry')
    }
  }

  const handleDeleteEntry = async (id) => {
    try {
      await timetableService.deleteEntry(id)
      toast.success('Entry deleted')
      fetchData()
    } catch {
      toast.error('Failed to delete entry')
    }
  }

  if (loading) return <div className="flex justify-center h-64 items-center"><LoadingSpinner size="lg" /></div>

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="section-title flex items-center gap-2">
            <Calendar size={22} className="text-primary-400" /> Weekly Timetable
          </h2>
          <p className="section-subtitle">Manage your subjects and schedule</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Subjects & Add Entry */}
        <div className="space-y-6">
          {/* Subjects Manager */}
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-4 flex items-center gap-2">
              <Book size={16} className="text-primary-400" /> Subjects
            </h3>
            
            <form onSubmit={handleAddSubject} className="flex gap-2 mb-4">
              <input type="color" value={newSubject.color} onChange={e => setNewSubject({...newSubject, color: e.target.value})} className="w-10 h-10 rounded bg-transparent border-none cursor-pointer p-0" />
              <input type="text" placeholder="Subject Name" value={newSubject.name} onChange={e => setNewSubject({...newSubject, name: e.target.value})} className="input-field flex-1 py-2 text-sm" />
              <button type="submit" className="btn-primary px-3 py-2"><Plus size={16} /></button>
            </form>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
              {subjects.length === 0 ? (
                <p className="text-white/40 text-xs text-center py-2">No subjects added yet.</p>
              ) : (
                subjects.map(sub => (
                  <div key={sub.id} className="flex items-center justify-between p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ background: sub.color }} />
                      <span className="text-white/80 text-sm">{sub.name}</span>
                    </div>
                    <button onClick={() => handleDeleteSubject(sub.id)} className="text-white/40 hover:text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Add Entry Form */}
          <div className="glass-card p-5">
            <h3 className="text-white font-display font-semibold mb-4 flex items-center gap-2">
              <Clock size={16} className="text-primary-400" /> Schedule Class
            </h3>
            <form onSubmit={handleAddEntry} className="space-y-3">
              <div>
                <label className="text-white/50 text-xs mb-1 block">Subject</label>
                <select value={newEntry.subject_id} onChange={e => setNewEntry({...newEntry, subject_id: e.target.value})} className="input-field w-full py-2 text-sm">
                  <option value="">Select Subject</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-white/50 text-xs mb-1 block">Day</label>
                  <select value={newEntry.day_of_week} onChange={e => setNewEntry({...newEntry, day_of_week: e.target.value})} className="input-field w-full py-2 text-sm">
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-white/50 text-xs mb-1 block">Room (Optional)</label>
                  <input type="text" placeholder="e.g. Room 101" value={newEntry.room} onChange={e => setNewEntry({...newEntry, room: e.target.value})} className="input-field w-full py-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-white/50 text-xs mb-1 block">Start Time</label>
                  <input type="time" value={newEntry.start_time} onChange={e => setNewEntry({...newEntry, start_time: e.target.value})} className="input-field w-full py-2 text-sm" required />
                </div>
                <div>
                  <label className="text-white/50 text-xs mb-1 block">End Time</label>
                  <input type="time" value={newEntry.end_time} onChange={e => setNewEntry({...newEntry, end_time: e.target.value})} className="input-field w-full py-2 text-sm" required />
                </div>
              </div>
              <button type="submit" disabled={!newEntry.subject_id} className="btn-primary w-full justify-center py-2.5 mt-2">
                Add to Schedule
              </button>
            </form>
          </div>
        </div>

        {/* Right Col: Timetable Grid */}
        <div className="glass-card p-5 lg:col-span-2 overflow-x-auto">
          <div className="min-w-[700px]">
            <div className="grid grid-cols-8 border-b border-white/10 pb-3 mb-3">
              <div className="text-white/40 text-xs font-semibold text-center">Time</div>
              {DAYS.map(day => (
                <div key={day} className="text-white/60 text-xs font-semibold text-center">{day.substring(0, 3)}</div>
              ))}
            </div>

            <div className="space-y-4">
              {/* Fallback to simple list view if we don't build a complex grid matrix */}
              {timetable.length === 0 ? (
                <div className="py-12 text-center text-white/40 text-sm">Your timetable is empty. Add subjects and schedule them!</div>
              ) : (
                DAYS.map(day => {
                  const dayEntries = timetable.filter(t => t.day_of_week === day).sort((a,b) => a.start_time.localeCompare(b.start_time))
                  if (dayEntries.length === 0) return null
                  return (
                    <div key={day} className="mb-4">
                      <h4 className="text-white/60 text-xs font-semibold mb-2">{day}</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {dayEntries.map(entry => (
                          <motion.div 
                            key={entry.id} 
                            initial={{opacity: 0, scale: 0.95}} 
                            animate={{opacity: 1, scale: 1}}
                            className="p-3 rounded-xl relative group" 
                            style={{ background: `${entry.subject?.color || '#6170f3'}15`, border: `1px solid ${entry.subject?.color || '#6170f3'}30` }}
                          >
                            <button 
                              onClick={() => handleDeleteEntry(entry.id)} 
                              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-white/40 hover:text-red-400 transition-all bg-black/20 p-1 rounded-md"
                            >
                              <Trash2 size={12} />
                            </button>
                            <h5 className="text-white text-sm font-semibold" style={{ color: entry.subject?.color || '#fff' }}>{entry.subject?.name}</h5>
                            <div className="flex items-center gap-1.5 mt-1.5 text-white/60 text-xs">
                              <Clock size={12} /> {entry.start_time.substring(0, 5)} - {entry.end_time.substring(0, 5)}
                            </div>
                            {entry.room && (
                              <div className="flex items-center gap-1.5 mt-1 text-white/50 text-xs">
                                <MapPin size={12} /> {entry.room}
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
