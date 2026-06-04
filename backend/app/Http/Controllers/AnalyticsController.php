<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Models\LifestyleRecord;
use App\Models\SleepRecord;
use App\Models\StudyRecord;
use Carbon\Carbon;

class AnalyticsController extends Controller
{
    /**
     * Get date range from request parameter.
     */
    private function getDateRange(string $range): Carbon
    {
        return match ($range) {
            'month'   => Carbon::now()->subDays(30),
            'quarter' => Carbon::now()->subDays(90),
            'year'    => Carbon::now()->subYear(),
            default   => Carbon::now()->subDays(7),
        };
    }

    /**
     * Sleep analytics.
     */
    public function sleep(Request $request): JsonResponse
    {
        $user  = $request->user();
        $since = $this->getDateRange($request->query('range', 'week'));

        $records = SleepRecord::where('user_id', $user->id)
            ->where('date', '>=', $since)
            ->orderBy('date')
            ->get();

        $data = $records->map(fn($r) => [
            'date'    => $r->date,
            'day'     => Carbon::parse($r->date)->format('D'),
            'hours'   => round($r->sleep_hours, 1),
            'quality' => $r->quality_score ?? 7,
            'bedtime' => $r->bedtime,
            'wake'    => $r->wake_time,
        ]);

        $avgHours   = round($records->avg('sleep_hours') ?? 0, 1);
        $avgQuality = round($records->avg('quality_score') ?? 0, 1);
        $sleepDebt  = max(0, round(($records->count() * 8) - $records->sum('sleep_hours'), 1));

        return response()->json([
            'data'        => $data,
            'avg_hours'   => $avgHours,
            'avg_quality' => $avgQuality,
            'sleep_debt'  => $sleepDebt,
            'best_night'  => $records->sortByDesc('sleep_hours')->first()?->date,
            'worst_night' => $records->sortBy('sleep_hours')->first()?->date,
        ]);
    }

    /**
     * Study analytics.
     */
    public function study(Request $request): JsonResponse
    {
        $user  = $request->user();
        $since = $this->getDateRange($request->query('range', 'week'));

        $records = StudyRecord::where('user_id', $user->id)
            ->where('date', '>=', $since)
            ->orderBy('date')
            ->get();

        $data = $records->map(fn($r) => [
            'date'    => $r->date,
            'day'     => Carbon::parse($r->date)->format('D'),
            'hours'   => round($r->hours, 1),
            'subject' => $r->subject,
            'focus'   => $r->focus_level ?? 7,
        ]);

        return response()->json([
            'data'         => $data,
            'total_hours'  => round($records->sum('hours'), 1),
            'avg_hours'    => round($records->avg('hours') ?? 0, 1),
            'avg_focus'    => round($records->avg('focus_level') ?? 0, 1),
            'by_subject'   => $records->groupBy('subject')->map(fn($g) => round($g->sum('hours'), 1)),
        ]);
    }

    /**
     * Fitness analytics.
     */
    public function fitness(Request $request): JsonResponse
    {
        $user  = $request->user();
        $since = $this->getDateRange($request->query('range', 'week'));

        $records = LifestyleRecord::where('user_id', $user->id)
            ->where('date', '>=', $since)
            ->orderBy('date')
            ->get();

        return response()->json([
            'data'       => $records->map(fn($r) => [
                'day'     => Carbon::parse($r->date)->format('D'),
                'steps'   => $r->steps ?? 0,
                'calories_burned' => $r->calories_burned ?? 0,
                'exercise_mins'   => $r->exercise_minutes ?? 0,
            ]),
            'avg_steps'  => round($records->avg('steps') ?? 0),
            'total_steps' => $records->sum('steps'),
            'active_days' => $records->where('exercise_minutes', '>', 0)->count(),
        ]);
    }

    /**
     * Diet analytics.
     */
    public function diet(Request $request): JsonResponse
    {
        $user  = $request->user();
        $since = $this->getDateRange($request->query('range', 'week'));

        $records = LifestyleRecord::where('user_id', $user->id)
            ->where('date', '>=', $since)
            ->orderBy('date')
            ->get();

        return response()->json([
            'data'           => $records->map(fn($r) => [
                'day'      => Carbon::parse($r->date)->format('D'),
                'calories' => $r->calories ?? 0,
                'water_ml' => $r->water_ml ?? 0,
            ]),
            'avg_calories'   => round($records->avg('calories') ?? 0),
            'avg_water'      => round($records->avg('water_ml') ?? 0),
            'hydration_days' => $records->where('water_ml', '>=', 2500)->count(),
        ]);
    }

    /**
     * Mood analytics.
     */
    public function mood(Request $request): JsonResponse
    {
        $user  = $request->user();
        $since = $this->getDateRange($request->query('range', 'week'));

        $records = LifestyleRecord::where('user_id', $user->id)
            ->where('date', '>=', $since)
            ->orderBy('date')
            ->get();

        return response()->json([
            'data'      => $records->map(fn($r) => [
                'day'    => Carbon::parse($r->date)->format('D'),
                'score'  => $r->mood ?? 5,
                'stress' => $r->stress_level ?? 3,
            ]),
            'avg_mood'  => round($records->avg('mood') ?? 0, 1),
            'avg_stress' => round($records->avg('stress_level') ?? 0, 1),
        ]);
    }

