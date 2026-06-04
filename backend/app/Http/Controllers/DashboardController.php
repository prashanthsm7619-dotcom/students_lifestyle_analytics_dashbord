<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Models\LifestyleRecord;
use App\Models\SleepRecord;
use App\Models\StudyRecord;
use App\Models\Goal;
use Carbon\Carbon;

class DashboardController extends Controller
{
    /**
     * Return a comprehensive dashboard summary for the authenticated user.
     */
    public function summary(Request $request): JsonResponse
    {
        $user  = $request->user();
        $today = Carbon::today();
        $week  = Carbon::now()->subDays(7);

        // Today's lifestyle record
        $todayRecord = LifestyleRecord::where('user_id', $user->id)
            ->whereDate('date', $today)
            ->first();

        $todayStudyRecord = StudyRecord::where('user_id', $user->id)
            ->whereDate('date', $today)
            ->first();

        // Weekly sleep data
        $sleepData = SleepRecord::where('user_id', $user->id)
            ->where('date', '>=', $week)
            ->orderBy('date')
            ->get()
            ->map(fn($r) => [
                'day'     => Carbon::parse($r->date)->format('D'),
                'hours'   => round($r->sleep_hours, 1),
                'quality' => $r->quality_score ?? 7,
            ]);

        // Weekly study data
        $studyData = StudyRecord::where('user_id', $user->id)
            ->where('date', '>=', $week)
            ->orderBy('date')
            ->get()
            ->map(fn($r) => [
                'day'   => Carbon::parse($r->date)->format('D'),
                'hours' => round($r->hours, 1),
            ]);

        // Average sleep this week
        $avgSleep = SleepRecord::where('user_id', $user->id)
            ->where('date', '>=', $week)
            ->avg('sleep_hours') ?? 0;

        // Active goals count
        $activeGoals = Goal::where('user_id', $user->id)
            ->where('completed', false)
            ->count();

        $studyToday = $todayStudyRecord?->hours ?? $todayRecord?->study_hours ?? 0;
        $focusToday = $todayStudyRecord?->focus_level ?? $todayRecord?->focus_level ?? 0;
        $productivity = $todayRecord?->productivity;

        if ($productivity === null) {
            $studyScore = min(70, ($studyToday / 6) * 70);
            $focusScore = min(30, ($focusToday / 10) * 30);
            $productivity = round($studyScore + $focusScore);
        }

        return response()->json([
            'avg_sleep'         => round($avgSleep, 1),
            'study_today'       => round($studyToday, 1),
            'steps_today'       => $todayRecord?->steps ?? 0,
            'calories_today'    => $todayRecord?->calories ?? 0,
            'mood_today'        => $todayRecord?->mood ?? 0,
            'productivity'      => $productivity,
            'water_ml'          => $todayRecord?->water_ml ?? 0,
            'sleep_data'        => $sleepData,
            'study_data'        => $studyData,
            'mood_data'         => $this->getMoodData($user->id, $week),
            'active_goals'      => $activeGoals,
            'xp'                => $user->xp ?? 0,
            'level'             => $user->level ?? 1,
        ]);
    }

    /**
     * Return dashboard widget data.
     */
    public function widgets(Request $request): JsonResponse
    {
        $user = $request->user();
        return response()->json([
            'streak'      => $this->calculateStreak($user->id),
            'achievements' => [],
            'next_goal'   => Goal::where('user_id', $user->id)->where('completed', false)->orderBy('target_date')->first(),
        ]);
    }

    private function getMoodData(int $userId, Carbon $since): array
    {
        return LifestyleRecord::where('user_id', $userId)
            ->where('date', '>=', $since)
            ->orderBy('date')
            ->get()
            ->map(fn($r) => [
                'day'   => Carbon::parse($r->date)->format('D'),
                'score' => $r->mood ?? 5,
            ])
            ->toArray();
    }

    private function calculateStreak(int $userId): int
    {
        $streak = 0;
        $date   = Carbon::today();
        while (true) {
            $exists = LifestyleRecord::where('user_id', $userId)->whereDate('date', $date)->exists();
            if (!$exists) break;
            $streak++;
            $date->subDay();
        }
        return $streak;
    }
}
