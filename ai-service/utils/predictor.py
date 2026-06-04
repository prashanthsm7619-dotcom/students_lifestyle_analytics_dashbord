# ai-service/utils/predictor.py
"""
Rule-based and ML-based predictor utilities.
ML models are loaded lazily from disk; rule-based fallback is always available.
"""

import os
import joblib
import numpy as np
from utils.helpers import safe_avg, score_to_risk, clamp, extract_metric
from utils.preprocess import build_feature_vector, build_summary


MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "models")


def _load_model(name: str):
    path = os.path.join(MODEL_DIR, name)
    if os.path.exists(path):
        return joblib.load(path)
    return None


# ── Burnout Detection ─────────────────────────────────────────────────────────
def predict_burnout(context: dict) -> dict:
    """
    Returns burnout risk score (0-100) and label.
    Uses the ML model if available, else a rule-based heuristic.
    """
    summary = build_summary(context)

    model = _load_model("burnout_model.pkl")
    if model:
        features = build_feature_vector(context)
        score = float(model.predict_proba(features)[0][1]) * 100
    else:
        # Rule-based heuristic
        score = 0.0
        if summary["avg_sleep"]   < 6:   score += 30
        elif summary["avg_sleep"] < 7:   score += 15
        if summary["avg_stress"]  >= 4:  score += 25
        elif summary["avg_stress"] >= 3: score += 12
        if summary["avg_study"]   >= 8:  score += 20
        elif summary["avg_study"] >= 6:  score += 8
        if summary["avg_mood"]    <= 4:  score += 15
        if summary["avg_social"]  >= 180: score += 10
        score = clamp(score, 0, 100)

    risk  = score_to_risk(score)
    factors = _burnout_factors(summary)

    return {
        "score":       round(score, 1),
        "risk":        risk,
        "factors":     factors,
        "summary":     summary,
        "advice":      _burnout_advice(risk),
    }


def _burnout_factors(s: dict) -> list[str]:
    factors = []
    if s["avg_sleep"]  < 6.5: factors.append(f"Sleep deficit (avg {s['avg_sleep']}h vs 8h target)")
    if s["avg_stress"] >= 4:  factors.append(f"High stress level ({s['avg_stress']}/5)")
    if s["avg_study"]  >= 8:  factors.append(f"Overloaded study schedule ({s['avg_study']}h/day)")
    if s["avg_mood"]   <= 5:  factors.append(f"Below-average mood ({s['avg_mood']}/10)")
    if s["avg_social"] >= 180: factors.append(f"High social media use ({s['avg_social']/60:.1f}h/day)")
    if s["avg_steps"]  < 4000: factors.append("Low physical activity")
    return factors or ["No major risk factors detected"]


def _burnout_advice(risk: str) -> list[str]:
    if risk in ("high", "critical"):
        return [
            "Take at least one full rest day this week",
            "Reduce study sessions to max 6 hours/day",
            "Aim for 8 hours sleep every night this week",
            "Consider talking to a counsellor or mentor",
            "Limit social media to 45 minutes daily",
        ]
    if risk == "medium":
        return [
            "Add 10-min breaks every 90 minutes of study",
            "Maintain consistent sleep timing (±30 min)",
            "Daily 20-min exercise for stress relief",
            "Track mood daily to spot patterns early",
        ]
    return [
        "You're on a healthy track — keep it up!",
        "Continue your current sleep and study balance",
        "Celebrate small wins to stay motivated",
    ]


# ── Productivity Prediction ───────────────────────────────────────────────────
def predict_productivity(context: dict) -> dict:
    summary = build_summary(context)
    model   = _load_model("productivity_model.pkl")

    if model:
        features = build_feature_vector(context)
        predicted = float(model.predict(features)[0])
    else:
        # Heuristic
        base = 50.0
        if summary["avg_sleep"]       >= 8: base += 15
        elif summary["avg_sleep"]      >= 7: base += 8
        if summary["avg_focus"]        >= 8: base += 10
        if summary["avg_stress"]       <= 2: base += 10
        elif summary["avg_stress"]     >= 4: base -= 15
        if summary["avg_exercise_minutes"] >= 30: base += 8
        predicted = clamp(base, 0, 100)

    return {
        "predicted_productivity": round(predicted, 1),
        "current_avg":            summary["avg_productivity"],
        "improvement_potential":  round(max(0, 90 - predicted), 1),
    }


# ── Sleep Analysis ────────────────────────────────────────────────────────────
def analyze_sleep(context: dict) -> dict:
    sleep   = context.get("sleep", [])
    summary = build_summary(context)

    hours_list = extract_metric(sleep, "sleep_hours")
    avg        = summary["avg_sleep"]
    variance   = float(np.std(hours_list)) if hours_list else 0

    consistency = "consistent" if variance < 0.8 else "irregular"
    debt        = max(0, round((8 - avg) * len(hours_list), 1))

    return {
        "avg_hours":   avg,
        "variance":    round(variance, 2),
        "consistency": consistency,
        "sleep_debt":  debt,
        "quality_avg": summary["avg_quality"],
        "recommendations": _sleep_recommendations(avg, variance, summary["avg_stress"]),
    }


def _sleep_recommendations(avg: float, variance: float, stress: float) -> list[str]:
    recs = []
    if avg < 7:
        recs.append(f"Aim for 7-9 hours — you're averaging {avg}h")
    if variance > 1.0:
        recs.append("Your sleep timing is irregular — fix a consistent bedtime")
    if stress >= 4:
        recs.append("High stress is likely disrupting your sleep — try evening meditation")
    recs += [
        "Keep your bedroom cool (18-22°C) for better deep sleep",
        "Avoid screens 1 hour before bedtime",
    ]
    return recs
