// src/pages/AIInsights.jsx
import React, { useMemo, useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Brain,
  Send,
  Sparkles,
  RefreshCw,
  Target,
  Compass,
  Coffee,
  Heart,
  Moon,
  Plus,
  SlidersHorizontal,
  BookOpen,
  ShieldCheck,
  Check,
  Copy,
  Trash2,
  AlertTriangle,
  Info,
  Sparkle,
} from 'lucide-react'
import { aiService } from '@services/aiService'
import { goalsService } from '@services/goalsService'
import { getBurnoutColor } from '@utils/helpers'
import toast from 'react-hot-toast'
import LoadingSpinner from '@components/Common/LoadingSpinner'

const DEFAULT_WEEKLY_SCORE = {
  overall: 0,
  sleep: 0,
  study: 0,
  fitness: 0,
  nutrition: 0,
  mental: 0,
}

const DEFAULT_PROFILE = {
  examDays: 14,
  studyHours: 4,
  sleepHours: 7,
  screenHours: 5,
  stress: 5,
  focusBlock: 45,
  goal: 'score',
}

const goalLabels = {
  score: 'Improve marks',
  focus: 'Improve focus',
  sleep: 'Fix sleep',
  stress: 'Lower stress',
}

const COACH_PROFILES = {
  athena: {
    id: 'athena',
    name: 'Athena',
    title: 'Academic Scientist',
    desc: 'Cognitive load & study optimizer',
    badge: 'Evidence-Based',
    gradient: 'from-cyan-500 to-blue-500',
    color: '#06b6d4',
    bg: 'rgba(6,182,212,0.06)',
    icon: Brain,
    greetings: "Hello student. I am Athena. I analyze your lifestyle parameters using scientific research models to optimize your cognitive recall and focus blocks. What metrics shall we calibrate today?",
  },
  leo: {
    id: 'leo',
    name: 'Leo',
    title: 'Empathetic Cheerleader',
    desc: 'Anxiety relief & wellness supporter',
    badge: 'Mindful Support',
    gradient: 'from-pink-500 to-rose-400',
    color: '#ec4899',
    bg: 'rgba(236,72,153,0.06)',
    icon: Heart,
    greetings: "Hi there! I am Leo, your lifestyle companion. Remember, taking care of yourself is the first step to success. How are you feeling today? Let's work on keeping you happy and healthy!",
  },
  rocky: {
    id: 'rocky',
    name: 'Rocky',
    title: 'High-Accountability Coach',
    desc: 'Discipline builder & screen crusher',
    badge: 'Discipline First',
    gradient: 'from-amber-600 to-orange-500',
    color: '#f97316',
    bg: 'rgba(249,115,22,0.06)',
    icon: Target,
    greetings: "Let's cut the excuses! I'm Rocky. We are here to build raw discipline, eliminate screen scrolling, and execute. Adjust your tuner and let's crush today's schedule. Ready?",
  }
}

const clampScore = (value) => Math.max(0, Math.min(100, Math.round(value)))

