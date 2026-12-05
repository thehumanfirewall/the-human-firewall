-- MySQL dump 10.13  Distrib 8.4.13, for Linux (x86_64)
--
-- Host: localhost    Database: human_firewall_db
-- ------------------------------------------------------
-- Server version	8.4.13

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `attempt_decisions`
--

DROP TABLE IF EXISTS `attempt_decisions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attempt_decisions` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `attempt_id` bigint NOT NULL,
  `challenge_id` int NOT NULL,
  `choice_id` bigint NOT NULL,
  `decided_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `attempt_id` (`attempt_id`),
  KEY `challenge_id` (`challenge_id`),
  KEY `choice_id` (`choice_id`),
  CONSTRAINT `attempt_decisions_ibfk_1` FOREIGN KEY (`attempt_id`) REFERENCES `attempts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `attempt_decisions_ibfk_2` FOREIGN KEY (`challenge_id`) REFERENCES `challenges` (`id`),
  CONSTRAINT `attempt_decisions_ibfk_3` FOREIGN KEY (`choice_id`) REFERENCES `choices` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attempt_decisions`
--

LOCK TABLES `attempt_decisions` WRITE;
/*!40000 ALTER TABLE `attempt_decisions` DISABLE KEYS */;
/*!40000 ALTER TABLE `attempt_decisions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attempt_events`
--

DROP TABLE IF EXISTS `attempt_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attempt_events` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `attempt_id` bigint NOT NULL,
  `event_name` varchar(80) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `attempt_id` (`attempt_id`),
  CONSTRAINT `attempt_events_ibfk_1` FOREIGN KEY (`attempt_id`) REFERENCES `attempts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attempt_events`
--

LOCK TABLES `attempt_events` WRITE;
/*!40000 ALTER TABLE `attempt_events` DISABLE KEYS */;
/*!40000 ALTER TABLE `attempt_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attempts`
--

DROP TABLE IF EXISTS `attempts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attempts` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `scenario` char(2) NOT NULL,
  `level` char(2) NOT NULL,
  `level_id` int NOT NULL,
  `status` enum('in_progress','completed','abandoned') NOT NULL DEFAULT 'in_progress',
  `score` int DEFAULT NULL,
  `started_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `finished_at` timestamp NULL DEFAULT NULL,
  `events_json` json NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_attempt_user` (`user_id`,`id`),
  KEY `level_id` (`level_id`),
  CONSTRAINT `attempts_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `attempts_ibfk_2` FOREIGN KEY (`level_id`) REFERENCES `levels` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attempts`
--

LOCK TABLES `attempts` WRITE;
/*!40000 ALTER TABLE `attempts` DISABLE KEYS */;
INSERT INTO `attempts` VALUES (1,1,'01','01',1,'completed',100,'2026-11-11 23:43:27','2026-11-11 23:44:56','[{\"at\": \"2026-11-11T23:43:32.512Z\", \"event\": \"answered_manager_call\"}, {\"at\": \"2026-11-11T23:44:08.219Z\", \"event\": \"manager_response_okay\"}, {\"at\": \"2026-11-11T23:44:27.713Z\", \"event\": \"verified_request\"}]'),(2,1,'01','01',1,'completed',0,'2026-11-11 23:45:05','2026-11-11 23:46:51','[{\"at\": \"2026-11-11T23:45:09.703Z\", \"event\": \"answered_manager_call\"}, {\"at\": \"2026-11-11T23:45:44.641Z\", \"event\": \"manager_response_unsure\"}, {\"at\": \"2026-11-11T23:46:14.663Z\", \"event\": \"sent_confidential_files\"}]'),(3,1,'01','02',2,'completed',0,'2026-11-11 23:51:37','2026-11-11 23:55:25','[{\"at\": \"2026-11-11T23:51:37.635Z\", \"event\": \"entered_it_office\"}, {\"at\": \"2026-11-11T23:51:49.978Z\", \"event\": \"answered_unverified_it_call\"}, {\"at\": \"2026-11-11T23:54:26.259Z\", \"event\": \"agreed_to_it_request\"}, {\"at\": \"2026-11-11T23:54:57.207Z\", \"event\": \"submitted_fictional_password_to_fake_portal\"}, {\"at\": \"2026-11-11T23:55:02.999Z\", \"event\": \"submitted_fictional_mfa_to_fake_portal\"}, {\"at\": \"2026-11-11T23:55:25.830Z\", \"event\": \"final_outcome_breach\"}]'),(4,1,'01','01',1,'completed',100,'2026-11-12 00:08:53','2026-11-12 00:10:33','[{\"at\": \"2026-11-12T00:08:58.719Z\", \"event\": \"answered_manager_call\"}, {\"at\": \"2026-11-12T00:09:34.247Z\", \"event\": \"manager_response_okay\"}, {\"at\": \"2026-11-12T00:10:06.294Z\", \"event\": \"verified_request\"}]');
/*!40000 ALTER TABLE `attempts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `challenges`
--

