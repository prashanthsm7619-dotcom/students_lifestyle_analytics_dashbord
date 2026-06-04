// src/pages/Register.jsx
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, User, BookOpen, ArrowRight } from 'lucide-react'
import { useAuth } from '@hooks/useAuth'
import { isValidEmail, validatePassword } from '@utils/validators'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', email: '', password: '', passwordConfirm: '',
    college: '', course: '', year: '1',
  })
  const [showPass, setShowPass] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1) // Multi-step form

  const updateForm = (key, val) => {
    setForm(p => ({ ...p, [key]: val }))
    setErrors(p => ({ ...p, [key]: '' }))
  }

  const validateStep1 = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.email) e.email = 'Email is required'
    else if (!isValidEmail(form.email)) e.email = 'Invalid email address'
    const passCheck = validatePassword(form.password)
    if (!form.password) e.password = 'Password is required'
    else if (!passCheck.valid) e.password = passCheck.message
    if (form.password !== form.passwordConfirm) e.passwordConfirm = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleStep1 = () => {
    if (validateStep1()) setStep(2)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const result = await register(form)
    setLoading(false)
    if (result.success) navigate('/dashboard')
  }

  const passStrength = validatePassword(form.password).strength
  const strengthColors = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500']
  const strengthLabels = ['', 'Very Weak', 'Weak', 'Fair', 'Good', 'Strong']

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <h2 className="text-3xl font-display font-bold text-white mb-1">Create account</h2>
      <p className="text-white/40 mb-6">Join 15,000+ students on StudentsLifeDash</p>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2].map(s => (
          <React.Fragment key={s}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
              step >= s ? 'bg-primary-600 text-white' : 'bg-white/[0.06] text-white/30'
            }`}>
              {s}
            </div>
            {s < 2 && <div className={`flex-1 h-0.5 transition-all ${step > s ? 'bg-primary-600' : 'bg-white/[0.08]'}`} />}
          </React.Fragment>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            {/* Name */}
            <div>
              <label className="text-white/60 text-sm mb-1.5 block">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="text" value={form.name} onChange={e => updateForm('name', e.target.value)}
                  placeholder="Your full name" className={`input-field pl-10 ${errors.name ? 'border-red-500/50' : ''}`} />
              </div>
              {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="text-white/60 text-sm mb-1.5 block">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="email" value={form.email} onChange={e => updateForm('email', e.target.value)}
                  placeholder="student@college.edu" className={`input-field pl-10 ${errors.email ? 'border-red-500/50' : ''}`} />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="text-white/60 text-sm mb-1.5 block">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => updateForm('password', e.target.value)}
                  placeholder="Create a strong password" className={`input-field pl-10 pr-10 ${errors.password ? 'border-red-500/50' : ''}`} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {/* Strength bar */}
              {form.password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 flex gap-1">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={`flex-1 h-1 rounded-full transition-all ${i <= passStrength ? strengthColors[passStrength] : 'bg-white/[0.08]'}`} />
                    ))}
                  </div>
                  <span className="text-xs text-white/40">{strengthLabels[passStrength]}</span>
                </div>
              )}
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="text-white/60 text-sm mb-1.5 block">Confirm Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="password" value={form.passwordConfirm} onChange={e => updateForm('passwordConfirm', e.target.value)}
                  placeholder="Confirm your password" className={`input-field pl-10 ${errors.passwordConfirm ? 'border-red-500/50' : ''}`} />
              </div>
              {errors.passwordConfirm && <p className="text-red-400 text-xs mt-1">{errors.passwordConfirm}</p>}
            </div>

            <button type="button" onClick={handleStep1} className="btn-primary w-full justify-center py-3 text-base mt-2">
              Continue <ArrowRight size={16} />
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <div>
              <label className="text-white/60 text-sm mb-1.5 block">College / University</label>
              <div className="relative">
                <BookOpen size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="text" value={form.college} onChange={e => updateForm('college', e.target.value)}
                  placeholder="e.g. IIT Delhi" className="input-field pl-10" />
              </div>
            </div>

            <div>
              <label className="text-white/60 text-sm mb-1.5 block">Course / Program</label>
              <input type="text" value={form.course} onChange={e => updateForm('course', e.target.value)}
                placeholder="e.g. B.Tech Computer Science" className="input-field" />
            </div>

            <div>
              <label className="text-white/60 text-sm mb-1.5 block">Year of Study</label>
              <select value={form.year} onChange={e => updateForm('year', e.target.value)} className="input-field">
                {[1,2,3,4,5].map(y => <option key={y} value={y} className="bg-dark-700">Year {y}</option>)}
              </select>
            </div>

            <div className="flex gap-3 mt-4">
              <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 justify-center py-3">
                Back
              </button>
              <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center py-3">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Creating...
                  </span>
                ) : 'Create Account'}
              </button>
            </div>
          </motion.div>
        )}
      </form>

      <div className="mt-6 text-center">
        <span className="text-white/40 text-sm">Already have an account? </span>
        <Link to="/login" className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors">
          Sign in
        </Link>
      </div>
    </motion.div>
  )
}
