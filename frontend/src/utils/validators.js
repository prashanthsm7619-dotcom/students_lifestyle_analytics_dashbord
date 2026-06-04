// src/utils/validators.js

/**
 * Email validation
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

/**
 * Password strength validation
 * Returns { valid: bool, message: string, strength: 0-4 }
 */
export function validatePassword(password) {
  let strength = 0
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  }
  strength = Object.values(checks).filter(Boolean).length

  if (!checks.length) {
    return { valid: false, message: 'Password must be at least 8 characters', strength: 0 }
  }
  if (strength < 3) {
    return { valid: false, message: 'Password too weak — add uppercase, numbers, or symbols', strength }
  }
  return { valid: true, message: 'Strong password!', strength }
}

/**
 * Lifestyle log validation
 */
export function validateLifestyleLog(data) {
  const errors = {}

  if (data.sleep_hours !== undefined) {
    if (data.sleep_hours < 0 || data.sleep_hours > 24) {
      errors.sleep_hours = 'Sleep hours must be between 0 and 24'
    }
  }

  if (data.water_intake !== undefined) {
    if (data.water_intake < 0 || data.water_intake > 10000) {
      errors.water_intake = 'Water intake must be between 0 and 10000 ml'
    }
  }

  if (data.calories !== undefined) {
    if (data.calories < 0 || data.calories > 10000) {
      errors.calories = 'Calories must be between 0 and 10000'
    }
  }

  if (data.study_hours !== undefined) {
    if (data.study_hours < 0 || data.study_hours > 24) {
      errors.study_hours = 'Study hours must be between 0 and 24'
    }
  }

  if (data.steps !== undefined) {
    if (data.steps < 0 || data.steps > 100000) {
      errors.steps = 'Steps must be between 0 and 100000'
    }
  }

  if (data.mood !== undefined) {
    if (data.mood < 1 || data.mood > 10) {
      errors.mood = 'Mood must be between 1 and 10'
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

/**
 * Goal validation
 */
export function validateGoal(data) {
  const errors = {}

  if (!data.title || data.title.trim().length === 0) {
    errors.title = 'Goal title is required'
  }

  if (data.title && data.title.length > 100) {
    errors.title = 'Goal title must be under 100 characters'
  }

  if (!data.target_date) {
    errors.target_date = 'Target date is required'
  }

  if (data.target_value !== undefined && data.target_value < 0) {
    errors.target_value = 'Target value must be positive'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

/**
 * Profile update validation
 */
export function validateProfile(data) {
  const errors = {}

  if (!data.name || data.name.trim().length === 0) {
    errors.name = 'Name is required'
  }

  if (data.email && !isValidEmail(data.email)) {
    errors.email = 'Invalid email address'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}
