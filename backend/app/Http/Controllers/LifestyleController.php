<?php

namespace App\Http\Controllers;

use App\Models\LifestyleRecord;
use App\Models\SleepRecord;
use App\Models\StudyRecord;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class LifestyleController extends Controller
{
    /**
     * Log a full lifestyle entry for a given day.
     * This handles all health metrics in one API call.
     */
    public function log(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'date'                  => 'sometimes|date|before_or_equal:today',
            // Sleep
            'sleep_hours'           => 'nullable|numeric|between:0,24',
            'sleep_bedtime'         => 'nullable|string',
            'sleep_wake'            => 'nullable|string',
            'sleep_quality'         => 'nullable|in:excellent,good,fair,poor',
            'sleep_notes'           => 'nullable|string|max:500',
            // Health
            'water_ml'              => 'nullable|integer|between:0,10000',
            'calories'              => 'nullable|integer|between:0,10000',
            'calories_burned'       => 'nullable|integer|between:0,5000',
            'steps'                 => 'nullable|integer|between:0,100000',
            'exercise_minutes'      => 'nullable|integer|between:0,480',
            'exercise_type'         => 'nullable|string|max:100',
            // Wellness
            'mood'                  => 'nullable|integer|between:1,10',
            'stress_level'          => 'nullable|integer|between:1,5',
            'focus_level'           => 'nullable|integer|between:1,10',
            'productivity'          => 'nullable|integer|between:0,100',
            // Study
            'study_hours'           => 'nullable|numeric|between:0,24',
            'study_subject'         => 'nullable|string|max:200',
            // Screen
            'screen_time_minutes'   => 'nullable|integer|between:0,1440',
            'social_media_minutes'  => 'nullable|integer|between:0,1440',
        ]);

        $date = $validated['date'] ?? Carbon::today()->toDateString();
        $userId = $request->user()->id;

        // Upsert lifestyle record
        $record = LifestyleRecord::updateOrCreate(
            ['user_id' => $userId, 'date' => $date],
            array_merge($validated, ['date' => $date])
        );

        // Also create sleep record if sleep data provided
        if (isset($validated['sleep_hours'])) {
            SleepRecord::updateOrCreate(
                ['user_id' => $userId, 'date' => $date],
                [
                    'sleep_hours'   => $validated['sleep_hours'],
                    'bedtime'       => $validated['sleep_bedtime'] ?? null,
                    'wake_time'     => $validated['sleep_wake'] ?? null,
                    'quality_score' => $this->qualityToScore($validated['sleep_quality'] ?? 'good'),
                    'notes'         => $validated['sleep_notes'] ?? null,
                ]
            );
        }

        // Also create study record if study data provided
        if (isset($validated['study_hours'])) {
            StudyRecord::updateOrCreate(
                ['user_id' => $userId, 'date' => $date],
                [
                    'hours'       => $validated['study_hours'],
                    'subject'     => $validated['study_subject'] ?? 'General',
                    'focus_level' => $validated['focus_level'] ?? 7,
                ]
            );
        }

        // Award XP for logging
        $user = $request->user();
        $user->increment('xp', 10);

        return response()->json([
            'message' => 'Lifestyle logged successfully',
            'record'  => $record,
            'xp_earned' => 10,
        ], 201);
    }

    /**
     * Get today's lifestyle record.
     */
    public function today(Request $request): JsonResponse
    {
        $record = LifestyleRecord::where('user_id', $request->user()->id)
            ->whereDate('date', Carbon::today())
            ->first();

        return response()->json($record ?? ['message' => 'No record for today yet']);
    }

    /**
     * Get history of lifestyle records.
     */
    public function history(Request $request): JsonResponse
    {
        $records = LifestyleRecord::where('user_id', $request->user()->id)
            ->orderByDesc('date')
            ->paginate(30);

        return response()->json($records);
    }

    /**
     * Update a specific lifestyle record.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $record = LifestyleRecord::where('user_id', $request->user()->id)->findOrFail($id);
        $record->update($request->all());
        return response()->json(['message' => 'Record updated', 'record' => $record]);
    }

    /**
     * Delete a specific lifestyle record.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        LifestyleRecord::where('user_id', $request->user()->id)->findOrFail($id)->delete();
        return response()->json(['message' => 'Record deleted']);
    }

    private function qualityToScore(string $quality): int
    {
        return match ($quality) {
            'excellent' => 9,
            'good'      => 7,
            'fair'      => 5,
            'poor'      => 3,
            default     => 6,
        };
    }
}
