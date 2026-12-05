<?php
$host = 'localhost';
$db   = 'musicplayer';
$user = 'root';
$pass = ''; // mặc định XAMPP là rỗng

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    die("Kết nối thất bại: " . $conn->connect_error);
}

$conn->set_charset("utf8");
?>