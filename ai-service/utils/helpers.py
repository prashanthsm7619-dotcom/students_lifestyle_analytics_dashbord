# ai-service/utils/helpers.py
"""Shared helper utilities for the AI service."""

from typing import Any
import statistics


def safe_avg(values: list, default: float = 0.0) -> float:
    """Return the mean of a list, or default if empty."""
    filtered = [v for v in values if v is not None]
    return round(statistics.mean(filtered), 2) if filtered else default


def clamp(value: float, min_val: float, max_val: float) -> float:
    return max(min_val, min(max_val, value))


def score_to_risk(score: float) -> str:
    """Convert a 0-100 burnout score to a risk label."""
    if score >= 75:
        return "critical"
    if score >= 55:
        return "high"
    if score >= 35:
        return "medium"
    return "low"


def sleep_quality_label(hours: float) -> str:
    if hours >= 8:
        return "Optimal"
    if hours >= 7:
        return "Good"
    if hours >= 6:
        return "Fair"
    return "Poor"


def extract_metric(records: list[dict], key: str) -> list[float]:
    """Pull a numeric key out of a list of record dicts, converting to float and ignoring None."""
    res = []
    for r in records:
        val = r.get(key)
        if val is not None:
            try:
                res.append(float(val))
            except (ValueError, TypeError):
                pass
    return res

