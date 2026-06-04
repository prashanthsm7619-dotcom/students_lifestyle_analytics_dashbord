# ai-service/routes/analytics.py
"""Analytics endpoints — insights and burnout detection."""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import Any
from utils.predictor import predict_burnout, predict_productivity, analyze_sleep
from utils.preprocess import build_summary

router = APIRouter(tags=["Analytics"])


class ContextPayload(BaseModel):
    lifestyle: list[dict] = []
    sleep: list[dict] = []
    study: list[dict] = []


@router.post("/insights")
async def get_insights(payload: ContextPayload) -> dict:
    """
    Return comprehensive lifestyle insights for the student.
    Combines burnout detection, productivity prediction, sleep analysis,
    and a holistic wellness score.
    """
    context = payload.model_dump()
    summary = build_summary(context)

    burnout     = predict_burnout(context)
    productivity = predict_productivity(context)
    sleep_ana   = analyze_sleep(context)

    # Compute wellness score (0-100)
    sleep_score   = min(100, (summary["avg_sleep"]       / 8)   * 100)
    study_score   = min(100, (summary["avg_study"]       / 6)   * 100)
    mood_score    = (summary["avg_mood"]                 / 10)  * 100
    fitness_score = min(100, (summary["avg_steps"]       / 10000) * 100)
    nutrition_score = min(100, (summary["avg_water"]     / 2500) * 100)
    wellness_overall = round(
        (sleep_score * 0.25 + study_score * 0.20 + mood_score * 0.20
         + fitness_score * 0.20 + nutrition_score * 0.15), 1
    )

    return {
        "wellness_score":  wellness_overall,
        "burnout":         burnout,
        "productivity":    productivity,
        "sleep":           sleep_ana,
        "scores": {
            "sleep":       round(sleep_score, 1),
            "study":       round(study_score, 1),
            "mood":        round(mood_score, 1),
            "fitness":     round(fitness_score, 1),
            "nutrition":   round(nutrition_score, 1),
        },
        "summary":         summary,
    }


@router.post("/burnout")
async def burnout_risk(payload: ContextPayload) -> dict:
    """Dedicated burnout-risk endpoint."""
    return predict_burnout(payload.model_dump())


@router.post("/sleep-analysis")
async def sleep_analysis(payload: ContextPayload) -> dict:
    """Deep sleep pattern analysis."""
    return analyze_sleep(payload.model_dump())


@router.post("/performance")
async def performance_prediction(payload: ContextPayload) -> dict:
    """Academic performance prediction based on lifestyle metrics."""
    context     = payload.model_dump()
    summary     = build_summary(context)
    productivity = predict_productivity(context)

    # Simplified heuristic model for academic performance
    base_gpa = 3.0
    if summary["avg_study"]   >= 6:  base_gpa += 0.4
    if summary["avg_sleep"]   >= 7.5: base_gpa += 0.2
    if summary["avg_focus"]   >= 8:  base_gpa += 0.2
    if summary["avg_stress"]  >= 4:  base_gpa -= 0.3
    if summary["avg_mood"]    >= 8:  base_gpa += 0.1
    predicted_gpa = round(min(4.0, max(1.0, base_gpa)), 2)

    return {
        "predicted_gpa":      predicted_gpa,
        "performance_label":  "Excellent" if predicted_gpa >= 3.7
                              else "Good" if predicted_gpa >= 3.0
                              else "Average" if predicted_gpa >= 2.0
                              else "Needs Improvement",
        "key_factors": [
            f"Study consistency: {summary['avg_study']}h/day",
            f"Sleep quality: {summary['avg_sleep']}h avg",
            f"Focus level: {summary['avg_focus']}/10",
        ],
        "improvement_tips": [
            "Study the hardest subjects during your peak hours (9-11 AM)",
            "Review notes within 24 hours of each class",
            "Use active recall instead of passive re-reading",
        ],
    }
