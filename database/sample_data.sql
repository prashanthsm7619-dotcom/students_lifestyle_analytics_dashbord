-- ============================================================
-- Students Lifestyle Analytics Dashboard — Sample Data
-- Run AFTER schema.sql
-- Demo login: demo@student.com / Demo@1234
-- Password hash = bcrypt("Demo@1234")
-- ============================================================

USE students_dashboard;

-- ── Demo User ─────────────────────────────────────────────────────────────────
INSERT INTO users (name, email, password, college, course, year, xp, level) VALUES
('Arjun Sharma',  'demo@student.com',   '$2y$12$demoHashPlaceholderAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
 'IIT Delhi', 'B.Tech Computer Science', 3, 1250, 5),
('Priya Nair',    'priya@student.com',  '$2y$12$demoHashPlaceholderAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
 'NIT Trichy', 'B.Tech Electronics', 2, 840, 3),
('Rahul Verma',   'rahul@student.com',  '$2y$12$demoHashPlaceholderAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
 'VIT Vellore', 'MCA', 1, 210, 1);

-- ── Goals ─────────────────────────────────────────────────────────────────────
INSERT INTO goals (user_id, title, category, priority, target_date, progress, completed) VALUES
(1, 'Study 6 hours daily',         'Study',   'high',   DATE_ADD(CURDATE(), INTERVAL 30 DAY),  75, 0),
(1, 'Walk 10,000 steps daily',      'Fitness', 'medium', DATE_ADD(CURDATE(), INTERVAL 30 DAY),  60, 0),
(1, 'Sleep by 11 PM every night',  'Sleep',   'high',   DATE_ADD(CURDATE(), INTERVAL 30 DAY),  55, 0),
(1, 'Complete ML Assignment',       'Academic','critical',DATE_ADD(CURDATE(), INTERVAL 5 DAY),  90, 0),
(1, 'Drink 2.5L water daily',       'Diet',    'low',    DATE_ADD(CURDATE(), INTERVAL 30 DAY), 100, 1);

-- ── Notifications ─────────────────────────────────────────────────────────────
INSERT INTO notifications (user_id, type, title, message) VALUES
(1, 'ai',      'Burnout Risk Detected',       'Your sleep average has dropped to 5.8h this week. Consider adjusting your schedule.'),
(1, 'reminder','Assignment Deadline',          'OS Lab Assignment due in 2 days. You have completed 60% of it.'),
(1, 'success', 'Study Streak — 7 Days! 🔥',   'You''ve maintained a 7-day study streak. Keep going!'),
(1, 'info',    'Water Intake Reminder',        'You''ve had only 1000ml today. Aim for 2500ml for optimal focus.'),
(1, 'warning', 'Low Attendance Alert',         'Your Software Engineering attendance is at 73.3%, below the 75% requirement.');

-- ── 14 days of Lifestyle Records ─────────────────────────────────────────────
INSERT INTO lifestyle_records
  (user_id,date,water_ml,calories,calories_burned,steps,exercise_minutes,exercise_type,
   mood,stress_level,focus_level,productivity,study_hours,study_subject,
   screen_time_minutes,social_media_minutes,sleep_hours,sleep_quality) VALUES
(1, DATE_SUB(CURDATE(),INTERVAL 13 DAY), 2200,2100,350,8200,30,'Running',    7,2,8,78,6.0,'Data Structures',   240,80,7.5,'good'),
(1, DATE_SUB(CURDATE(),INTERVAL 12 DAY), 1800,1950,280,6500,0, NULL,         5,4,5,55,4.5,'Computer Networks',  360,120,6.0,'fair'),
(1, DATE_SUB(CURDATE(),INTERVAL 11 DAY), 2500,2300,480,10200,45,'HIIT',      9,2,9,88,7.5,'DBMS',              200,60,8.0,'excellent'),
(1, DATE_SUB(CURDATE(),INTERVAL 10 DAY), 1500,1800,200,4800,0, NULL,         4,5,4,48,3.0,'Operating Systems', 420,180,5.5,'poor'),
(1, DATE_SUB(CURDATE(),INTERVAL 9 DAY),  2100,2150,320,7800,25,'Yoga',       8,3,7,72,5.5,'Machine Learning',  280,90,7.0,'good'),
(1, DATE_SUB(CURDATE(),INTERVAL 8 DAY),  2800,2400,600,12400,60,'Running',   8,2,8,82,4.0,'Data Structures',   180,40,9.0,'excellent'),
(1, DATE_SUB(CURDATE(),INTERVAL 7 DAY),  2300,2050,260,5500,20,'Walking',    7,3,6,65,5.0,'Computer Networks', 320,100,8.5,'good'),
(1, DATE_SUB(CURDATE(),INTERVAL 6 DAY),  2000,2200,380,8500,35,'Cycling',    8,2,8,80,6.5,'DBMS',              260,75,7.5,'good'),
(1, DATE_SUB(CURDATE(),INTERVAL 5 DAY),  1700,1900,290,6200,0, NULL,         5,4,5,52,4.0,'Operating Systems', 380,150,6.0,'fair'),
(1, DATE_SUB(CURDATE(),INTERVAL 4 DAY),  2400,2280,420,9100,40,'HIIT',       9,2,9,90,7.0,'Machine Learning',  220,55,8.0,'excellent'),
(1, DATE_SUB(CURDATE(),INTERVAL 3 DAY),  2600,2350,550,11800,55,'Running',   8,1,9,85,5.5,'Data Structures',   190,45,8.5,'excellent'),
(1, DATE_SUB(CURDATE(),INTERVAL 2 DAY),  2100,2100,310,7200,25,'Yoga',       7,3,7,70,6.0,'Computer Networks', 270,80,7.0,'good'),
(1, DATE_SUB(CURDATE(),INTERVAL 1 DAY),  1900,2000,260,5800,0, NULL,         6,3,6,62,4.5,'DBMS',              340,110,6.5,'fair'),
(1, CURDATE(),                            2300,2180,380,8100,30,'Walking',    8,2,8,78,5.5,'Machine Learning',  250,70, 7.5,'good');

