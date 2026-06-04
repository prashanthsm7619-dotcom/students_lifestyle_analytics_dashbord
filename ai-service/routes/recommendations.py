# ai-service/routes/recommendations.py
"""Recommendation endpoints — study, diet, focus, goals, timetable."""

from fastapi import APIRouter
from pydantic import BaseModel
from utils.preprocess import build_summary
from utils.helpers import safe_avg, extract_metric

router = APIRouter(tags=["Recommendations"])


class ContextPayload(BaseModel):
    lifestyle: list[dict] = []
    sleep: list[dict] = []
    study: list[dict] = []


class TimetablePayload(BaseModel):
    subjects: list[str] = []
    free_slots: list[dict] = []
    exam_dates: list[dict] = []
    preferences: dict = {}
    context: dict = {}


# ── Study Recommendations ─────────────────────────────────────────────────────
@router.post("/recommendations/study")
async def study_recommendations(payload: ContextPayload) -> dict:
    context = payload.model_dump()
    summary = build_summary(context)
    study   = context.get("study", [])

    # Find best study day from history
    by_day: dict[str, list] = {}
    for r in study:
        day = r.get("date", "")[-3:]  # rough day key
        by_day.setdefault(day, []).append(r.get("hours", 0))
    best_day = max(by_day, key=lambda d: safe_avg(by_day[d])) if by_day else "Monday"

    recs = []
    if summary["avg_study"] < 4:
        recs.append("You're studying less than 4h/day. Gradually increase by 30 min each day.")
    if summary["avg_focus"] < 6:
        recs.append("Your focus score is low. Try the Pomodoro method: 25 min work + 5 min break.")
    if summary["avg_sleep"] < 7:
        recs.append("Insufficient sleep reduces memory retention. Prioritise 7-8h sleep on exam nights.")

    recs += [
        "Schedule your hardest subject in your most productive morning window.",
        "Review notes within 24 hours of each lecture to boost long-term retention.",
        "Use active recall — close your notes and write what you remember.",
        "Study in the same place daily — location cues prime your brain to focus.",
    ]

    return {
        "recommendations":   recs,
        "avg_study_hours":   summary["avg_study"],
        "avg_focus":         summary["avg_focus"],
        "best_study_day":    best_day,
        "optimal_window":    "9:00 AM – 12:00 PM" if summary["avg_sleep"] >= 7 else "10:00 AM – 1:00 PM",
        "daily_target":      6 if summary["avg_study"] < 6 else round(summary["avg_study"] + 0.5, 1),
    }


# ── Diet Recommendations ──────────────────────────────────────────────────────
@router.post("/recommendations/diet")
async def diet_recommendations(payload: ContextPayload) -> dict:
    context = payload.model_dump()
    summary = build_summary(context)

    recs = []
    if summary["avg_water"] < 2000:
        recs.append(f"Drink more water — you average {summary['avg_water']:.0f}ml, aim for 2500ml.")
    if summary["avg_calories"] < 1800:
        recs.append("You may be under-eating. Ensure enough calories to fuel studying and activity.")
    elif summary["avg_calories"] > 2800:
        recs.append("Calorie intake is high. Focus on nutrient-dense foods over processed snacks.")

    recs += [
        "Eat a high-protein breakfast (eggs, Greek yogurt) to sustain morning focus.",
        "Snack on nuts and fruit instead of chips or biscuits.",
        "Avoid heavy meals right before study — they cause afternoon slumps.",
        "Include iron-rich foods (spinach, legumes) to prevent fatigue.",
        "Add Omega-3 sources (walnuts, flaxseeds) for brain health.",
    ]

    return {
        "recommendations":  recs,
        "avg_water_ml":     summary["avg_water"],
        "avg_calories":     summary["avg_calories"],
        "water_goal_ml":    2500,
        "calorie_goal":     2200,
        "meal_plan_tip":    "Prep meals on Sunday to avoid unhealthy weekday choices.",
    }


