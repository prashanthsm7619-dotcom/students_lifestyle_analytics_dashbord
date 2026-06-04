# ai-service/routes/chatbot.py
"""
AI Chatbot endpoint.
Uses the Anthropic API when configured and a personalized rule-based fallback
when the external model is unavailable.
"""

import os
from fastapi import APIRouter
from pydantic import BaseModel
from utils.preprocess import build_summary

try:
    import anthropic
    _ANTHROPIC_AVAILABLE = True
except ImportError:
    _ANTHROPIC_AVAILABLE = False

router = APIRouter(tags=["Chatbot"])

SYSTEM_PROMPT = """You are an intelligent, empathetic AI assistant built into StudentsLifeDash,
a student lifestyle analytics platform.

Help students with study strategies, timetable planning, exam preparation,
sleep, screen time, nutrition, stress management, burnout prevention,
attendance, goals, and productivity.

Use the student's recent data and current screen inputs when they are provided.
Answer the exact question first. Be concise, practical, and specific.
Do not provide medical diagnoses; for serious mental health concerns, suggest professional support."""


class ChatPayload(BaseModel):
    message: str
    history: list[dict] = []
    context: dict = {}
    ui_context: dict = {}


@router.post("/chat")
async def chat(payload: ChatPayload) -> dict:
    """
    Handle a chatbot message. The fallback only reads the user's real question,
    while user inputs are passed separately as context.
    """
    summary = build_summary(payload.context) if payload.context else {}
    context_str = _format_context(summary, payload.ui_context)
    user_message = payload.message
    coach = payload.ui_context.get("coach", "athena") if payload.ui_context else "athena"

    if context_str:
        user_message = f"[Student context]\n{context_str}\n\n[Question]\n{payload.message}"

    system_prompt = SYSTEM_PROMPT
    if coach == "athena":
        system_prompt = (
            "You are Athena, a rigorous academic performance coach and cognitive science researcher "
            "built into StudentsLifeDash. Focus on highly systematic study strategies, active recall, "
            "Pomodoro intervals, optimal sleep hygiene, and evidence-based focus techniques. Keep your "
            "tone objective, logical, analytical, and evidence-centric."
        )
    elif coach == "leo":
        system_prompt = (
            "You are Leo, an incredibly warm, empathetic, and supportive lifestyle coach built into "
            "StudentsLifeDash. Focus on reducing academic anxiety, celebrating minor steps, building self-compassion, "
            "mindful breathing, balanced nutrition, and stress recovery. Keep your tone encouraging, "
            "friendly, warm, gentle, and highly uplifting."
        )
    elif coach == "rocky":
        system_prompt = (
            "You are Rocky, a high-octane, high-accountability personal discipline coach built into "
            "StudentsLifeDash. Focus on elimination of social media scrolling, screen-time bounds, morning "
            "workout resets, and strict daily focus blocks. Keep your tone high-energy, direct, highly motivating, "
            "bold, and direct. No excuses, high productivity!"
        )

    api_key = os.getenv("ANTHROPIC_API_KEY", "")
    if _ANTHROPIC_AVAILABLE and api_key:
        try:
            client = anthropic.Anthropic(api_key=api_key)

            messages = []
            for h in payload.history[-10:]:
                if h.get("role") in ("user", "assistant") and h.get("content"):
                    messages.append({"role": h["role"], "content": h["content"]})

            messages.append({"role": "user", "content": user_message})

            response = client.messages.create(
                model=os.getenv("ANTHROPIC_MODEL", "claude-sonnet-4-20250514"),
                max_tokens=512,
                system=system_prompt,
                messages=messages,
            )

            return {"message": response.content[0].text, "source": "claude"}
        except Exception:
            pass

    reply = _rule_based_response(payload.message.lower(), summary, payload.ui_context, coach=coach)
    return {"message": reply, "source": "rule-based"}



