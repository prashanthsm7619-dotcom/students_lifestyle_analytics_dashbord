<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Http;
use App\Models\LifestyleRecord;
use App\Models\SleepRecord;
use App\Models\StudyRecord;
use Carbon\Carbon;

class AIController extends Controller
{
    /**
     * Base URL of the Python AI microservice.
     */
    private string $aiUrl;

    public function __construct()
    {
        $this->aiUrl = config('services.ai.url', env('AI_SERVICE_URL', 'http://localhost:8001'));
    }

    /**
     * Forward a request to the Python AI service and return its response.
     */
    private function callAI(string $endpoint, array $payload = [], string $method = 'POST'): array
    {
        try {
            $response = Http::timeout(30)
                ->withHeaders(['X-AI-Secret' => env('AI_SERVICE_SECRET', '')])
                ->$method("{$this->aiUrl}{$endpoint}", $payload);

            if ($response->successful()) {
                return $response->json();
            }
            return ['error' => 'AI service error', 'status' => $response->status()];
        } catch (\Exception $e) {
            return ['error' => 'AI service unavailable: ' . $e->getMessage()];
        }
    }

    /**
     * Gather recent user data to send to AI service.
     */
    private function getUserContext(int $userId): array
    {
        $since = Carbon::now()->subDays(14);

        $lifestyle = LifestyleRecord::where('user_id', $userId)
            ->where('date', '>=', $since)
            ->orderBy('date')
            ->get()
            ->toArray();

        $sleep = SleepRecord::where('user_id', $userId)
            ->where('date', '>=', $since)
            ->orderBy('date')
            ->get()
            ->toArray();

        $study = StudyRecord::where('user_id', $userId)
            ->where('date', '>=', $since)
            ->orderBy('date')
            ->get()
            ->toArray();

        return [
            'lifestyle' => $lifestyle,
            'sleep'     => $sleep,
            'study'     => $study,
        ];
    }

    /**
     * Get comprehensive AI insights.
     */
    public function insights(Request $request): JsonResponse
    {
        $context = $this->getUserContext($request->user()->id);
        $result  = $this->callAI('/api/insights', $context);
        return response()->json($result);
    }

    /**
     * Assess burnout risk.
     */
    public function burnoutRisk(Request $request): JsonResponse
    {
        $context = $this->getUserContext($request->user()->id);
        $result  = $this->callAI('/api/burnout', $context);
        return response()->json($result);
    }

    /**
     * Get personalised study recommendations.
     */
    public function studyRecommendations(Request $request): JsonResponse
    {
        $context = $this->getUserContext($request->user()->id);
        $result  = $this->callAI('/api/recommendations/study', $context);
        return response()->json($result);
    }

    /**
     * Get diet recommendations.
     */
    public function dietRecommendations(Request $request): JsonResponse
    {
        $context = $this->getUserContext($request->user()->id);
        $result  = $this->callAI('/api/recommendations/diet', $context);
        return response()->json($result);
    }

    /**
     * Get focus improvement recommendations.
     */
    public function focusRecommendations(Request $request): JsonResponse
    {
        $context = $this->getUserContext($request->user()->id);
        $result  = $this->callAI('/api/recommendations/focus', $context);
        return response()->json($result);
    }

    /**
     * Generate a personalised timetable.
     */
    public function generateTimetable(Request $request): JsonResponse
    {
        $payload = array_merge(
            $request->only(['subjects', 'free_slots', 'exam_dates', 'preferences']),
            ['context' => $this->getUserContext($request->user()->id)]
        );
        $result = $this->callAI('/api/timetable', $payload);
        return response()->json($result);
    }

    /**
     * Predict academic performance.
     */
    public function performancePrediction(Request $request): JsonResponse
    {
        $context = $this->getUserContext($request->user()->id);
        $result  = $this->callAI('/api/performance', $context);
        return response()->json($result);
    }

    /**
     * Deep sleep pattern analysis.
     */
    public function sleepAnalysis(Request $request): JsonResponse
    {
        $context = $this->getUserContext($request->user()->id);
        $result  = $this->callAI('/api/sleep-analysis', $context);
        return response()->json($result);
    }

    /**
     * Smart goal suggestions.
     */
    public function goalSuggestions(Request $request): JsonResponse
    {
        $context = $this->getUserContext($request->user()->id);
        $result  = $this->callAI('/api/goal-suggestions', $context);
        return response()->json($result);
    }

    /**
     * AI chatbot message handler.
     */
    public function chat(Request $request): JsonResponse
    {
        $request->validate([
            'message' => 'required|string|max:2000',
            'history' => 'nullable|array',
            'ui_context' => 'nullable|array',
        ]);

        $result = $this->callAI('/api/chat', [
            'message'  => $request->message,
            'history'  => $request->history ?? [],
            'context'  => $this->getUserContext($request->user()->id),
            'ui_context' => $request->ui_context ?? [],
        ]);

        return response()->json($result);
    }
}
