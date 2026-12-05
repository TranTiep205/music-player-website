<?php
session_start();
header('Content-Type: application/json');
include 'config.php';

$data = [
    'isLoggedIn' => false,
    'user_id' => null,
    'personalPlaylistSongs' => []
];

if (isset($_SESSION['loggedin']) && $_SESSION['loggedin'] === true && isset($_SESSION['user_id'])) {
    $data['isLoggedIn'] = true;
    $data['user_id'] = $_SESSION['user_id'];

    $user_id = $_SESSION['user_id'];

    // DÙNG PREPARED STATEMENT – AN TOÀN TUYỆT ĐỐI
    $stmt = $conn->prepare("SELECT song_data FROM personal_playlists WHERE user_id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result && $row = $result->fetch_assoc()) {
        $decoded = json_decode($row['song_data'], true);
        $data['personalPlaylistSongs'] = $decoded ?? [];
    }

    $stmt->close();
}

echo json_encode($data);
?>