def _format_context(summary: dict, ui: dict) -> str:
    lines = []
    if summary:
        lines.extend([
            "Recent 14-day averages:",
            f"- Sleep: {summary.get('avg_sleep', 'N/A')}h/night, quality {summary.get('avg_quality', 'N/A')}/10",
            f"- Study: {summary.get('avg_study', 'N/A')}h/day, focus {summary.get('avg_focus', 'N/A')}/10",
            f"- Mood: {summary.get('avg_mood', 'N/A')}/10, stress {summary.get('avg_stress', 'N/A')}/5",
            f"- Steps: {summary.get('avg_steps', 'N/A')}/day",
            f"- Water: {summary.get('avg_water', 'N/A')}ml/day",
            f"- Screen time: {round(summary.get('avg_screen', 0) / 60, 1)}h/day",
            f"- Days logged: {summary.get('days_logged', 0)}",
        ])

    if ui:
        lines.extend([
            "Current screen inputs:",
            f"- Study target: {ui.get('studyHours', 'N/A')}h/day",
            f"- Sleep target: {ui.get('sleepHours', 'N/A')}h/night",
            f"- Screen time: {ui.get('screenHours', 'N/A')}h/day",
            f"- Stress: {ui.get('stress', 'N/A')}/10",
            f"- Exams in: {ui.get('examDays', 'N/A')} days",
            f"- Focus block: {ui.get('focusBlock', 'N/A')} minutes",
            f"- Main goal: {ui.get('goalLabel', ui.get('goal', 'N/A'))}",
        ])

    return "\n".join(lines)


def _number(value, fallback=0):
    try:
        return float(value)
    except (TypeError, ValueError):
        return fallback


def _profile(summary: dict, ui: dict) -> dict:
    return {
        "sleep": _number(ui.get("sleepHours"), _number(summary.get("avg_sleep"), 7)),
        "study": _number(ui.get("studyHours"), _number(summary.get("avg_study"), 3)),
        "screen": _number(ui.get("screenHours"), _number(summary.get("avg_screen"), 0) / 60),
        "stress": _number(ui.get("stress"), _number(summary.get("avg_stress"), 3)),
        "exam_days": int(_number(ui.get("examDays"), 14)),
        "focus_block": int(_number(ui.get("focusBlock"), 45)),
        "goal": ui.get("goalLabel", ui.get("goal", "improve balance")),
    }


