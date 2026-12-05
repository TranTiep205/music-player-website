<?php
session_start();
include 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    exit();
}

$username = trim($_POST['username'] ?? '');
$password = $_POST['password'] ?? '';

if ($username === '' || $password === '') {
    echo 'Vui lòng nhập đầy đủ thông tin!';
    exit();
}

// Lấy thông tin user từ DB
$stmt = $conn->prepare("SELECT id, password FROM users WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 1) {
    $user = $result->fetch_assoc();
    
    // Kiểm tra mật khẩu bằng password_verify
    if (password_verify($password, $user['password'])) {
        // ĐĂNG NHẬP THÀNH CÔNG
        $_SESSION['loggedin'] = true;
        $_SESSION['user_id']   = $user['id'];
        $_SESSION['username']  = $username;
        
        echo 'success';  // JS sẽ nhận được và chuyển hướng
    } else {
        echo 'Sai mật khẩu!';
    }
} else {
    echo 'Tài khoản không tồn tại!';
}

$stmt->close();
?>