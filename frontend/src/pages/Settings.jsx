// src/pages/Settings.jsx
import React, { useState } from 'react'
import { User, Bell, Shield, Palette, Globe, Save } from 'lucide-react'
import { useAuth } from '@hooks/useAuth'
import { useTheme } from '@hooks/useTheme'
import toast from 'react-hot-toast'

export default function Settings() {
  const { user, updateUser } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    college: user?.college || '',
    course: user?.course || '',
    year: user?.year || '1',
  })
  const [notifPrefs, setNotifPrefs] = useState({
    study_reminder: true, sleep_reminder: true, water_reminder: true,
    exercise_reminder: false, assignment_alert: true, burnout_alert: true,
    motivation: true, weekly_report: true,
  })
  const [saving, setSaving] = useState(false)

  const handleSaveProfile = async () => {
    setSaving(true)
    await new Promise(r => setTimeout(r, 800))
    updateUser(profile)
    toast.success('Profile updated!')
    setSaving(false)
  }

  const Section = ({ icon: Icon, title, children }) => (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-5 pb-4 border-b border-white/[0.06]">
        <Icon size={16} className="text-primary-400" />
        <h3 className="text-white font-display font-semibold">{title}</h3>
      </div>
      {children}
    </div>
  )

  return (
    <div className="space-y-6 max-w-2xl">
      <div><h2 className="section-title">Settings</h2><p className="section-subtitle">Manage your account and preferences</p></div>

      {/* Profile */}
      <Section icon={User} title="Profile">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          {[
            { key: 'name', label: 'Full Name', type: 'text' },
            { key: 'email', label: 'Email', type: 'email' },
            { key: 'college', label: 'College/University', type: 'text' },
            { key: 'course', label: 'Course/Program', type: 'text' },
          ].map(f => (
            <div key={f.key}>
              <label className="text-white/50 text-xs mb-1.5 block">{f.label}</label>
              <input
                type={f.type}
                value={profile[f.key]}
                onChange={e => setProfile(p => ({ ...p, [f.key]: e.target.value }))}
                className="input-field text-sm"
              />
            </div>
          ))}
          <div>
            <label className="text-white/50 text-xs mb-1.5 block">Year of Study</label>
            <select value={profile.year} onChange={e => setProfile(p => ({ ...p, year: e.target.value }))} className="input-field text-sm">
              {[1,2,3,4,5].map(y => <option key={y} value={y} className="bg-dark-700">Year {y}</option>)}
            </select>
          </div>
        </div>
        <button onClick={handleSaveProfile} disabled={saving} className="btn-primary text-sm py-2.5 gap-2">
          <Save size={14} /> {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </Section>

      {/* Notifications */}
      <Section icon={Bell} title="Notification Preferences">
        <div className="space-y-3">
          {Object.entries(notifPrefs).map(([key, val]) => {
            const labels = {
              study_reminder: 'Study Reminders', sleep_reminder: 'Sleep Reminders',
              water_reminder: 'Water Intake Reminders', exercise_reminder: 'Exercise Reminders',
              assignment_alert: 'Assignment Deadline Alerts', burnout_alert: 'AI Burnout Warnings',
              motivation: 'Daily Motivation', weekly_report: 'Weekly Report Summary',
            }
            return (
              <div key={key} className="flex items-center justify-between">
                <span className="text-white/70 text-sm">{labels[key]}</span>
                <button
                  onClick={() => setNotifPrefs(p => ({ ...p, [key]: !val }))}
                  className={`relative w-10 h-5 rounded-full transition-all ${val ? 'bg-primary-600' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${val ? 'left-5.5' : 'left-0.5'}`}
                    style={{ left: val ? 22 : 2 }}
                  />
                </button>
              </div>
            )
          })}
        </div>
      </Section>

      {/* Appearance */}
      <Section icon={Palette} title="Appearance">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white text-sm font-medium">Dark Mode</p>
            <p className="text-white/40 text-xs">Switch between dark and light theme</p>
          </div>
          <button
            onClick={toggleTheme}
            className={`relative w-10 h-5 rounded-full transition-all ${theme === 'dark' ? 'bg-primary-600' : 'bg-white/10'}`}
          >
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all`}
              style={{ left: theme === 'dark' ? 22 : 2 }}
            />
          </button>
        </div>
      </Section>

      {/* Goals Settings */}
      <Section icon={Globe} title="Daily Goals">
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Sleep Goal (hours)', defaultVal: '8', unit: 'hrs' },
            { label: 'Study Goal (hours)', defaultVal: '6', unit: 'hrs' },
            { label: 'Step Goal', defaultVal: '10000', unit: 'steps' },
            { label: 'Water Goal (ml)', defaultVal: '2500', unit: 'ml' },
          ].map(g => (
            <div key={g.label}>
              <label className="text-white/50 text-xs mb-1.5 block">{g.label}</label>
              <div className="relative">
                <input type="number" defaultValue={g.defaultVal} className="input-field text-sm pr-12" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 text-xs">{g.unit}</span>
              </div>
            </div>
          ))}
        </div>
        <button className="btn-primary text-sm py-2.5 gap-2 mt-4">
          <Save size={14} /> Save Goals
        </button>
      </Section>

      {/* Security */}
      <Section icon={Shield} title="Security">
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3">
            {['Current Password', 'New Password', 'Confirm New Password'].map(label => (
              <div key={label}>
                <label className="text-white/50 text-xs mb-1.5 block">{label}</label>
                <input type="password" placeholder="••••••••" className="input-field text-sm" />
              </div>
            ))}
          </div>
          <button className="btn-primary text-sm py-2.5">Change Password</button>
        </div>
        <div className="mt-5 pt-4 border-t border-white/[0.06]">
          <button className="text-red-400/70 hover:text-red-400 text-sm transition-colors">
            Delete Account
          </button>
        </div>
      </Section>
    </div>
  )
}