function buildCoachReply(question, profile, coach) {
  const text = question.toLowerCase()
  const blocks = Math.max(2, Math.round((profile.studyHours * 60) / profile.focusBlock))

  // SCREEN / DISTRACTIONS
  if (/(screen|phone|mobile|instagram|youtube|social|scroll|distraction)/.test(text)) {
    if (coach === 'rocky') {
      return profile.screenHours > 6
        ? `Listen up! You are wasting ${profile.screenHours} hours a day staring at a screen. Lock those social and video apps during your first ${profile.focusBlock}-minute study block! Keep only raw study tools open, and earn your screen time *after* the work is done. No excuses!`
        : `Your screen time is ${profile.screenHours}h. Keep it that way! Separate your study environment from entertainment and turn off all phone notifications right now!`;
    } else if (coach === 'leo') {
      return profile.screenHours > 6
        ? `It is so easy to fall into scroll traps, especially with ${profile.screenHours} hours on screen. Don't worry too much! Try protecting just one soft study block today: turn off notifications for ${profile.focusBlock} minutes, and treat yourself to a nice screen-free stretch afterwards.`
        : `Your screen time (${profile.screenHours}h) is in a lovely place. Keep protecting your peace by leaving your phone in another room or turning on Do Not Disturb during focus blocks.`;
    } else {
      return profile.screenHours > 6
        ? `Attention-deficit research indicates ${profile.screenHours}h of screen time fragments focus. Implement strict attention-shielding: restrict entertainment applications during the initial ${profile.focusBlock}-minute cognitive work block to maximize deep-work depth.`
        : `Screen time is manageable at ${profile.screenHours}h. Maintain study hygiene by separating cognitive tasks from digital distractions and setting active focus blocks.`;
    }
  }

  // SLEEP
  if (/(sleep|tired|rest|wake|bed)/.test(text)) {
    if (coach === 'rocky') {
      return profile.sleepHours < 7
        ? `You're sleeping only ${profile.sleepHours} hours. Winners need recovery to execute at 100%! Force yourself to bed 30 minutes earlier, turn off the phone 45 minutes before sleep, and attack the day early.`
        : `Target of ${profile.sleepHours}h is solid. Keep wake-up times strict. Wake up with purpose!`;
    } else if (coach === 'leo') {
      return profile.sleepHours < 7
        ? `I notice you are getting about ${profile.sleepHours}h of sleep. You must be tired! Please treat yourself to an extra 30 minutes of rest. Try winding down with soft music 45 minutes before bed.`
        : `Your ${profile.sleepHours}h target is wonderful! Keep maintaining that gentle sleep routine and try to keep your wake times steady to support your body's natural rhythm.`;
    } else {
      return profile.sleepHours < 7
        ? `Current sleep duration of ${profile.sleepHours}h restricts optimal memory consolidation and focus. Advance your sleep schedule by 30 minutes and eliminate blue-light exposure 45 minutes prior to sleep onset.`
        : `Sleep duration is stable at ${profile.sleepHours}h. Prioritize circadian stability by maintaining consistent wake-up times, especially in the final week before exams.`;
    }
  }

  // TIMETABLE / PLAN
  if (/(timetable|schedule|plan|routine|day)/.test(text)) {
    if (coach === 'rocky') {
      return `Here is your high-intensity attack plan: ${blocks} study blocks of ${profile.focusBlock} minutes today. Exams in ${profile.examDays} days means zero time to waste. Toughest subject first, active recall next, then sprint to the finish!`;
    } else if (coach === 'leo') {
      return `Let's schedule a beautifully balanced day: ${blocks} gentle focus blocks of ${profile.focusBlock} minutes. Since you have exams in ${profile.examDays} days, let's take them one step at a time. Start with your favorite subject to build flow!`;
    } else {
      return `Optimize cognitive load: allocate ${blocks} distinct focus blocks of ${profile.focusBlock} minutes today. With ${profile.examDays} days remaining until exams, place high-difficulty analytical topics in morning high-energy slots.`;
    }
  }

  // STUDY / FOCUS / REVISION
  if (/(study|focus|concentrate|exam|marks|score|revision)/.test(text)) {
    if (coach === 'rocky') {
      return profile.examDays <= 7
        ? `Crisis mode! Exams in ${profile.examDays} days! Throw away passive reading. Do hard active recall and timed exam questions for ${profile.focusBlock}-minute blocks. Log every single mistake and master it before bed!`
        : `Daily study target is ${profile.studyHours}h. Split it into ${profile.focusBlock}-minute focus blocks. No phone, no music with lyrics, just raw execution. Finish with a 5-minute self-test!`;
    } else if (coach === 'leo') {
      return profile.examDays <= 7
        ? `Breathe. You have exams in ${profile.examDays} days, and you can absolutely do this! Let's do gentle ${profile.focusBlock}-minute blocks of active recall. Keep a supportive list of what you've learned and celebrate each topic.`
        : `Averaging ${profile.studyHours}h/day is a wonderful target. Try structuring it with warm ${profile.focusBlock}-minute blocks and ending with a friendly self-test to gently build your confidence.`;
    } else {
      return profile.examDays <= 7
        ? `With exams in ${profile.examDays} days, switch exclusively to high-yield active retrieval practice and timed questions. Execute ${profile.focusBlock}-minute blocks, record errors in a systematic error log, and review that log before sleep.`
        : `Daily target: ${profile.studyHours}h. Structure into ${profile.focusBlock}-minute deep-work blocks. End every session with a 5-minute diagnostic self-test to measure active information retrieval rather than passive study time.`;
    }
  }

  // STRESS / BURNOUT
  if (/(stress|anxiety|overwhelm|burnout|pressure)/.test(text)) {
    if (coach === 'rocky') {
      return profile.stress >= 7
        ? `Stress is high at ${profile.stress}/10. Stop stressing and start executing! Break the task into a tiny 20-minute active-recall drill. Do a 3-minute deep breathing reset, then focus entirely on the immediate task!`
        : `Stress is ${profile.stress}/10. Do not let it build. Knock out a quick 5-minute walk, then channel that energy into your next deep-work sprint.`;
    } else if (coach === 'leo') {
      return profile.stress >= 7
        ? `Oh, stress is really high at ${profile.stress}/10. I am sending you a big warm hug. Please pause. Stop studying for a moment. Let's do a simple 3-minute breathing exercise together. You are doing great, be kind to yourself!`
        : `Stress is at ${profile.stress}/10. Let's keep you feeling balanced! A gentle 5-minute walk outside or a cup of tea will help you recharge before we jump back into studying.`;
    } else {
      return profile.stress >= 7
        ? `Elevated stress (${profile.stress}/10) indicates high cortical arousal. Reduce immediate cognitive demands: execute a 3-minute diaphragmatic breathing sequence and select a single 20-minute active recall task to regain control.`
        : `Stress index: ${profile.stress}/10. Proactively regulate arousal: schedule a systematic 5-minute walking or respiratory break between high-focus blocks to clear your working memory.`;
    }
  }

  // DIET
  if (/(diet|eat|food|nutrition|water|hydration)/.test(text)) {
    if (coach === 'rocky') {
      return "Fuel your body like an athlete! High-protein breakfast (eggs, chicken, paneer) to avoid mid-day slumps. Water before caffeine, and zero sugar spikes before study blocks!";
    } else if (coach === 'leo') {
      return "Let's nourish your body! Try pairing slow carbs with proteins: comforting dal-rice, warm oatmeal, yogurt with nuts or fruit. Remember to drink a nice glass of water to support your mind.";
    } else {
      return "Optimize study energy substrate: pair complex low-glycemic index carbohydrates with high-quality protein (paneer, eggs, legumes). Prioritize pre-session hydration and avoid simple sugars to prevent glucose level drops.";
    }
  }

  // FITNESS
  if (/(exercise|workout|fitness|steps|walk)/.test(text)) {
    if (coach === 'rocky') {
      return "Get moving! A 15-minute power walk or quick bodyweight exercise resets your brain's focus chemistry immediately. Stop sitting all day!";
    } else if (coach === 'leo') {
      return "Movement is such a lovely way to refresh. A gentle 15-minute walk or light stretching between study sessions will help relax your mind and bring your energy back.";
    } else {
      return "Leverage physical movement as a neurotransmitter reset. A 12-20 minute aerobic walk enhances cerebral blood flow and focus without depleting glycogen reserves.";
    }
  }

  // DEFAULT FALLBACK
  if (coach === 'rocky') {
    return `Current status: ${profile.studyHours}h study target, ${profile.sleepHours}h sleep, ${profile.screenHours}h screen time, stress ${profile.stress}/10. Ask me directly about study schedules, stress management, screen limits, or workout plans. Let's get to work!`;
  } else if (coach === 'leo') {
    return `Your current goals are ${profile.studyHours}h of study and ${profile.sleepHours}h of sleep. With screen time at ${profile.screenHours}h and stress at ${profile.stress}/10, I am here to support you in balance, sleep, self-care, or active timetable planning. What do you feel like discussing?`;
  } else {
    return `Based on metrics: study=${profile.studyHours}h, sleep=${profile.sleepHours}h, screen=${profile.screenHours}h, stress=${profile.stress}/10, exams=${profile.examDays}d. Specify a domain—such as focus optimization, sleep scheduling, stress reduction, or active recall timetable planning—for a targeted heuristic plan.`;
  }
}

