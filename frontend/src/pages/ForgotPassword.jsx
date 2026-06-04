import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, ArrowRight, ArrowLeft } from 'lucide-react'
import { useAuth } from '@hooks/useAuth'
import { isValidEmail } from '@utils/validators'

function ForgotPasswordField({
  name,
  label,
  Icon,
  type = 'text',
  value,
  error,
  onChange,
}) {
  const inputId = `forgot-${name}`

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
          type={type}
          value={value}
          onChange={onChange}
          placeholder={label}
          autoComplete="email"
          className={`input-field pl-10 ${error ? 'border-red-500/50' : ''}`}
        />
      </div>
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}

export default function ForgotPassword() {
  const { forgotPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const validate = () => {
    let e = ''
    if (!email) e = 'Email is required'
    else if (!isValidEmail(email)) e = 'Invalid email'
    setError(e)
    return e === ''
  }

  const handleChange = (e) => {
    setEmail(e.target.value)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    const result = await forgotPassword(email)
    setLoading(false)
    if (result.success) {
      setSubmitted(true)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="mb-6">
        <Link to="/login" className="inline-flex items-center text-sm text-white/40 hover:text-white transition-colors">
          <ArrowLeft size={16} className="mr-2" />
          Back to login
        </Link>
      </div>
      
      <h2 className="text-3xl font-display font-bold text-white mb-1">Reset password</h2>
      <p className="text-white/40 mb-8">
        {submitted
          ? "If an account exists with that email, we've sent instructions to reset your password."
          : "Enter your email address and we'll send you instructions to reset your password."}
      </p>

      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <ForgotPasswordField
            name="email"
            label="Email address"
            Icon={Mail}
            type="email"
            value={email}
            error={error}
            onChange={handleChange}
          />

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full justify-center py-3 text-base mt-4"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Sending...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                Send Reset Link <ArrowRight size={16} />
              </span>
            )}
          </button>
        </form>
      ) : (
        <div className="mt-8 text-center">
          <Link
            to="/login"
            className="btn-primary inline-flex justify-center py-3 px-6 text-base"
          >
            Return to Login
          </Link>
        </div>
      )}
    </motion.div>
  )
}
