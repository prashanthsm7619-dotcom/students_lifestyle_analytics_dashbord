# ai-service/app.py
"""
Students Lifestyle Analytics — Python AI Service
FastAPI microservice that provides ML-powered insights to the Laravel backend.
"""

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional
import os
from dotenv import load_dotenv

from routes.analytics    import router as analytics_router
from routes.recommendations import router as recommendations_router
from routes.predictions  import router as predictions_router
from routes.chatbot      import router as chatbot_router

load_dotenv()

# ── App setup ────────────────────────────────────────────────────────────────
app = FastAPI(
    title="StudentsLifeDash AI Service",
    description="ML-powered analytics and insights for student lifestyle",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        os.getenv("ALLOWED_ORIGINS", "http://localhost:8000"),
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ──────────────────────────────────────────────────────────────────
app.include_router(analytics_router,       prefix="/api")
app.include_router(recommendations_router, prefix="/api")
app.include_router(predictions_router,     prefix="/api")
app.include_router(chatbot_router,         prefix="/api")

# ── Health check ─────────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok", "service": "StudentsLifeDash AI", "version": "1.0.0"}

@app.get("/")
async def root():
    return {"message": "StudentsLifeDash AI Service is running 🤖"}