function RadialProgress({ value, size = 66, strokeWidth = 5, color = '#6170f3', label = '' }) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (value / 100) * circumference

  return (
    <div className="flex flex-col items-center justify-center p-3 bg-white/[0.01] border border-white/[0.04] rounded-2xl relative group hover:bg-white/[0.03] transition-all duration-300">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Track Circle */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-current text-white/5"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress Circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-current"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            strokeLinecap="round"
            fill="transparent"
            style={{ stroke: color }}
          />
        </svg>
        {/* Value Label */}
        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white font-mono">
          {value}%
        </div>
      </div>
      <span className="text-[10px] text-white/40 uppercase font-semibold mt-2 tracking-wider group-hover:text-white/60 transition-colors">
        {label}
      </span>
    </div>
  )
}

function ChatBot({ profile, selectedCoach }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const bottomRef = useRef(null)

  // Reset messages when coach changes
  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: COACH_PROFILES[selectedCoach].greetings,
      },
    ])
  }, [selectedCoach])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (textToSend = input) => {
    if (!textToSend.trim() || loading) return

    const userMsg = { role: 'user', content: textToSend }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const response = await aiService.chat(textToSend, messages, {
        ...profile,
        coach: selectedCoach,
        goalLabel: goalLabels[profile.goal],
      })
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: response.message || response.reply || 'I analyzed your context, but did not receive a complete answer.' },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: buildCoachReply(textToSend, profile, selectedCoach),
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const quickPrompts = useMemo(() => {
    if (selectedCoach === 'rocky') {
      return [
        `Critique my ${profile.screenHours}h screen time`,
        `Discipline for exams in ${profile.examDays}d`,
        `Reduce stress ${profile.stress}/10`,
      ]
    }
    if (selectedCoach === 'leo') {
      return [
        `Reduce stress ${profile.stress}/10`,
        'Bedtime relaxation routine',
        'Empathetic self-care tip',
      ]
    }
    return [
      `Make a ${profile.focusBlock}-min study recipe`,
      `Focus plan for ${profile.studyHours}h study`,
      `Explain active retrieval spacing`,
    ]
  }, [selectedCoach, profile])

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text)
    setCopiedId(index)
    toast.success('Advice copied to clipboard!')
    setTimeout(() => setCopiedId(null), 2000)
  }

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: COACH_PROFILES[selectedCoach].greetings,
      },
    ])
    toast.success('Chat history cleared')
  }

  const activeCoach = COACH_PROFILES[selectedCoach]
  const CoachIcon = activeCoach.icon

  return (
    <div className="glass-card flex flex-col h-[520px] relative overflow-hidden border-white/[0.08]">
      {/* Glow effect behind active coach icon */}
      <div 
        className="absolute top-0 left-0 w-full h-[60px] opacity-10 pointer-events-none transition-all duration-500"
        style={{ background: `linear-gradient(180deg, ${activeCoach.color} 0%, transparent 100%)` }}
      />

      <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.06] relative z-10">
        <div className="flex items-center gap-2.5">
          <div 
            className="w-9 h-9 rounded-xl flex items-center justify-center relative transition-all duration-300 shadow-md"
            style={{ background: activeCoach.bg, border: `1px solid ${activeCoach.color}30` }}
          >
            <CoachIcon size={17} style={{ color: activeCoach.color }} />
            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-[#121222] animate-pulse" />
          </div>
          <div>
            <p className="text-white text-sm font-semibold flex items-center gap-1.5">
              {activeCoach.name} 
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/[0.05] text-white/50 tracking-wider">
                {activeCoach.badge}
              </span>
            </p>
            <p className="text-white/40 text-[9px] font-medium leading-none mt-0.5">{activeCoach.title}</p>
          </div>
        </div>
        <button 
          onClick={clearChat}
          className="p-2 rounded-lg text-white/30 hover:text-red-400 hover:bg-white/[0.04] transition-all"
          title="Clear Chat History"
        >
          <Trash2 size={13} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar">
        {messages.map((msg, i) => (
          <div key={`${msg.role}-${i}`} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              
              {/* Avatar on Assistant Message */}
              {msg.role !== 'user' && (
                <div 
                  className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 shadow"
                  style={{ background: activeCoach.bg, border: `1px solid ${activeCoach.color}20` }}
                >
                  <CoachIcon size={13} style={{ color: activeCoach.color }} />
                </div>
              )}

              <div className="group relative">
                <div
                  className={`px-3.5 py-2 rounded-2xl text-xs leading-relaxed transition-all duration-200 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-tr-sm shadow-md'
                      : 'bg-white/[0.03] text-white/80 rounded-bl-sm border border-white/[0.05] group-hover:bg-white/[0.05]'
                  }`}
                >
                  {msg.content}
                </div>

                {/* Copy overlay for assistant messages */}
                {msg.role !== 'user' && (
                  <button
                    onClick={() => copyToClipboard(msg.content, i)}
                    className="absolute -right-7 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1.5 rounded-md bg-white/[0.04] hover:bg-white/[0.08] text-white/40 hover:text-white transition-all shadow"
                    title="Copy response"
                  >
                    {copiedId === i ? <Check size={11} className="text-green-400" /> : <Copy size={11} />}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start items-start gap-2">
            <div 
              className="w-7 h-7 rounded-lg flex items-center justify-center bg-white/[0.04] border border-white/[0.06] flex-shrink-0 animate-pulse"
              style={{ background: activeCoach.bg }}
            >
              <CoachIcon size={13} style={{ color: activeCoach.color }} className="animate-spin" />
            </div>
            <div className="px-4 py-2.5 rounded-2xl rounded-bl-sm bg-white/[0.02] border border-white/[0.04]">
              <div className="flex gap-1.5 py-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full animate-bounce"
                    style={{ background: activeCoach.color, animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested quick chips */}
      <div className="px-3 py-1.5 border-t border-white/[0.04] bg-white/[0.01]">
        <div className="flex gap-1.5 overflow-x-auto pb-1.5 custom-scrollbar text-[10px]">
          {quickPrompts.map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              className="px-2.5 py-1 rounded-lg text-white/45 hover:text-white bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] flex-shrink-0 transition-all active:scale-95"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Message input */}
      <div className="p-3 border-t border-white/[0.06] flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder={`Message ${activeCoach.name}...`}
          className="input-field flex-1 py-1.5 text-xs"
        />
        <button 
          onClick={() => sendMessage()} 
          disabled={loading || !input.trim()} 
          className="btn-primary px-3.5 py-2 shadow-none"
          style={{ background: `linear-gradient(135deg, ${activeCoach.color}, ${activeCoach.color}dd)` }}
        >
          <Send size={13} />
        </button>
      </div>
    </div>
  )
}

function InsightTuner({ profile, setProfile }) {
  const updateNumber = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: Number(value) }))
  }

  // Heuristic warning alerts
  const isHighStress = profile.stress >= 7
  const isLowSleep = profile.sleepHours < 6
  const isHighScreen = profile.screenHours > 7

  return (
    <div className="glass-card p-5 space-y-5 border-white/[0.08]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-white font-display font-semibold flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-cyan-300" />
            Personal Insight Tuner
          </h3>
          <p className="text-white/40 text-[11px] mt-0.5">Calibrate variables instantly to simulate focus and burnout outcomes.</p>
        </div>
        <span className="badge-primary px-2.5 py-0.5 text-[9px] uppercase tracking-wider font-semibold">Interactive</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { key: 'examDays', label: 'Exams in (days)', min: 1, max: 90, step: 1, unit: ' days', isRed: profile.examDays <= 5 },
          { key: 'studyHours', label: 'Study hours / day', min: 0, max: 12, step: 0.5, unit: 'h/day', isRed: profile.studyHours >= 10 },
          { key: 'sleepHours', label: 'Sleep hours / night', min: 3, max: 10, step: 0.5, unit: 'h/night', isRed: isLowSleep },
          { key: 'screenHours', label: 'Screen hours / day', min: 0, max: 16, step: 0.5, unit: 'h/day', isRed: isHighScreen },
          { key: 'stress', label: 'Stress level', min: 1, max: 10, step: 1, unit: '/10', isRed: isHighStress },
          { key: 'focusBlock', label: 'Focus block duration', min: 15, max: 90, step: 5, unit: ' mins', isRed: false },
        ].map((field) => (
          <label key={field.key} className="space-y-2 block">
            <div className="flex items-center justify-between">
              <span className="text-white/50 text-[11px] font-semibold flex items-center gap-1">
                {field.label}
                {field.isRed && (
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
                )}
              </span>
              <span className={`text-[11px] font-mono font-bold ${field.isRed ? 'text-red-400' : 'text-white/80'}`}>
                {profile[field.key]}{field.unit}
              </span>
            </div>
            <div className="relative flex items-center">
              <input
                type="range"
                min={field.min}
                max={field.max}
                step={field.step}
                value={profile[field.key]}
                onChange={(e) => updateNumber(field.key, e.target.value)}
                className="w-full accent-primary-500 h-1 rounded-full cursor-pointer bg-white/[0.08]"
              />
            </div>
          </label>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {Object.entries(goalLabels).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setProfile((prev) => ({ ...prev, goal: id }))}
            className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-all duration-300 ${
              profile.goal === id
                ? 'bg-primary-600 text-white border-primary-500 shadow-md shadow-primary-600/10'
                : 'bg-white/[0.02] text-white/50 border-white/[0.06] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

function buildLocalInsights(profile) {
  const sleepScore = clampScore((profile.sleepHours / 8) * 100 - Math.max(profile.stress - 6, 0) * 4)
  const studyScore = clampScore(profile.studyHours * 13 + Math.max(0, 8 - profile.examDays) * 2 - Math.max(profile.screenHours - 6, 0) * 5)
  const mentalScore = clampScore(100 - profile.stress * 8 + Math.min(profile.sleepHours, 8) * 3)
  const focusScore = clampScore(85 - Math.max(profile.screenHours - profile.studyHours, 0) * 7 - Math.max(profile.focusBlock - 60, 0) * 0.5)
  const urgency = profile.examDays <= 7 ? 'high' : profile.examDays <= 21 ? 'medium' : 'low'

  const recommendations = [
    {
      type: 'study',
      title: 'Study Plan Calibration',
      summary: `Your current plan allows about ${profile.studyHours} focused study hours per day with ${profile.examDays} days left.`,
      recommendations: [
        urgency === 'high'
          ? 'Use two revision cycles daily: one recall session and one timed practice session.'
          : 'Keep one deep-work block for hard topics and one lighter review block.',
        `Run ${Math.max(2, Math.round((profile.studyHours * 60) / profile.focusBlock))} focus blocks of ${profile.focusBlock} minutes.`,
        profile.screenHours > 6 ? 'Move entertainment apps outside study hours to protect attention.' : 'Your screen load is manageable; keep study apps separated from social apps.',
      ],
    },
    {
      type: 'sleep',
      title: 'Sleep Readiness Check',
      summary: `${profile.sleepHours} hours/night gives a sleep score of ${sleepScore}/100.`,
      recommendations: [
        profile.sleepHours < 7 ? 'Add a fixed wind-down alarm 45 minutes before bed.' : 'Maintain the same sleep and wake window through the week.',
        profile.stress >= 7 ? 'Use a 10-minute brain dump before sleep to lower rumination.' : 'Keep caffeine away from the last six hours of the day.',
      ],
    },
    {
      type: 'burnout',
      title: 'Burnout Guardrail',
      risk: profile.stress >= 8 || (profile.sleepHours < 6 && profile.examDays < 10) ? 'high' : profile.stress >= 6 ? 'medium' : 'low',
      score: clampScore(profile.stress * 10 + Math.max(0, 7 - profile.sleepHours) * 8),
      summary: `Stress is ${profile.stress}/10, with a ${urgency} academic urgency level.`,
      recommendations: [
        'Protect one non-negotiable recovery window daily.',
        profile.stress >= 7 ? 'Reduce the next study block by 10 minutes and add active recall instead of rereading.' : 'Your stress is workable; use short breaks before it rises.',
      ],
    },
    {
      type: 'diet',
      title: 'Energy Support',
      summary: 'Food timing can stabilize energy during long study sessions.',
      recommendations: [
        'Pair study blocks with water before caffeine.',
        'Use protein or fruit between blocks instead of high-sugar snacks.',
      ],
    },
  ]

  return {
    scores: {
      overall: clampScore((sleepScore + studyScore + mentalScore + focusScore) / 4),
      sleep: sleepScore,
      study: studyScore,
      fitness: clampScore(70 - Math.max(profile.screenHours - 6, 0) * 5),
      nutrition: clampScore(68 + Math.min(profile.sleepHours - 6, 2) * 6),
      mental: mentalScore,
    },
    recommendations,
  }
}

function buildActionPlan(profile, scores) {
  const blocks = Math.max(2, Math.round((profile.studyHours * 60) / profile.focusBlock))
  const pressure = profile.examDays <= 7 || profile.stress >= 8 ? 'High' : profile.examDays <= 21 || profile.stress >= 6 ? 'Medium' : 'Low'
  const priority =
    scores.sleep < 60
      ? 'Sleep recovery'
      : scores.study < 60
        ? 'Study consistency'
        : profile.screenHours > profile.studyHours + 2
          ? 'Screen control'
          : 'Maintain rhythm'

  return [
    {
      label: 'Top Priority',
      value: priority,
      detail: priority === 'Sleep recovery' ? 'Fix bedtime first; focus will improve faster.' : "Use this as today's primary focus.",
    },
    {
      label: 'Today Plan',
      value: `${blocks} focus blocks`,
      detail: `${profile.focusBlock} minutes each, with active recall at the end.`,
    },
    {
      label: 'Pressure',
      value: pressure,
      detail: `${profile.examDays} days to exams and stress ${profile.stress}/10.`,
    },
  ]
}

export default function AIInsights() {
  const [refreshing, setRefreshing] = useState(false)
  const [insights, setInsights] = useState([])
  const [goalSuggestions, setGoalSuggestions] = useState([])
  const [weeklyScore, setWeeklyScore] = useState(DEFAULT_WEEKLY_SCORE)
  const [profile, setProfile] = useState(DEFAULT_PROFILE)
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('study')
  const [selectedCoach, setSelectedCoach] = useState('athena')
  
  // Real-time server connection diagnostics
  const [isServiceOnline, setIsServiceOnline] = useState(false)
  const [checkingService, setCheckingService] = useState(false)

  const localModel = useMemo(() => buildLocalInsights(profile), [profile])
  const actionPlan = useMemo(() => buildActionPlan(profile, localModel.scores), [profile, localModel])

  const verifyAIService = async () => {
    setCheckingService(true)
    try {
      // Test the health endpoint or a simple call
      const res = await aiService.getInsights()
      if (res && !res.error) {
        setIsServiceOnline(true)
      } else {
        setIsServiceOnline(false)
      }
    } catch {
      setIsServiceOnline(false)
    } finally {
      setCheckingService(false)
    }
  }

  const fetchInsights = async () => {
    try {
      const [data, suggestionsRes] = await Promise.all([
        aiService.getInsights(), 
        aiService.getGoalSuggestions()
      ])

      if (data && !data.error) {
        setIsServiceOnline(true)
        setWeeklyScore({
          overall: data.wellness_score || localModel.scores.overall,
          sleep: data.scores?.sleep || localModel.scores.sleep,
          study: data.scores?.study || localModel.scores.study,
          fitness: data.scores?.fitness || localModel.scores.fitness,
          nutrition: data.scores?.nutrition || localModel.scores.nutrition,
          mental: data.scores?.mood || localModel.scores.mental,
        })

        const dynamicInsights = []
        if (data.burnout) {
          dynamicInsights.push({
            type: 'burnout',
            title: 'Burnout Risk Assessment',
            risk: data.burnout.risk,
            score: data.burnout.score,
            summary: data.burnout.factors?.join('. ') || 'No critical factors detected.',
            recommendations: data.burnout.advice || [],
          })
        }
        if (data.sleep) {
          dynamicInsights.push({
            type: 'sleep',
            title: 'Circadian Sleep Analysis',
            summary: `Consistency: ${data.sleep.consistency}. Current sleep debt is ${data.sleep.sleep_debt} hours.`,
            recommendations: data.sleep.recommendations || [],
          })
        }
        if (data.productivity) {
          dynamicInsights.push({
            type: 'study',
            title: 'Productivity Optimization',
            score: data.productivity.predicted_productivity,
            potential: data.productivity.improvement_potential,
            summary: `Your predicted focus effectiveness index is ${data.productivity.predicted_productivity}/100.`,
            recommendations: [
              `Improvement potential: +${data.productivity.improvement_potential} points`,
              'Schedule intensive study slots in high-energy hours.',
              'Close tabs unrelated to the current task.',
            ],
          })
        }
        setInsights(dynamicInsights.length > 0 ? dynamicInsights : localModel.recommendations)
      } else {
        setIsServiceOnline(false)
        setWeeklyScore(localModel.scores)
        setInsights(localModel.recommendations)
      }

      if (suggestionsRes && !suggestionsRes.error) {
        setGoalSuggestions(suggestionsRes.suggestions || [])
      } else {
        setGoalSuggestions(buildFallbackSuggestions(localModel.scores, profile))
      }
    } catch (error) {
      console.error('Failed to fetch insights:', error)
      setIsServiceOnline(false)
      setWeeklyScore(localModel.scores)
      setInsights(localModel.recommendations)
      setGoalSuggestions(buildFallbackSuggestions(localModel.scores, profile))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Backup suggestion builder when backend suggestion service is offline
  const buildFallbackSuggestions = (scores, prof) => {
    const list = []
    if (scores.sleep < 70) {
      list.push({ title: 'Sleep 7+ hours nightly', category: 'Sleep', priority: 'high', why: `Averaging only ${prof.sleepHours}h` })
    }
    if (prof.screenHours > 6) {
      list.push({ title: 'Limit social media to 1h/day', category: 'Mental', priority: 'medium', why: `Current screen time is ${prof.screenHours}h` })
    }
    if (scores.study < 60) {
      list.push({ title: 'Complete study target daily', category: 'Study', priority: 'high', why: `Study tuner set at ${prof.studyHours}h` })
    }
    if (scores.fitness < 70) {
      list.push({ title: 'Add a 15-min walk reset', category: 'Fitness', priority: 'low', why: 'Improve physical activity baseline' })
    }
    return list
  }

  useEffect(() => {
    verifyAIService()
    fetchInsights()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Live updates when Tuner values shift (merging fallback models gracefully)
  useEffect(() => {
    if (!isServiceOnline) {
      setWeeklyScore(localModel.scores)
      setInsights(localModel.recommendations)
      setGoalSuggestions(buildFallbackSuggestions(localModel.scores, profile))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localModel, isServiceOnline])

  const refresh = async () => {
    setRefreshing(true)
    await verifyAIService()
    await fetchInsights()
    toast.success('AI engine diagnostics updated')
  }

  const handleAdoptGoal = async (suggestion) => {
    try {
      const targetDate = new Date()
      targetDate.setDate(targetDate.getDate() + 7)
      const targetDateStr = targetDate.toISOString().split('T')[0]

      await goalsService.create({
        title: suggestion.title,
        category: suggestion.category || 'Study',
        priority: suggestion.priority || 'medium',
        target_date: targetDateStr,
      })

      toast.success(`Adopted goal: "${suggestion.title}" 🎯`)
      setGoalSuggestions((prev) => prev.filter((g) => g.title !== suggestion.title))
    } catch {
      toast.error('Failed to create goal')
    }
  }

  const filteredInsights = insights.filter((i) => i.type === activeCategory)

  if (loading) {
    return (
      <div className="space-y-6 flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6 relative z-10">
      {/* Top Header section */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="section-title flex items-center gap-2.5">
            <Sparkles size={22} className="text-purple-400 animate-pulse" /> 
            AI Insights Engine
          </h2>
          <p className="section-subtitle">Adaptive ML models and specialized coaching customized to your lifestyle.</p>
        </div>

        {/* Diagnostics & Connection badge */}
        <div className="flex items-center gap-3">
          <button 
            onClick={verifyAIService}
            disabled={checkingService}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold bg-white/[0.02] border border-white/[0.06] rounded-xl hover:bg-white/[0.04] transition-all text-white/60 hover:text-white"
            title="Check connection to Python microservice"
          >
            {checkingService ? (
              <RefreshCw size={11} className="animate-spin text-cyan-400" />
            ) : (
              <div className={`w-1.5 h-1.5 rounded-full ${isServiceOnline ? 'bg-green-400 shadow-md shadow-green-400/50' : 'bg-amber-400 animate-pulse'}`} />
            )}
            {isServiceOnline ? 'Service: Active ML' : 'Service: Local Engine'}
          </button>

          <button onClick={refresh} disabled={refreshing} className="btn-secondary text-xs py-2 px-3.5 gap-2">
            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? 'Analyzing logs...' : 'Re-analyze'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main interactive widgets */}
        <div className="lg:col-span-2 space-y-6">
          <InsightTuner profile={profile} setProfile={setProfile} />

          {/* Glowing priority indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {actionPlan.map((item) => {
              const isUrgent = item.value === 'High' || item.value === 'Sleep recovery'
              return (
                <div 
                  key={item.label} 
                  className={`glass-card p-4 transition-all duration-300 relative overflow-hidden ${
                    isUrgent ? 'border-amber-500/20 bg-gradient-to-br from-amber-500/[0.04] to-transparent' : 'border-white/[0.08]'
                  }`}
                >
                  {isUrgent && (
                    <div className="absolute top-0 right-0 w-12 h-12 bg-amber-400/[0.03] rounded-bl-full flex items-center justify-center pointer-events-none">
                      <AlertTriangle size={12} className="text-amber-400/20 -mt-2 -mr-2" />
                    </div>
                  )}
                  <div className="text-white/40 text-[10px] uppercase font-bold tracking-wider">{item.label}</div>
                  <div className={`text-sm font-display font-bold mt-1.5 flex items-center gap-1.5 ${isUrgent ? 'text-amber-400' : 'text-white'}`}>
                    {item.value}
                    {isUrgent && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />}
                  </div>
                  <p className="text-white/50 text-[11px] mt-2 leading-normal">{item.detail}</p>
                </div>
              )
            })}
          </div>

          {/* Premium Radial Wellness Meter card */}
          <div className="glass-card p-5 bg-gradient-to-br from-primary-600/[0.08] via-purple-600/[0.03] to-transparent border-white/[0.08]">
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
              <div>
                <h3 className="text-white font-display font-semibold text-sm">Weekly Wellness Index</h3>
                <p className="text-white/40 text-[11px]">Blends service logs with the tuner parameters.</p>
              </div>
              <div className="flex items-center gap-2.5 bg-white/[0.02] border border-white/[0.06] py-1 px-3 rounded-xl">
                <span className="text-[10px] text-white/30 tracking-wider uppercase font-semibold">Wellness Score</span>
                <span className="text-2xl font-display font-bold text-gradient-blue">{weeklyScore.overall}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
              {Object.entries(weeklyScore)
                .filter(([k]) => k !== 'overall')
                .map(([key, val]) => (
                  <RadialProgress
                    key={key}
                    value={val}
                    size={64}
                    color={val >= 70 ? '#22c55e' : val >= 50 ? '#f97316' : '#ef4444'}
                    label={key}
                  />
                ))}
            </div>
          </div>

          {/* Recommendations Tab Grid */}
          <div className="space-y-4">
            <div className="flex bg-white/[0.02] p-1 rounded-xl border border-white/[0.06] overflow-x-auto custom-scrollbar">
              {[
                { id: 'study', label: 'Study', icon: Compass },
                { id: 'sleep', label: 'Sleep', icon: Moon },
                { id: 'diet', label: 'Diet', icon: Coffee },
                { id: 'burnout', label: 'Burnout', icon: Heart },
              ].map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-all duration-300 flex items-center gap-2 flex-shrink-0 ${
                      activeCategory === tab.id 
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/10' 
                        : 'text-white/40 hover:text-white'
                    }`}
                  >
                    <Icon size={12} /> {tab.label}
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {filteredInsights.length === 0 ? (
                  <div className="glass-card p-6 text-center text-white/40 text-xs border-dashed border-white/[0.06]">
                    No active issues detected in this category. Adjust the tuner variables to analyze new outcomes.
                  </div>
                ) : (
                  filteredInsights.map((insight, i) => (
                    <div key={`${insight.type}-${i}`} className="glass-card p-5 space-y-4 border-white/[0.08]">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center flex-shrink-0">
                            <Brain size={16} className="text-purple-400" />
                          </div>
                          <div>
                            <h4 className="text-white font-semibold text-sm leading-none">{insight.title}</h4>
                            {insight.risk && (
                              <span className={`text-[10px] font-bold ${getBurnoutColor(insight.risk)} block mt-1`}>
                                Risk Level: {insight.risk.toUpperCase()} ({insight.score}/100)
                              </span>
                            )}
                          </div>
                        </div>
                        <ShieldCheck size={18} className="text-green-400 flex-shrink-0" />
                      </div>

                      <div className="bg-white/[0.01] border border-white/[0.04] p-3.5 rounded-xl text-white/60 text-xs leading-relaxed">
                        {insight.summary}
                      </div>

                      <div className="space-y-2">
                        <span className="text-white/40 text-[9px] uppercase font-bold tracking-wider">Coach recommendations</span>
                        <div className="grid grid-cols-1 gap-2">
                          {(insight.recommendations || []).map((r, j) => (
                            <div key={j} className="flex items-start justify-between gap-3 p-2.5 rounded-xl bg-white/[0.01] border border-white/[0.03] hover:bg-white/[0.02] transition-colors group">
                              <div className="flex items-start gap-2.5">
                                <Sparkle size={11} className="text-purple-400 mt-1 flex-shrink-0" />
                                <p className="text-white/70 text-xs">{r}</p>
                              </div>
                              
                              {/* Quick Adopt Goal Button directly on recommendation items */}
                              <button
                                onClick={() => handleAdoptGoal({ title: r, category: activeCategory.toUpperCase(), priority: 'medium' })}
                                className="opacity-0 group-hover:opacity-100 flex-shrink-0 px-2 py-0.5 rounded bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-white/50 hover:text-white text-[9px] font-semibold transition-all flex items-center gap-1 active:scale-95"
                                title="Adopt as goal"
                              >
                                <Plus size={8} /> Adopt
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Coach chatbot column */}
        <div className="space-y-6">
          
          {/* Coach personality selector card */}
          <div className="glass-card p-4 border-white/[0.08] bg-gradient-to-b from-white/[0.01] to-transparent">
            <h3 className="text-white font-display font-semibold text-xs mb-3 flex items-center gap-1.5">
              <Sparkles size={13} className="text-purple-400 animate-spin" />
              Choose AI Coach Personality
            </h3>
            <div className="flex flex-col gap-2">
              {Object.values(COACH_PROFILES).map((coach) => {
                const CoachIconComp = coach.icon
                const isSelected = selectedCoach === coach.id
                return (
                  <button
                    key={coach.id}
                    onClick={() => setSelectedCoach(coach.id)}
                    className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all duration-300 ${
                      isSelected
                        ? `border-${coach.color} bg-white/[0.03] shadow-md shadow-${coach.color}/5`
                        : 'bg-white/[0.01] border-white/[0.04] opacity-55 hover:opacity-100 hover:bg-white/[0.03]'
                    }`}
                    style={isSelected ? { borderColor: `${coach.color}50` } : {}}
                  >
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: coach.bg, border: `1px solid ${coach.color}20` }}
                    >
                      <CoachIconComp size={15} style={{ color: coach.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-white text-xs font-semibold truncate">{coach.name}</p>
                        <span className="text-[8px] opacity-60 font-semibold uppercase font-mono tracking-wide" style={{ color: coach.color }}>
                          {coach.badge}
                        </span>
                      </div>
                      <p className="text-white/40 text-[9px] truncate mt-0.5">{coach.desc}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <ChatBot 
            profile={profile} 
            selectedCoach={selectedCoach} 
          />

          <div className="glass-card p-4 border-white/[0.08]">
            <h3 className="text-white font-display font-semibold mb-3 flex items-center gap-1.5 text-xs">
              <BookOpen size={13} className="text-cyan-300" /> Focus Strategy Recipe
            </h3>
            <div className="space-y-2 text-[11px] text-white/50 leading-relaxed">
              <p className="flex items-start gap-1.5">
                <Info size={11} className="text-cyan-400 mt-0.5 flex-shrink-0" />
                <span>Run {Math.max(2, Math.round((profile.studyHours * 60) / profile.focusBlock))} active blocks daily.</span>
              </p>
              <p className="flex items-start gap-1.5">
                <Info size={11} className="text-cyan-400 mt-0.5 flex-shrink-0" />
                <span>Focus interval: {profile.focusBlock}m with systematic breaks.</span>
              </p>
              <p className="flex items-start gap-1.5">
                <Info size={11} className="text-cyan-400 mt-0.5 flex-shrink-0" />
                <span>Primary focus area: {goalLabels[profile.goal]}.</span>
              </p>
            </div>
          </div>

          {goalSuggestions.length > 0 && (
            <div className="glass-card p-4 border-white/[0.08]">
              <h3 className="text-white font-display font-semibold mb-3 flex items-center gap-1.5 text-xs">
                <Target size={13} className="text-purple-400" /> AI Dynamic Goals
              </h3>
              <div className="space-y-2.5">
                {goalSuggestions.slice(0, 3).map((suggestion, i) => (
                  <div key={`${suggestion.title}-${i}`} className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] transition-all flex flex-col gap-2 group">
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <h4 className="text-white font-medium text-xs leading-snug">{suggestion.title}</h4>
                        <p className="text-white/40 text-[9px] mt-0.5">Context: {suggestion.why}</p>
                      </div>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[8px] uppercase font-bold tracking-wider ${
                          suggestion.priority === 'high' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'
                        }`}
                      >
                        {suggestion.priority}
                      </span>
                    </div>
                    <button 
                      onClick={() => handleAdoptGoal(suggestion)} 
                      className="btn-primary py-1 px-2.5 text-[9px] self-end justify-center flex items-center gap-1 font-bold shadow-none w-22 h-7"
                    >
                      <Plus size={9} /> Adopt
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
