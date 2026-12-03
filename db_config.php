<?php
// Database Configuration
$servername = getenv('DB_HOST') ?: 'db';
$db_user = getenv('DB_USER') ?: 'game_user';
$db_password = getenv('DB_PASSWORD') ?: 'game_password_change_me';
$dbname = getenv('DB_NAME') ?: 'game_db';

// Create connection
$conn = null;
for ($attempt = 0; $attempt < 30; $attempt++) {
    mysqli_report(MYSQLI_REPORT_OFF);
    $conn = new mysqli($servername, $db_user, $db_password, $dbname);
    if (!$conn->connect_error) {
        break;
    }
    usleep(1000000);
}

if (!$conn || $conn->connect_error) {
    http_response_code(503);
    die(json_encode(['success' => false, 'message' => 'Database is unavailable']));
}

$conn->set_charset("utf8");
$conn->query("CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)");
$conn->query("CREATE TABLE IF NOT EXISTS game_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    level INT DEFAULT 0,
    score INT DEFAULT 0,
    game_data TEXT,
    last_played TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_user_progress (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)");
?>
