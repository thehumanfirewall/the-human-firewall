CREATE TABLE IF NOT EXISTS users (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 username VARCHAR(80) NOT NULL UNIQUE,
 display_name VARCHAR(160) NOT NULL,
 role ENUM('player','admin') NOT NULL DEFAULT 'player',
 salt CHAR(32) NOT NULL,
 password_hash CHAR(128) NOT NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS sessions (
 token_hash CHAR(64) PRIMARY KEY,
 user_id BIGINT NOT NULL,
 expires_at BIGINT NOT NULL,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS scenarios (
 id INT PRIMARY KEY,
 code CHAR(2) NOT NULL UNIQUE,
 title VARCHAR(150) NOT NULL,
 attack_type VARCHAR(150) NOT NULL
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS levels (
 id INT PRIMARY KEY,
 scenario_id INT NOT NULL,
 level_code CHAR(2) NOT NULL,
 name VARCHAR(100) NOT NULL,
 title VARCHAR(150) NOT NULL,
 UNIQUE(scenario_id,level_code),
 FOREIGN KEY(scenario_id) REFERENCES scenarios(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS challenges (
 id INT PRIMARY KEY,
 level_id INT NOT NULL,
 title VARCHAR(255) NOT NULL,
 FOREIGN KEY(level_id) REFERENCES levels(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS choices (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 challenge_id INT NOT NULL,
 choice_code VARCHAR(80) NOT NULL,
 score INT NULL,
 is_safe BOOLEAN NOT NULL DEFAULT FALSE,
 UNIQUE(challenge_id,choice_code),
 FOREIGN KEY(challenge_id) REFERENCES challenges(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS attempts (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT NOT NULL,
 scenario CHAR(2) NOT NULL,
 level CHAR(2) NOT NULL,
 level_id INT NOT NULL,
 status ENUM('in_progress','completed','abandoned') NOT NULL DEFAULT 'in_progress',
 score INT NULL,
 started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 finished_at TIMESTAMP NULL,
 events_json JSON NOT NULL,
 INDEX idx_attempt_user(user_id,id),
 FOREIGN KEY(user_id) REFERENCES users(id),
 FOREIGN KEY(level_id) REFERENCES levels(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS attempt_events (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 attempt_id BIGINT NOT NULL,
 event_name VARCHAR(80) NOT NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(attempt_id) REFERENCES attempts(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS attempt_decisions (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 attempt_id BIGINT NOT NULL,
 challenge_id INT NOT NULL,
 choice_id BIGINT NOT NULL,
 decided_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(attempt_id) REFERENCES attempts(id) ON DELETE CASCADE,
 FOREIGN KEY(challenge_id) REFERENCES challenges(id),
 FOREIGN KEY(choice_id) REFERENCES choices(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS user_progress (
 user_id BIGINT NOT NULL,
 scenario CHAR(2) NOT NULL,
 level CHAR(2) NOT NULL,
 best_score INT NOT NULL DEFAULT 0,
 completed_count INT NOT NULL DEFAULT 0,
 last_played_at TIMESTAMP NULL,
 PRIMARY KEY(user_id,scenario,level),
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