    /**
     * Screen time analytics.
     */
    public function screenTime(Request $request): JsonResponse
    {
        $user  = $request->user();
        $since = $this->getDateRange($request->query('range', 'week'));

        $records = LifestyleRecord::where('user_id', $user->id)
            ->where('date', '>=', $since)
            ->orderBy('date')
            ->get();

        return response()->json([
            'data'           => $records->map(fn($r) => [
                'date'         => $r->date,
                'day'          => Carbon::parse($r->date)->format('D'),
                'screen_hours' => round(($r->screen_time_minutes ?? 0) / 60, 1),
                'social_hours' => round(($r->social_media_minutes ?? 0) / 60, 1),
            ]),
            'avg_screen'     => round($records->avg('screen_time_minutes') ?? 0),
            'avg_social'     => round($records->avg('social_media_minutes') ?? 0),
        ]);
    }

    /**
     * Academic performance analytics.
     */
    public function academic(Request $request): JsonResponse
    {
        $user = $request->user();
        // Placeholder – extend with real Attendance/Academic models
        return response()->json([
            'overall_attendance' => 82.5,
            'subjects'           => [],
            'assignments_done'   => 12,
            'assignments_total'  => 15,
        ]);
    }

    /**
     * Generate weekly report.
     */
    public function weeklyReport(Request $request): JsonResponse
    {
        $user  = $request->user();
        $since = Carbon::now()->subDays(7);

        $records = LifestyleRecord::where('user_id', $user->id)
            ->where('date', '>=', $since)
            ->get();

        return response()->json([
            'period'      => ['from' => $since->toDateString(), 'to' => now()->toDateString()],
            'avg_sleep'   => round(SleepRecord::where('user_id', $user->id)->where('date', '>=', $since)->avg('sleep_hours') ?? 0, 1),
            'avg_study'   => round(StudyRecord::where('user_id', $user->id)->where('date', '>=', $since)->avg('hours') ?? 0, 1),
            'avg_mood'    => round($records->avg('mood') ?? 0, 1),
            'total_steps' => $records->sum('steps'),
            'avg_calories' => round($records->avg('calories') ?? 0),
            'logs_count'  => $records->count(),
        ]);
    }

    /**
     * Export PDF report dynamically.
     */
    public function exportPDF(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            $token = $request->query('token');
            if ($token) {
                $accessToken = \Laravel\Sanctum\PersonalAccessToken::findToken($token);
                if ($accessToken) {
                    $user = $accessToken->tokenable;
                }
            }
        }

        if (!$user) {
            return response('Unauthorized', 401);
        }

        $range = $request->query('range', 'month');
        $since = $this->getDateRange($range);

        $sleepRecords = SleepRecord::where('user_id', $user->id)
            ->where('date', '>=', $since)
            ->orderBy('date')
            ->get();

        $studyRecords = StudyRecord::where('user_id', $user->id)
            ->where('date', '>=', $since)
            ->orderBy('date')
            ->get();

        $lifestyleRecords = LifestyleRecord::where('user_id', $user->id)
            ->where('date', '>=', $since)
            ->orderBy('date')
            ->get();

        $avgSleep = round($sleepRecords->avg('sleep_hours') ?? 0, 1);
        $avgQuality = round($sleepRecords->avg('quality_score') ?? 0, 1);
        $totalStudy = round($studyRecords->sum('hours'), 1);
        $avgStudy = round($studyRecords->avg('hours') ?? 0, 1);
        $avgFocus = round($studyRecords->avg('focus_level') ?? 0, 1);
        $avgSteps = round($lifestyleRecords->avg('steps') ?? 0);
        $avgCalories = round($lifestyleRecords->avg('calories') ?? 0);
        $avgMood = round($lifestyleRecords->avg('mood') ?? 0, 1);
        $avgScreen = round(($lifestyleRecords->avg('screen_time_minutes') ?? 0) / 60, 1);

        $rangeLabel = $range === 'week' ? 'Weekly (7 Days)' : ($range === 'month' ? 'Monthly (30 Days)' : 'Quarterly (90 Days)');
        $exportDate = Carbon::now()->toFormattedDateString();

