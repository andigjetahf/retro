<?php
header('Content-Type: application/json');
session_start();
include 'db_config.php';

if (!isset($_SESSION['user_id'])) {
    die(json_encode(['success' => false, 'message' => 'Not logged in']));
}

$user_id = $_SESSION['user_id'];

$stmt = $conn->prepare("SELECT level, score, game_data FROM game_progress WHERE user_id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $progress = $result->fetch_assoc();
    $progress['game_data'] = json_decode($progress['game_data'], true);
    echo json_encode(['success' => true, 'progress' => $progress]);
} else {
    echo json_encode(['success' => false, 'message' => 'No progress found']);
}

$stmt->close();
$conn->close();
?>
