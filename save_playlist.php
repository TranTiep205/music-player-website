<?php
session_start();
include 'config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['loggedin']) || $_SESSION['loggedin'] !== true || !isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Chưa đăng nhập']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$user_id = $_SESSION['user_id'];
$songs = $input['songs'] ?? [];

if (!is_array($songs)) {
    echo json_encode(['success' => false, 'message' => 'Dữ liệu không hợp lệ']);
    exit;
}

// Chuyển mảng thành JSON
$song_json = json_encode($songs, JSON_UNESCAPED_UNICODE);

// Lưu vào DB
$stmt = $conn->prepare("INSERT INTO personal_playlists (user_id, song_data) VALUES (?, ?) ON DUPLICATE KEY UPDATE song_data = VALUES(song_data)");
$stmt->bind_param("is", $user_id, $song_json);

if ($stmt->execute()) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => 'Lỗi database: ' . $conn->error]);
}

$stmt->close();
$conn->close();
?>