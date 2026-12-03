<?php
header('Content-Type: application/json');
session_start();
include 'db_config.php';

$data = json_decode(file_get_contents("php://input"), true);

$email = isset($data['email']) ? trim($data['email']) : '';
$password = isset($data['password']) ? trim($data['password']) : '';

if (empty($email) || empty($password)) {
    die(json_encode(['success' => false, 'message' => 'Email and password are required']));
}

// Get user by email
$stmt = $conn->prepare("SELECT id, username, password FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows == 0) {
    die(json_encode(['success' => false, 'message' => 'Invalid email or password']));
}

$user = $result->fetch_assoc();

// Verify password
if (password_verify($password, $user['password'])) {
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['username'] = $user['username'];
    
    // Get current game progress
    $progress_stmt = $conn->prepare("SELECT level, score, game_data FROM game_progress WHERE user_id = ?");
    $progress_stmt->bind_param("i", $user['id']);
    $progress_stmt->execute();
    $progress_result = $progress_stmt->get_result();
    $progress = $progress_result->fetch_assoc();
    
    echo json_encode([
        'success' => true, 
        'message' => 'Login successful',
        'user_id' => $user['id'],
        'username' => $user['username'],
        'progress' => $progress
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid email or password']);
}

$stmt->close();
$conn->close();
?>
