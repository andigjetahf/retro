<?php
echo "✓ XAMPP is working!<br>";
echo "Server Time: " . date("Y-m-d H:i:s") . "<br>";
echo "PHP Version: " . phpversion() . "<br><br>";

// Try to connect to database
$conn = new mysqli("localhost", "root", "");
if ($conn->connect_error) {
    echo "✗ MySQL Connection Failed: " . $conn->connect_error;
} else {
    echo "✓ MySQL Connection Successful!<br>";
    
    // Check if game_db exists
    $result = $conn->query("SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = 'game_db'");
    if ($result->num_rows > 0) {
        echo "✓ game_db database exists!<br>";
    } else {
        echo "✗ game_db database NOT found. Run db_setup.php first.";
    }
}
?>
