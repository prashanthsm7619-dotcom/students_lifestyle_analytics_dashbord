# ai-service/routes/predictions.py
"""Prediction endpoints."""

from fastapi import APIRouter
from pydantic import BaseModel
from utils.predictor import predict_productivity
from utils.preprocess import build_summary

router = APIRouter(tags=["Predictions"])


class ContextPayload(BaseModel):
    lifestyle: list[dict] = []
    sleep: list[dict] = []
    study: list[dict] = []


@router.post("/predict/productivity")
async def productivity_prediction(payload: ContextPayload) -> dict:
    return predict_productivity(payload.model_dump())


@router.post("/predict/mood")
async def mood_prediction(payload: ContextPayload) -> dict:
    context = payload.model_dump()
    summary = build_summary(context)
    avg_mood = summary["avg_mood"]

    predicted_tomorrow = avg_mood
    if summary["avg_sleep"] >= 8:   predicted_tomorrow += 0.5
    if summary["avg_sleep"] < 6:    predicted_tomorrow -= 1.0
    if summary["avg_stress"] >= 4:  predicted_tomorrow -= 0.8
    if summary["avg_steps"] >= 8000: predicted_tomorrow += 0.3
    predicted_tomorrow = round(min(10, max(1, predicted_tomorrow)), 1)

    return {
        "predicted_mood":   predicted_tomorrow,
        "current_avg":      avg_mood,
        "mood_label":       "Great" if predicted_tomorrow >= 7 else "Okay" if predicted_tomorrow >= 5 else "Low",
        "key_driver":       "Sleep quality" if summary["avg_sleep"] < 7 else "Stress level" if summary["avg_stress"] >= 4 else "Overall balance",
    }
