# ai-service/utils/preprocess.py
"""Data preprocessing utilities for ML models."""

import numpy as np
from typing import Any
from utils.helpers import safe_avg, extract_metric


def build_feature_vector(context: dict) -> np.ndarray:
    """
    Convert raw lifestyle context dict into a fixed-length feature vector
    suitable for feeding into sklearn models.

    Features (14 total):
    0  avg_sleep_hours
    1  sleep_variance       (std of sleep hours)
    2  avg_sleep_quality    (1-10)
    3  avg_study_hours
    4  avg_mood             (1-10)
    5  avg_stress           (1-5)
    6  avg_focus            (1-10)
    7  avg_productivity     (0-100)
    8  avg_steps
    9  avg_exercise_minutes
    10 avg_water_ml
    11 avg_calories
    12 avg_screen_minutes
    13 avg_social_minutes
    """
    lifestyle = context.get("lifestyle", [])
    sleep     = context.get("sleep", [])
    study     = context.get("study", [])

    sleep_hours = extract_metric(sleep, "sleep_hours")
    features = [
        safe_avg(sleep_hours),
        float(np.std(sleep_hours)) if sleep_hours else 0.0,
        safe_avg(extract_metric(sleep, "quality_score")),
        safe_avg(extract_metric(study, "hours")),
        safe_avg(extract_metric(lifestyle, "mood")),
        safe_avg(extract_metric(lifestyle, "stress_level")),
        safe_avg(extract_metric(lifestyle, "focus_level")),
        safe_avg(extract_metric(lifestyle, "productivity")),
        safe_avg(extract_metric(lifestyle, "steps")),
        safe_avg(extract_metric(lifestyle, "exercise_minutes")),
        safe_avg(extract_metric(lifestyle, "water_ml")),
        safe_avg(extract_metric(lifestyle, "calories")),
        safe_avg(extract_metric(lifestyle, "screen_time_minutes")),
        safe_avg(extract_metric(lifestyle, "social_media_minutes")),
    ]
    return np.array(features, dtype=np.float32).reshape(1, -1)


def build_summary(context: dict) -> dict:
    """Build a human-readable summary dict from context."""
    lifestyle = context.get("lifestyle", [])
    sleep     = context.get("sleep", [])
    study     = context.get("study", [])

    return {
        "avg_sleep":      safe_avg(extract_metric(sleep,     "sleep_hours")),
        "avg_quality":    safe_avg(extract_metric(sleep,     "quality_score")),
        "avg_study":      safe_avg(extract_metric(study,     "hours")),
        "avg_mood":       safe_avg(extract_metric(lifestyle, "mood")),
        "avg_stress":     safe_avg(extract_metric(lifestyle, "stress_level")),
        "avg_focus":      safe_avg(extract_metric(lifestyle, "focus_level")),
        "avg_productivity": safe_avg(extract_metric(lifestyle, "productivity")),
        "avg_steps":      safe_avg(extract_metric(lifestyle, "steps")),
        "avg_water":      safe_avg(extract_metric(lifestyle, "water_ml")),
        "avg_calories":   safe_avg(extract_metric(lifestyle, "calories")),
        "avg_screen":     safe_avg(extract_metric(lifestyle, "screen_time_minutes")),
        "avg_social":     safe_avg(extract_metric(lifestyle, "social_media_minutes")),
        "days_logged":    len(lifestyle),
    }
