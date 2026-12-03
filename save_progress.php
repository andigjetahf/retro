<?php
header('Content-Type: application/json');
session_start();
include 'db_config.php';

if (!isset($_SESSION['user_id'])) {
    die(json_encode(['success' => false, 'message' => 'Not logged in']));
}

$data = json_decode(file_get_contents("php://input"), true);

$user_id = $_SESSION['user_id'];
$level = isset($data['level']) ? intval($data['level']) : 0;
$score = isset($data['score']) ? intval($data['score']) : 0;
$game_data = isset($data['game_data']) ? json_encode($data['game_data']) : json_encode([]);

// Update or insert game progress
$stmt = $conn->prepare("
    INSERT INTO game_progress (user_id, level, score, game_data) 
    VALUES (?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE 
    level=VALUES(level), 
    score=VALUES(score), 
    game_data=VALUES(game_data)
");

$stmt->bind_param("iis", $user_id, $level, $score, $game_data);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Game progress saved']);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to save: ' . $conn->error]);
}

$stmt->close();
$conn->close();
?>
