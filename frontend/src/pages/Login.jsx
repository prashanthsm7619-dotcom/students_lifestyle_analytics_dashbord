// src/pages/Login.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react'
import { useAuth } from '@hooks/useAuth'
import { isValidEmail } from '@utils/validators'

function LoginField({
  name,
  label,
  Icon,
  type = 'text',
  value,
  error,
  showPass,
  onTogglePass,
  onChange,
}) {
  const inputId = `login-${name}`
  const isPassword = name === 'password'

  return (
    <div>
      <label htmlFor={inputId} className="text-white/60 text-sm mb-1.5 block">
        {label}
      </label>
      <div className="relative">
        <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
        <input
          id={inputId}
          name={name}
          type={isPassword ? (showPass ? 'text' : 'password') : type}
          value={value}
          onChange={onChange}
          placeholder={label}
          autoComplete={isPassword ? 'current-password' : name === 'email' ? 'email' : 'off'}
          className={`input-field pl-10 ${error ? 'border-red-500/50' : ''}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={onTogglePass}
            aria-label={showPass ? 'Hide password' : 'Show password'}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
          >
            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.email) e.email = 'Email is required'
    else if (!isValidEmail(form.email)) e.email = 'Invalid email'
    if (!form.password) e.password = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleChange = (name) => (e) => {
    const value = e.target.value
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    const result = await login(form)
    setLoading(false)
    if (result.success) navigate('/dashboard')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h2 className="text-3xl font-display font-bold text-white mb-1">Welcome back</h2>
      <p className="text-white/40 mb-8">Sign in to your student dashboard</p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <LoginField
          name="email"
          label="Email address"
          Icon={Mail}
          type="email"
          value={form.email}
          error={errors.email}
          onChange={handleChange('email')}
        />
        <LoginField
          name="password"
          label="Password"
          Icon={Lock}
          value={form.password}
          error={errors.password}
          showPass={showPass}
          onTogglePass={() => setShowPass((prev) => !prev)}
          onChange={handleChange('password')}
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-primary-400 text-sm hover:text-primary-300 transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full justify-center py-3 text-base mt-2"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Signing in...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              Sign In <ArrowRight size={16} />
            </span>
          )}
        </button>
      </form>

      <div className="mt-8 text-center">
        <span className="text-white/40 text-sm">Don&apos;t have an account? </span>
        <Link
          to="/register"
          className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors"
        >
          Sign up free
        </Link>
      </div>

      <div className="mt-6 p-4 rounded-xl border border-white/[0.06] bg-white/[0.02]">
        <p className="text-white/30 text-xs text-center mb-2">Demo credentials</p>
        <button
          type="button"
          onClick={() => setForm({ email: 'demo@student.com', password: 'Demo@1234' })}
          className="w-full text-center text-primary-400 text-xs hover:text-primary-300 transition-colors"
        >
          demo@student.com / Demo@1234
        </button>
      </div>
    </motion.div>
  )
}