        $html = "
<!DOCTYPE html>
<html lang='en'>
<head>
    <meta charset='UTF-8'>
    <title>Student Lifestyle Executive Report - {$user->name}</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=DM+Sans:wght@400;500;700&display=swap');
        body {
            font-family: 'DM Sans', sans-serif;
            background-color: #ffffff;
            color: #1a1a24;
            margin: 0;
            padding: 40px;
            font-size: 14px;
            line-height: 1.6;
        }
        .header {
            border-bottom: 2px solid #6170f3;
            padding-bottom: 20px;
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
        }
        .header-title h1 {
            font-family: 'Space Grotesk', sans-serif;
            font-size: 28px;
            font-weight: 700;
            margin: 0;
            color: #6170f3;
            letter-spacing: -0.02em;
        }
        .header-title p {
            margin: 5px 0 0 0;
            color: #71717a;
            font-size: 14px;
        }
        .header-meta {
            text-align: right;
            font-size: 12px;
            color: #71717a;
        }
        .section-title {
            font-family: 'Space Grotesk', sans-serif;
            font-size: 18px;
            font-weight: 600;
            color: #1e1b4b;
            margin-top: 30px;
            margin-bottom: 15px;
            border-bottom: 1px solid #e4e4e7;
            padding-bottom: 6px;
        }
        .grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 15px;
            margin-bottom: 30px;
        }
        .card {
            background: #f4f4f5;
            border: 1px solid #e4e4e7;
            border-radius: 12px;
            padding: 15px;
            text-align: center;
        }
        .card-val {
            font-family: 'Space Grotesk', sans-serif;
            font-size: 24px;
            font-weight: 700;
            color: #6170f3;
            margin: 5px 0;
        }
        .card-label {
            font-size: 11px;
            color: #71717a;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            font-weight: 600;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        th, td {
            text-align: left;
            padding: 10px 12px;
            border-bottom: 1px solid #e4e4e7;
        }
        th {
            background-color: #f4f4f5;
            font-weight: 600;
            color: #71717a;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        .footer {
            margin-top: 50px;
            border-top: 1px solid #e4e4e7;
            padding-top: 15px;
            text-align: center;
            font-size: 11px;
            color: #a1a1aa;
        }
        @media print {
            body { padding: 0; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class='header'>
        <div class='header-title'>
            <h1>StudentsLifeDash Report</h1>
            <p>Personalized Lifestyle &amp; Productivity Analytics</p>
        </div>
        <div class='header-meta'>
            <strong>Student:</strong> {$user->name}<br>
            <strong>Period:</strong> {$rangeLabel}<br>
            <strong>Exported:</strong> {$exportDate}
        </div>
    </div>

    <div class='section-title'>Executive Summary</div>
    <div class='grid'>
        <div class='card'>
            <div class='card-val'>{$avgSleep} hrs</div>
            <div class='card-label'>Avg Sleep Duration</div>
        </div>
        <div class='card'>
            <div class='card-val'>{$totalStudy} hrs</div>
            <div class='card-label'>Total Study Time</div>
        </div>
        <div class='card'>
            <div class='card-val'>{$avgMood} / 10</div>
            <div class='card-label'>Avg Mood Score</div>
        </div>
        <div class='card'>
            <div class='card-val'>{$avgSteps}</div>
            <div class='card-label'>Avg Daily Steps</div>
        </div>
        <div class='card'>
            <div class='card-val'>{$avgCalories} kcal</div>
            <div class='card-label'>Avg Calories Consumed</div>
        </div>
        <div class='card'>
            <div class='card-val'>{$avgScreen} hrs</div>
            <div class='card-label'>Avg Daily Screen Time</div>
        </div>
    </div>

    <div class='section-title'>Recent Daily Activity Logs</div>
    <table>
        <thead>
            <tr>
                <th>Date</th>
                <th>Sleep (hrs)</th>
                <th>Study (hrs)</th>
                <th>Steps</th>
                <th>Calories</th>
                <th>Mood</th>
            </tr>
        </thead>
        <tbody>
";

        $allDates = collect();
        $sleepRecords->each(fn($r) => $allDates->put($r->date, true));
        $studyRecords->each(fn($r) => $allDates->put($r->date, true));
        $lifestyleRecords->each(fn($r) => $allDates->put($r->date, true));

        $sortedDates = $allDates->keys()->sort()->descending()->take(15);

        if ($sortedDates->isEmpty()) {
            $html .= "<tr><td colspan='6' style='text-align:center; color:#71717a;'>No lifestyle data logged in this range.</td></tr>";
        } else {
            foreach ($sortedDates as $date) {
                $sleep = $sleepRecords->firstWhere('date', $date);
                $study = $studyRecords->firstWhere('date', $date);
                $life = $lifestyleRecords->firstWhere('date', $date);

                $sleepVal = $sleep ? round($sleep->sleep_hours, 1) : '-';
                $studyVal = $study ? round($study->hours, 1) : '-';
                $stepsVal = $life ? ($life->steps ?? '-') : '-';
                $calVal = $life ? ($life->calories ?? '-') : '-';
                $moodVal = $life ? ($life->mood ?? '-') : '-';

                $html .= "
                <tr>
                    <td><strong>" . Carbon::parse($date)->format('M d, Y') . "</strong></td>
                    <td>{$sleepVal}</td>
                    <td>{$studyVal}</td>
                    <td>{$stepsVal}</td>
                    <td>{$calVal}</td>
                    <td>{$moodVal} / 10</td>
                </tr>";
            }
        }

        $html .= "
        </tbody>
    </table>

    <div class='footer'>
        Report dynamically generated by StudentsLifeDash &copy; " . date('Y') . ". All rights reserved.
    </div>

    <script>
        window.onload = function() {
            window.print();
        }
    </script>
</body>
</html>
";

        return response($html, 200)
            ->header('Content-Type', 'text/html');
    }
}
