<?php
// database/seeders/DatabaseSeeder.php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\LifestyleRecord;
use App\Models\SleepRecord;
use App\Models\StudyRecord;
use App\Models\Goal;
use App\Models\Notification;
use App\Models\Attendance;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Demo student ────────────────────────────────────────────────────
        $user = User::firstOrCreate(
            ['email' => 'demo@student.com'],
            [
                'name'     => 'Arjun Sharma',
                'password' => Hash::make('Demo@1234'),
                'college'  => 'IIT Delhi',
                'course'   => 'B.Tech Computer Science',
                'year'     => 3,
                'xp'       => 1250,
                'level'    => 5,
            ]
        );

        // ── 14 days of lifestyle data ────────────────────────────────────────
        $subjects = ['Data Structures','Computer Networks','DBMS','OS','Machine Learning'];

        for ($i = 13; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i)->toDateString();

            LifestyleRecord::updateOrCreate(
                ['user_id' => $user->id, 'date' => $date],
                [
                    'water_ml'             => rand(1500, 3000),
                    'calories'             => rand(1700, 2500),
                    'calories_burned'      => rand(200, 600),
                    'steps'                => rand(4000, 13000),
                    'exercise_minutes'     => rand(0, 60),
                    'exercise_type'        => collect(['Running','Yoga','HIIT','Walking'])->random(),
                    'mood'                 => rand(5, 10),
                    'stress_level'         => rand(1, 5),
                    'focus_level'          => rand(5, 10),
                    'productivity'         => rand(50, 95),
                    'study_hours'          => rand(3, 9),
                    'study_subject'        => collect($subjects)->random(),
                    'screen_time_minutes'  => rand(120, 480),
                    'social_media_minutes' => rand(30, 200),
                    'sleep_hours'          => round(rand(55, 90) / 10, 1),
                    'sleep_quality'        => collect(['excellent','good','fair','poor'])->random(),
                ]
            );

            SleepRecord::updateOrCreate(
                ['user_id' => $user->id, 'date' => $date],
                [
                    'sleep_hours'   => round(rand(55, 90) / 10, 1),
                    'bedtime'       => collect(['22:00','22:30','23:00','23:30','00:00','00:30'])->random(),
                    'wake_time'     => collect(['06:00','06:30','07:00','07:30'])->random(),
                    'quality_score' => rand(5, 10),
                ]
            );

            StudyRecord::create([
                'user_id'     => $user->id,
                'date'        => $date,
                'hours'       => round(rand(30, 80) / 10, 1),
                'subject'     => collect($subjects)->random(),
                'focus_level' => rand(5, 10),
            ]);
        }

        // ── Goals ────────────────────────────────────────────────────────────
        $goals = [
            ['title' => 'Study 6 hours daily',     'category' => 'Study',   'priority' => 'high',   'target_date' => Carbon::today()->addMonth(), 'progress' => 75],
            ['title' => 'Walk 10,000 steps daily',  'category' => 'Fitness', 'priority' => 'medium', 'target_date' => Carbon::today()->addMonth(), 'progress' => 60],
            ['title' => 'Sleep by 11 PM',           'category' => 'Sleep',   'priority' => 'high',   'target_date' => Carbon::today()->addMonth(), 'progress' => 55],
            ['title' => 'Complete ML assignment',   'category' => 'Academic','priority' => 'critical','target_date' => Carbon::today()->addDays(5), 'progress' => 80],
            ['title' => 'Drink 2.5L water daily',   'category' => 'Diet',    'priority' => 'low',    'target_date' => Carbon::today()->addMonth(), 'progress' => 100, 'completed' => true],
        ];

        foreach ($goals as $g) {
            Goal::create(array_merge($g, ['user_id' => $user->id, 'completed' => $g['completed'] ?? false]));
        }

        // ── Sample Notifications ─────────────────────────────────────────────
        $notifs = [
            ['type' => 'ai',      'title' => 'Burnout Risk Detected',    'message' => 'Your sleep average dropped to 5.8h. Adjust your schedule.'],
            ['type' => 'reminder','title' => 'Assignment Due Tomorrow',  'message' => 'OS Lab assignment is due tomorrow. You are at 60%.'],
            ['type' => 'success', 'title' => '7-Day Study Streak! 🔥',   'message' => 'Amazing consistency. Keep going!'],
            ['type' => 'info',    'title' => 'Water Reminder',           'message' => 'You\'ve had only 1000ml today. Aim for 2500ml.'],
        ];

        foreach ($notifs as $n) {
            Notification::create(array_merge($n, ['user_id' => $user->id]));
        }

        // ── Attendance ───────────────────────────────────────────────────────
        $attendanceSubjects = ['Data Structures', 'Computer Networks', 'DBMS', 'Operating Systems', 'Machine Learning'];
        foreach ($attendanceSubjects as $subject) {
            for ($i = 30; $i >= 0; $i--) {
                if (rand(0, 10) > 2) { // ~70% chance present
                    Attendance::create([
                        'user_id' => $user->id,
                        'subject' => $subject,
                        'date'    => Carbon::today()->subDays($i)->toDateString(),
                        'status'  => rand(0, 10) > 8 ? 'late' : 'present',
                    ]);
                } else {
                    Attendance::create([
                        'user_id' => $user->id,
                        'subject' => $subject,
                        'date'    => Carbon::today()->subDays($i)->toDateString(),
                        'status'  => 'absent',
                    ]);
                }
            }
        }

        $this->command->info('✅ Demo data seeded — login: demo@student.com / Demo@1234');
    }
}
