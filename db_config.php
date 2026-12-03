<?php
// Database Configuration
$servername = "localhost";
$db_user = "root";
$db_password = "";
$dbname = "game_db";

// Create connection
$conn = new mysqli($servername, $db_user, $db_password, $dbname);

// Check connection
if ($conn->connect_error) {
    die(json_encode(['success' => false, 'message' => 'Connection failed: ' . $conn->connect_error]));
}

$conn->set_charset("utf8");
?>