# ── Focus Recommendations ─────────────────────────────────────────────────────
@router.post("/recommendations/focus")
async def focus_recommendations(payload: ContextPayload) -> dict:
    context = payload.model_dump()
    summary = build_summary(context)

    recs = [
        "Use the Pomodoro Technique: 25 min deep work → 5 min break.",
        "Put your phone in a different room during study sessions.",
        "Use noise-cancelling headphones or lo-fi music (no lyrics).",
        "Keep a running 'distraction notepad' for thoughts that pop up mid-session.",
        "Start each session by writing 3 specific goals for that block.",
    ]

    if summary["avg_sleep"] < 7:
        recs.insert(0, "Sleep is the #1 focus booster. Fix your sleep first.")
    if summary["avg_social"] >= 120:
        recs.insert(0, f"Social media ({summary['avg_social']:.0f} min/day) is fragmenting attention. Use app timers.")
    if summary["avg_stress"] >= 4:
        recs.insert(0, "High stress impairs working memory. 5-min breathing exercises help immediately.")

    return {
        "recommendations":      recs,
        "current_focus_score":  summary["avg_focus"],
        "current_social_mins":  summary["avg_social"],
        "focus_blockers":       _focus_blockers(summary),
        "deep_work_target_mins": 90,
    }


def _focus_blockers(s: dict) -> list[str]:
    blockers = []
    if s["avg_sleep"]  < 7:     blockers.append("Sleep deprivation")
    if s["avg_social"] >= 120:  blockers.append("Excessive social media")
    if s["avg_stress"] >= 4:    blockers.append("High stress/anxiety")
    if s["avg_water"]  < 1500:  blockers.append("Dehydration")
    return blockers or ["No major blockers detected"]


# ── Smart Goal Suggestions ────────────────────────────────────────────────────
@router.post("/goal-suggestions")
async def goal_suggestions(payload: ContextPayload) -> dict:
    context = payload.model_dump()
    summary = build_summary(context)

    suggestions = []
    if summary["avg_sleep"] < 7:
        suggestions.append({"title": "Sleep 7+ hours nightly", "category": "Sleep", "priority": "high", "why": "Currently averaging only {:.1f}h".format(summary["avg_sleep"])})
    if summary["avg_steps"] < 8000:
        suggestions.append({"title": "Walk 10,000 steps daily", "category": "Fitness", "priority": "medium", "why": "Currently at {:.0f} steps/day".format(summary["avg_steps"])})
    if summary["avg_water"] < 2000:
        suggestions.append({"title": "Drink 2500ml water daily", "category": "Diet", "priority": "medium", "why": "Currently averaging {:.0f}ml".format(summary["avg_water"])})
    if summary["avg_study"] < 5:
        suggestions.append({"title": "Study 5 hours daily", "category": "Study", "priority": "high", "why": "Currently averaging {:.1f}h".format(summary["avg_study"])})
    if summary["avg_social"] >= 180:
        suggestions.append({"title": "Limit social media to 1h/day", "category": "Mental Health", "priority": "medium", "why": "Currently at {:.1f}h/day".format(summary["avg_social"] / 60)})

    return {"suggestions": suggestions[:5], "total": len(suggestions)}


# ── Timetable Generator ───────────────────────────────────────────────────────
@router.post("/timetable")
async def generate_timetable(payload: TimetablePayload) -> dict:
    subjects = payload.subjects or ["Math", "Science", "English", "History"]
    context  = payload.context
    summary  = build_summary(context) if context else {}
    peak_hour = "09:00" if summary.get("avg_sleep", 7) >= 7 else "10:00"

    timetable = {}
    days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

    for i, day in enumerate(days):
        if day == "Sunday":
            timetable[day] = [{"time": "09:00–11:00", "subject": "Revision / Rest", "type": "light"}]
        else:
            slots = []
            for j, subj in enumerate(subjects[:3]):
                start_h = 9 + j * 2
                slots.append({
                    "time":    f"{start_h:02d}:00–{start_h+1:02d}:30",
                    "subject": subjects[(i + j) % len(subjects)],
                    "type":    "deep_work" if start_h < 12 else "review",
                })
            slots.append({"time": "18:00–18:30", "subject": "Exercise / Walk", "type": "break"})
            timetable[day] = slots

    return {
        "timetable":     timetable,
        "peak_hours":    f"{peak_hour} – 12:00",
        "daily_target":  "5–7 study hours",
        "tips": [
            "Hardest subjects in morning peak hours",
            "Short 5-min breaks every 25 minutes",
            "Review each subject within 24 hours",
        ],
    }