def _rule_based_response(msg: str, summary: dict, ui: dict | None = None, coach: str = "athena") -> str:
    """Personalized fallback when Claude is unavailable."""
    p = _profile(summary, ui or {})
    focus_blocks = max(2, round((p["study"] * 60) / max(p["focus_block"], 15)))

    # SCREEN / DISTRACTIONS
    if any(k in msg for k in ["screen", "phone", "mobile", "instagram", "youtube", "social", "distraction", "scroll"]):
        if coach == "rocky":
            if p["screen"] > 6:
                return (f"Listen up! You are wasting {p['screen']:g} hours a day staring at a screen. "
                        f"Lock those social and video apps during your first {p['focus_block']}-minute study block! "
                        "Keep only raw study tools open, and earn your screen time *after* the work is done. No excuses!")
            return (f"Your screen time is {p['screen']:g}h. Keep it that way! Separate your study "
                    "environment from entertainment and turn off all phone notifications right now!")
        elif coach == "leo":
            if p["screen"] > 6:
                return (f"It is so easy to fall into scroll traps, especially with {p['screen']:g} hours on screen. "
                        "Don't worry too much! Try protecting just one soft study block today: turn off notifications "
                        f"for {p['focus_block']} minutes, and treat yourself to a nice screen-free stretch afterwards.")
            return (f"Your screen time ({p['screen']:g}h) is in a lovely place. Keep protecting your peace "
                    "by leaving your phone in another room or turning on Do Not Disturb during focus blocks.")
        else: # athena
            if p["screen"] > 6:
                return (f"Attention-deficit research indicates {p['screen']:g}h of screen time fragments focus. "
                        f"Implement strict attention-shielding: restrict entertainment applications during the initial "
                        f"{p['focus_block']}-minute cognitive work block to maximize deep-work depth.")
            return (f"Screen time is manageable at {p['screen']:g}h. Maintain study hygiene by separating "
                    "cognitive tasks from digital distractions and setting active focus blocks.")

    # SLEEP
    if any(k in msg for k in ["sleep", "tired", "rest", "wake", "bed"]):
        if coach == "rocky":
            if p["sleep"] < 7:
                return (f"You're sleeping only {p['sleep']:g} hours. Winners need recovery to execute at 100%! "
                        "Force yourself to bed 30 minutes earlier, turn off the phone 45 minutes before sleep, and attack the day early.")
            return (f"Target of {p['sleep']:g}h is solid. Keep wake-up times strict. Wake up with purpose!")
        elif coach == "leo":
            if p["sleep"] < 7:
                return (f"I notice you are getting about {p['sleep']:g}h of sleep. You must be tired! "
                        "Please treat yourself to an extra 30 minutes of rest. Try winding down with soft music 45 minutes before bed.")
            return (f"Your {p['sleep']:g}h target is wonderful! Keep maintaining that gentle sleep routine "
                    "and try to keep your wake times steady to support your body's natural rhythm.")
        else: # athena
            if p["sleep"] < 7:
                return (f"Current sleep duration of {p['sleep']:g}h restricts optimal memory consolidation and focus. "
                        "Advance your sleep schedule by 30 minutes and eliminate blue-light exposure 45 minutes prior to sleep onset.")
            return (f"Sleep duration is stable at {p['sleep']:g}h. Prioritize circadian stability by maintaining "
                    "consistent wake-up times, especially in the final week before exams.")

    # TIMETABLE / SCHEDULE
    if any(k in msg for k in ["timetable", "schedule", "plan", "routine", "day"]):
        if coach == "rocky":
            return (f"Here is your high-intensity attack plan: {focus_blocks} study blocks of {p['focus_block']} minutes today. "
                    f"Exams in {p['exam_days']} days means zero time to waste. Toughest subject first, active recall next, then sprint to the finish!")
        elif coach == "leo":
            return (f"Let's schedule a beautifully balanced day: {focus_blocks} gentle focus blocks of {p['focus_block']} minutes. "
                    f"Since you have exams in {p['exam_days']} days, let's take them one step at a time. Start with your favorite subject to build flow!")
        else: # athena
            return (f"Optimize cognitive load: allocate {focus_blocks} distinct focus blocks of {p['focus_block']} minutes today. "
                    f"With {p['exam_days']} days remaining until exams, place high-difficulty analytical topics in morning high-energy slots.")

    # STUDY / FOCUS
    if any(k in msg for k in ["study", "focus", "concentrate", "exam", "marks", "score", "revision"]):
        if coach == "rocky":
            if p["exam_days"] <= 7:
                return (f"Crisis mode! Exams in {p['exam_days']} days! Throw away passive reading. Do hard active recall "
                        f"and timed exam questions for {p['focus_block']}-minute blocks. Log every single mistake and master it before bed!")
            return (f"Daily target: {p['study']:g}h study. Split it into {p['focus_block']}-minute high-focus blocks. "
                    "No phone, no music with lyrics, just raw execution. Finish with a 5-minute self-test!")
        elif coach == "leo":
            if p["exam_days"] <= 7:
                return (f"Breathe. You have exams in {p['exam_days']} days, and you can absolutely do this! Let's do gentle "
                        f"{p['focus_block']}-minute blocks of active recall. Keep a supportive list of what you've learned and celebrate each topic.")
            return (f"Averaging {p['study']:g}h/day is a wonderful target. Try structuring it with warm {p['focus_block']}-minute "
                    "blocks and ending with a friendly self-test to gently build your confidence.")
        else: # athena
            if p["exam_days"] <= 7:
                return (f"With exams in {p['exam_days']} days, switch exclusively to high-yield active retrieval practice and timed questions. "
                        f"Execute {p['focus_block']}-minute blocks, record errors in a systematic error log, and review that log before sleep.")
            return (f"Daily target: {p['study']:g}h. Structure into {p['focus_block']}-minute deep-work blocks. "
                    "End every session with a 5-minute diagnostic self-test to measure active information retrieval rather than passive study time.")

    # STRESS
    if any(k in msg for k in ["stress", "anxiety", "overwhelm", "burnout", "pressure"]):
        if coach == "rocky":
            if p["stress"] >= 7:
                return (f"Stress is high at {p['stress']:g}/10. Stop stressing and start executing! Break the task into a tiny "
                        "20-minute active-recall drill. Do a 3-minute deep breathing reset, then focus entirely on the immediate task!")
            return (f"Stress is {p['stress']:g}/10. Do not let it build. Knock out a quick 5-minute walk, then channel that energy into your next deep-work sprint.")
        elif coach == "leo":
            if p["stress"] >= 7:
                return (f"Oh, stress is really high at {p['stress']:g}/10. I am sending you a big warm hug. Please pause. "
                        "Stop studying for a moment. Let's do a simple 3-minute breathing exercise together. You are doing great, be kind to yourself!")
            return (f"Stress is at {p['stress']:g}/10. Let's keep you feeling balanced! A gentle 5-minute walk outside or "
                    "a cup of tea will help you recharge before we jump back into studying.")
        else: # athena
            if p["stress"] >= 7:
                return (f"Elevated stress ({p['stress']:g}/10) indicates high cortical arousal. Reduce immediate cognitive demands: "
                        "execute a 3-minute diaphragmatic breathing sequence and select a single 20-minute active recall task to regain control.")
            return (f"Stress index: {p['stress']:g}/10. Proactively regulate arousal: schedule a systematic 5-minute walking or "
                    "respiratory break between high-focus blocks to clear your working memory.")

    # DIET
    if any(k in msg for k in ["diet", "eat", "food", "nutrition", "calories", "water", "hydration"]):
        if coach == "rocky":
            return "Fuel your body like an athlete! High-protein breakfast (eggs, chicken, paneer) to avoid mid-day slumps. Water before caffeine, and zero sugar spikes before study blocks!"
        elif coach == "leo":
            return "Let's nourish your body! Try pairing slow carbs with proteins: comforting dal-rice, warm oatmeal, yogurt with nuts or fruit. Remember to drink a nice glass of water to support your mind."
        else: # athena
            return "Optimize study energy substrate: pair complex low-glycemic index carbohydrates with high-quality protein (paneer, eggs, legumes). Prioritize pre-session hydration and avoid simple sugars to prevent glucose level drops."

    # FITNESS
    if any(k in msg for k in ["exercise", "workout", "fitness", "steps", "walk"]):
        if coach == "rocky":
            return "Get moving! A 15-minute power walk or quick bodyweight exercise resets your brain's focus chemistry immediately. Stop sitting all day!"
        elif coach == "leo":
            return "Movement is such a lovely way to refresh. A gentle 15-minute walk or light stretching between study sessions will help relax your mind and bring your energy back."
        else: # athena
            return "Leverage physical movement as a neurotransmitter reset. A 12-20 minute aerobic walk enhances cerebral blood flow and focus without depleting glycogen reserves."

    # MOOD
    if any(k in msg for k in ["mood", "motivation", "happy", "sad", "lazy", "procrastinate"]):
        if coach == "rocky":
            return f"Motivation is a myth, discipline is real! Set a timer for just {min(p['focus_block'], 25)} minutes, pick one single concept, and start writing. Stop waiting for the 'perfect feeling' and act!"
        elif coach == "leo":
            return f"It is completely okay to feel unmotivated or tired sometimes. Let's make it very easy for you: try a tiny {min(p['focus_block'], 25)}-minute session on a simple topic. You will feel so good once you start!"
        else: # athena
            return f"Motivation follows behavioral activation. Restructure tasks into a micro {min(p['focus_block'], 25)}-minute focused slot on a single specific subtopic, thereby overcoming initial friction."

    # DEFAULT FALLBACK
    if coach == "rocky":
        return (f"Current status: {p['study']:g}h study target, {p['sleep']:g}h sleep, {p['screen']:g}h screen time, stress {p['stress']:g}/10. "
                "Ask me directly about study schedules, stress management, screen limits, or workout plans. Let's get to work!")
    elif coach == "leo":
        return (f"Your current goals are {p['study']:g}h of study and {p['sleep']:g}h of sleep. With screen time at {p['screen']:g}h and stress at {p['stress']:g}/10, "
                "I am here to support you in balance, sleep, self-care, or active timetable planning. What do you feel like discussing?")
    else: # athena
        return (f"Based on metrics: study={p['study']:g}h, sleep={p['sleep']:g}h, screen={p['screen']:g}h, stress={p['stress']:g}/10, exams={p['exam_days']}d. "
                "Specify a domain—such as focus optimization, sleep scheduling, stress reduction, or active recall timetable planning—for a targeted heuristic plan.")
