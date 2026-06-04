-- ============================================================
-- Students Lifestyle Analytics Dashboard — Database Schema
-- MySQL 8.x
-- ============================================================

CREATE DATABASE IF NOT EXISTS students_dashboard
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE students_dashboard;

-- ── Users ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id                         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name                       VARCHAR(255)    NOT NULL,
    email                      VARCHAR(255)    NOT NULL UNIQUE,
    email_verified_at          TIMESTAMP       NULL,
    password                   VARCHAR(255)    NOT NULL,
    college                    VARCHAR(255)    NULL,
    course                     VARCHAR(255)    NULL,
    year                       TINYINT         DEFAULT 1,
    avatar                     VARCHAR(500)    NULL,
    xp                         INT UNSIGNED    DEFAULT 0,
    level                      SMALLINT UNSIGNED DEFAULT 1,
    notification_preferences   JSON            NULL,
    remember_token             VARCHAR(100)    NULL,
    created_at                 TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at                 TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- ── Personal Access Tokens (Sanctum) ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS personal_access_tokens (
    id             BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tokenable_type VARCHAR(255)    NOT NULL,
    tokenable_id   BIGINT UNSIGNED NOT NULL,
    name           VARCHAR(255)    NOT NULL,
    token          VARCHAR(64)     NOT NULL UNIQUE,
    abilities      TEXT            NULL,
    last_used_at   TIMESTAMP       NULL,
    expires_at     TIMESTAMP       NULL,
    created_at     TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_pat_tokenable (tokenable_type, tokenable_id)
) ENGINE=InnoDB;

-- ── Lifestyle Records (daily composite log) ───────────────────────────────────
CREATE TABLE IF NOT EXISTS lifestyle_records (
    id                     BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id                BIGINT UNSIGNED NOT NULL,
    date                   DATE            NOT NULL,
    -- Hydration & Nutrition
    water_ml               SMALLINT UNSIGNED NULL COMMENT 'ml',
    calories               SMALLINT UNSIGNED NULL COMMENT 'kcal consumed',
    calories_burned        SMALLINT UNSIGNED NULL COMMENT 'kcal burned',
    -- Activity
    steps                  INT UNSIGNED    NULL,
    exercise_minutes       SMALLINT UNSIGNED NULL,
    exercise_type          VARCHAR(100)    NULL,
    -- Mental Wellness (1-10 scales)
    mood                   TINYINT         NULL COMMENT '1-10',
    stress_level           TINYINT         NULL COMMENT '1-5',
    focus_level            TINYINT         NULL COMMENT '1-10',
    productivity           TINYINT         NULL COMMENT '0-100 %',
    -- Study
    study_hours            DECIMAL(4,1)    NULL,
    study_subject          VARCHAR(200)    NULL,
    -- Screen Time
    screen_time_minutes    SMALLINT UNSIGNED NULL,
    social_media_minutes   SMALLINT UNSIGNED NULL,
    -- Sleep (denormalised)
    sleep_hours            DECIMAL(4,1)    NULL,
    sleep_bedtime          VARCHAR(5)      NULL COMMENT 'HH:MM',
    sleep_wake             VARCHAR(5)      NULL COMMENT 'HH:MM',
    sleep_quality          ENUM('excellent','good','fair','poor') NULL,
    sleep_notes            TEXT            NULL,
    created_at             TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at             TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_lifestyle (user_id, date),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_lifestyle_date (user_id, date)
) ENGINE=InnoDB;

-- ── Sleep Records ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sleep_records (
    id             BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id        BIGINT UNSIGNED NOT NULL,
    date           DATE            NOT NULL,
    sleep_hours    DECIMAL(4,1)    NOT NULL,
    bedtime        VARCHAR(5)      NULL COMMENT 'HH:MM',
    wake_time      VARCHAR(5)      NULL COMMENT 'HH:MM',
    quality_score  TINYINT         NULL COMMENT '1-10',
    notes          TEXT            NULL,
    created_at     TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_sleep (user_id, date),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Study Records ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS study_records (
    id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT UNSIGNED NOT NULL,
    date         DATE            NOT NULL,
    hours        DECIMAL(4,1)    NOT NULL,
    subject      VARCHAR(200)    DEFAULT 'General',
    focus_level  TINYINT         NULL COMMENT '1-10',
    notes        TEXT            NULL,
    created_at   TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_study_user_date (user_id, date)
) ENGINE=InnoDB;

-- ── Goals ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS goals (
    id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id       BIGINT UNSIGNED NOT NULL,
    title         VARCHAR(255)    NOT NULL,
    category      VARCHAR(100)    DEFAULT 'General',
    priority      ENUM('low','medium','high','critical') DEFAULT 'medium',
    target_date   DATE            NOT NULL,
    target_value  DECIMAL(10,2)   NULL,
    current_value DECIMAL(10,2)   NULL,
    unit          VARCHAR(50)     NULL,
    description   TEXT            NULL,
    progress      TINYINT         DEFAULT 0 COMMENT '0-100',
    completed     TINYINT(1)      DEFAULT 0,
    created_at    TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_goals_user (user_id, completed, target_date)
) ENGINE=InnoDB;

-- ── Notifications ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT UNSIGNED NOT NULL,
    type       VARCHAR(50)     DEFAULT 'info'
               COMMENT 'info|warning|success|ai|reminder',
    title      VARCHAR(255)    NOT NULL,
    message    TEXT            NOT NULL,
    data       JSON            NULL,
    read_at    TIMESTAMP       NULL,
    created_at TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notif_user_unread (user_id, read_at)
) ENGINE=InnoDB;

-- ── Attendance ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attendance (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT UNSIGNED NOT NULL,
    subject    VARCHAR(200)    NOT NULL,
    date       DATE            NOT NULL,
    status     ENUM('present','absent','late') DEFAULT 'present',
    notes      TEXT            NULL,
    created_at TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_attendance (user_id, subject, date),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_attendance_subject (user_id, subject)
) ENGINE=InnoDB;

-- ── Exercise Logs ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS exercise_logs (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,
    date            DATE            NOT NULL,
    exercise_type   VARCHAR(100)    NOT NULL,
    duration_mins   SMALLINT UNSIGNED NOT NULL,
    calories_burned SMALLINT UNSIGNED NULL,
    notes           TEXT            NULL,
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Diet Logs ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS diet_logs (
    id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT UNSIGNED NOT NULL,
    date         DATE            NOT NULL,
    meal_type    ENUM('breakfast','lunch','dinner','snack') NOT NULL,
    food_items   TEXT            NOT NULL,
    calories     SMALLINT UNSIGNED NULL,
    protein_g    DECIMAL(6,1)    NULL,
    carbs_g      DECIMAL(6,1)    NULL,
    fat_g        DECIMAL(6,1)    NULL,
    created_at   TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Achievements ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS achievements (
    id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT UNSIGNED NOT NULL,
    badge_key    VARCHAR(100)    NOT NULL,
    title        VARCHAR(200)    NOT NULL,
    description  TEXT            NULL,
    earned_at    TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_achievement (user_id, badge_key),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── AI Insights Cache ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_insights (
    id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT UNSIGNED NOT NULL,
    type         VARCHAR(100)    NOT NULL,
    data         JSON            NOT NULL,
    generated_at TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    expires_at   TIMESTAMP       NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_ai_insights (user_id, type, generated_at)
) ENGINE=InnoDB;
