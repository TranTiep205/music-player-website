<?php
// get_top_songs.php - PHIÊN BẢN HOÀN HẢO 100%
session_start();
include 'config.php';
header('Content-Type: application/json');

$stats = [];

try {
    // LẤY TẤT CẢ DÒNG, DÙ CÓ RỖNG HAY KHÔNG
    $result = $conn->query("SELECT song_data FROM personal_playlists");

    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $json = $row['song_data'] ?? '';
            
            // Bỏ qua nếu rỗng hoặc không phải JSON hợp lệ
            if (empty($json) || $json === '[]' || $json === 'null') {
                continue;
            }

            $playlist = json_decode($json, true);
            if (!is_array($playlist)) {
                continue;
            }

            foreach ($playlist as $song) {
                if (!isset($song['name'])) continue;

                $key = $song['name'] . '|||' . ($song['singer'] ?? 'Unknown Singer');

                if (!isset($stats[$key])) {
                    $stats[$key] = [
                        'name'   => $song['name'],
                        'singer' => $song['singer'] ?? 'Unknown Singer',
                        'image'  => $song['image'] ?? './assets/image/default.jpg',
                        'likes'  => 0
                    ];
                }
                $stats[$key]['likes']++;
            }
        }
    }

    // Sắp xếp giảm dần theo lượt thích
    $top = array_values($stats);
    usort($top, fn($a, $b) => $b['likes'] <=> $a['likes']);

    // Cấu hình số lượng bài hiển thị trong BXH
    $limit = 5; // ← Muốn đổi thành 3, 7, 10… chỉ sửa số này là xong!

    $topLimited = array_slice($top, 0, $limit);

    echo json_encode($topLimited);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Server error']);
}
?>