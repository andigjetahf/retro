<?php
header('Content-Type: application/json');
include 'db_config.php';

$data = json_decode(file_get_contents("php://input"), true);

$username = isset($data['username']) ? trim($data['username']) : '';
$email = isset($data['email']) ? trim($data['email']) : '';
$password = isset($data['password']) ? trim($data['password']) : '';

if (empty($username) || empty($email) || empty($password)) {
    die(json_encode(['success' => false, 'message' => 'All fields are required']));
}

// Validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    die(json_encode(['success' => false, 'message' => 'Invalid email format']));
}

// Check if email already exists
$check_email = $conn->prepare("SELECT id FROM users WHERE email = ?");
$check_email->bind_param("s", $email);
$check_email->execute();
$result = $check_email->get_result();

if ($result->num_rows > 0) {
    die(json_encode(['success' => false, 'message' => 'Email already registered']));
}

// Check if username already exists
$check_user = $conn->prepare("SELECT id FROM users WHERE username = ?");
$check_user->bind_param("s", $username);
$check_user->execute();
$result = $check_user->get_result();

if ($result->num_rows > 0) {
    die(json_encode(['success' => false, 'message' => 'Username already taken']));
}

// Hash password
$hashed_password = password_hash($password, PASSWORD_DEFAULT);

// Insert user
$stmt = $conn->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
$stmt->bind_param("sss", $username, $email, $hashed_password);

if ($stmt->execute()) {
    $user_id = $stmt->insert_id;
    
    // Create empty game progress record
    $progress_stmt = $conn->prepare("INSERT INTO game_progress (user_id, level, score, game_data) VALUES (?, 0, 0, ?)");
    $empty_data = json_encode(['game_state' => 'new']);
    $progress_stmt->bind_param("is", $user_id, $empty_data);
    $progress_stmt->execute();
    
    echo json_encode(['success' => true, 'message' => 'Account created successfully! Please login.']);
} else {
    echo json_encode(['success' => false, 'message' => 'Registration failed: ' . $conn->error]);
}

$stmt->close();
$conn->close();
?>