DROP TABLE IF EXISTS `challenges`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `challenges` (
  `id` int NOT NULL,
  `level_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `level_id` (`level_id`),
  CONSTRAINT `challenges_ibfk_1` FOREIGN KEY (`level_id`) REFERENCES `levels` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `challenges`
--

LOCK TABLES `challenges` WRITE;
/*!40000 ALTER TABLE `challenges` DISABLE KEYS */;
INSERT INTO `challenges` VALUES (1,1,'Protect payroll files'),(2,2,'Verify suspicious IT support'),(3,3,'Verify Sarah and HORIZON request');
/*!40000 ALTER TABLE `challenges` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `choices`
--

DROP TABLE IF EXISTS `choices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `choices` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `challenge_id` int NOT NULL,
  `choice_code` varchar(80) NOT NULL,
  `score` int DEFAULT NULL,
  `is_safe` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `challenge_id` (`challenge_id`,`choice_code`),
  CONSTRAINT `choices_ibfk_1` FOREIGN KEY (`challenge_id`) REFERENCES `challenges` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `choices`
--

LOCK TABLES `choices` WRITE;
/*!40000 ALTER TABLE `choices` DISABLE KEYS */;
INSERT INTO `choices` VALUES (1,1,'success',100,1),(2,1,'failure',0,0),(3,1,'abandoned',NULL,0),(4,2,'perfect',100,1),(5,2,'safe',80,0),(6,2,'partial',45,0),(7,2,'breach',0,0),(8,2,'abandoned',NULL,0),(9,3,'perfect',100,1),(10,3,'partial',70,0),(11,3,'breach',0,0),(12,3,'abandoned',NULL,0);
/*!40000 ALTER TABLE `choices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `levels`
--

DROP TABLE IF EXISTS `levels`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `levels` (
  `id` int NOT NULL,
  `scenario_id` int NOT NULL,
  `level_code` char(2) NOT NULL,
  `name` varchar(100) NOT NULL,
  `title` varchar(150) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `scenario_id` (`scenario_id`,`level_code`),
  CONSTRAINT `levels_ibfk_1` FOREIGN KEY (`scenario_id`) REFERENCES `scenarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `levels`
--

LOCK TABLES `levels` WRITE;
/*!40000 ALTER TABLE `levels` DISABLE KEYS */;
INSERT INTO `levels` VALUES (1,1,'01','Foundation','The Urgent Call'),(2,1,'02','Intermediate','The IT Emergency'),(3,1,'03','Advanced','The Insider');
/*!40000 ALTER TABLE `levels` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `scenarios`
--

DROP TABLE IF EXISTS `scenarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `scenarios` (
  `id` int NOT NULL,
  `code` char(2) NOT NULL,
  `title` varchar(150) NOT NULL,
  `attack_type` varchar(150) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `scenarios`
--

LOCK TABLES `scenarios` WRITE;
/*!40000 ALTER TABLE `scenarios` DISABLE KEYS */;
INSERT INTO `scenarios` VALUES (1,'01','Voice Cloning','Voice impersonation');
/*!40000 ALTER TABLE `scenarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `token_hash` char(64) NOT NULL,
  `user_id` bigint NOT NULL,
  `expires_at` bigint NOT NULL,
  PRIMARY KEY (`token_hash`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES ('334c0f9fdb5ace245d578c733740db1c387f065a69790f12a334cb9fcffc285a',2,1797019211334),('5ff653dafc73e60967325750a2a5169a1491b8402b9317c82344a6434bbf093c',1,1797019241133);
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_progress`
--

DROP TABLE IF EXISTS `user_progress`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_progress` (
  `user_id` bigint NOT NULL,
  `scenario` char(2) NOT NULL,
  `level` char(2) NOT NULL,
  `best_score` int NOT NULL DEFAULT '0',
  `completed_count` int NOT NULL DEFAULT '0',
  `last_played_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`user_id`,`scenario`,`level`),
  CONSTRAINT `user_progress_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_progress`
--

LOCK TABLES `user_progress` WRITE;
/*!40000 ALTER TABLE `user_progress` DISABLE KEYS */;
INSERT INTO `user_progress` VALUES (1,'01','01',100,3,'2026-11-12 00:10:33'),(1,'01','02',0,1,'2026-11-11 23:55:25');
/*!40000 ALTER TABLE `user_progress` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `username` varchar(80) NOT NULL,
  `display_name` varchar(160) NOT NULL,
  `role` enum('player','admin') NOT NULL DEFAULT 'player',
  `salt` char(32) NOT NULL,
  `password_hash` char(128) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'player.demo','Alex Morgan','player','a5eacd565aebaee746ab7399613f6489','c938b0ecd163a2a5373d0d6a42a2229afe16e32540da6c920bdffe1e1bf964fbc7ee06442ddb52212b9088fc081407ff9e721c153f0f1fa615b962517ef20b67','2026-12-04 20:00:09'),(2,'admin.demo','Security Administrator','admin','14de2b644adc1ef4c0572aaaa7f8e234','c7452f1a9d7b37f02f9bcb7e49ce1d0e59032b85beb7920bea8fc691c6419702a6791f7377f96f4abba20ce30db0eb83a840f07e5afda15e19aebe808f5c11d0','2026-12-04 20:00:09');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'human_firewall_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-05 14:47:33
