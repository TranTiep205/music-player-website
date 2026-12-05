<?php
session_start();
session_unset();      // Xóa hết biến session
session_destroy();    // Hủy session hoàn toàn
header("Location: login.php");
exit();
?>