-- ── Sleep Records ─────────────────────────────────────────────────────────────
INSERT INTO sleep_records (user_id,date,sleep_hours,bedtime,wake_time,quality_score) VALUES
(1, DATE_SUB(CURDATE(),INTERVAL 6 DAY), 7.5,'22:30','06:00',8),
(1, DATE_SUB(CURDATE(),INTERVAL 5 DAY), 6.0,'00:00','06:00',6),
(1, DATE_SUB(CURDATE(),INTERVAL 4 DAY), 8.0,'22:00','06:00',9),
(1, DATE_SUB(CURDATE(),INTERVAL 3 DAY), 5.5,'01:00','06:30',5),
(1, DATE_SUB(CURDATE(),INTERVAL 2 DAY), 7.0,'23:00','06:00',7),
(1, DATE_SUB(CURDATE(),INTERVAL 1 DAY), 9.0,'23:30','08:30',9),
(1, CURDATE(),                          8.5,'23:00','07:30',8);

-- ── Study Records ─────────────────────────────────────────────────────────────
INSERT INTO study_records (user_id,date,hours,subject,focus_level) VALUES
(1, DATE_SUB(CURDATE(),INTERVAL 6 DAY), 5.0,'Data Structures',8),
(1, DATE_SUB(CURDATE(),INTERVAL 5 DAY), 6.5,'Computer Networks',7),
(1, DATE_SUB(CURDATE(),INTERVAL 4 DAY), 4.0,'DBMS',6),
(1, DATE_SUB(CURDATE(),INTERVAL 3 DAY), 7.0,'Operating Systems',9),
(1, DATE_SUB(CURDATE(),INTERVAL 2 DAY), 6.0,'Machine Learning',8),
(1, DATE_SUB(CURDATE(),INTERVAL 1 DAY), 3.0,'Data Structures',5),
(1, CURDATE(),                          5.5,'Computer Networks',8);

-- ── Attendance (30 days) ──────────────────────────────────────────────────────
-- Data Structures: 36/40 = 90%
INSERT INTO attendance (user_id,subject,date,status)
SELECT 1,'Data Structures',DATE_SUB(CURDATE(),INTERVAL n DAY),
  CASE WHEN n IN (5,12,18,25) THEN 'absent' ELSE 'present' END
FROM (SELECT 0 n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4
      UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9
      UNION SELECT 10 UNION SELECT 11 UNION SELECT 12 UNION SELECT 13 UNION SELECT 14
      UNION SELECT 15 UNION SELECT 16 UNION SELECT 17 UNION SELECT 18 UNION SELECT 19
      UNION SELECT 20 UNION SELECT 21 UNION SELECT 22 UNION SELECT 23 UNION SELECT 24
      UNION SELECT 25 UNION SELECT 26 UNION SELECT 27 UNION SELECT 28 UNION SELECT 29) t;

-- Software Engineering: 22/30 = 73.3% (below threshold — intentional for demo)
INSERT INTO attendance (user_id,subject,date,status)
SELECT 1,'Software Engineering',DATE_SUB(CURDATE(),INTERVAL n DAY),
  CASE WHEN n IN (1,3,5,7,9,11,13,15) THEN 'absent' ELSE 'present' END
FROM (SELECT 0 n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4
      UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9
      UNION SELECT 10 UNION SELECT 11 UNION SELECT 12 UNION SELECT 13 UNION SELECT 14
      UNION SELECT 15 UNION SELECT 16 UNION SELECT 17 UNION SELECT 18 UNION SELECT 19
      UNION SELECT 20 UNION SELECT 21 UNION SELECT 22 UNION SELECT 23 UNION SELECT 24
      UNION SELECT 25 UNION SELECT 26 UNION SELECT 27 UNION SELECT 28 UNION SELECT 29) t;

-- ── Achievements ─────────────────────────────────────────────────────────────
INSERT INTO achievements (user_id, badge_key, title, description) VALUES
(1, 'first_log',      'First Log!',          'Logged your first lifestyle entry'),
(1, 'week_streak',    '7-Day Streak',        'Logged data for 7 consecutive days'),
(1, 'sleep_master',   'Sleep Master',        'Achieved 8+ hours sleep for 5 days'),
(1, 'step_champ',     'Step Champion',       'Hit 10,000 steps in a single day'),
(1, 'study_warrior',  'Study Warrior',       'Studied 7+ hours in a single day');
