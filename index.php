<?php 
session_start(); 
if (!isset($_SESSION['loggedin']) || $_SESSION['loggedin'] !== true) {
    header("Location: login.php");
    exit();
}
?>

<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Music Player</title>
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.2/css/all.min.css">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-color: #ffffff;
            --text-color: #000000;
            --player-bg: #f9f9f9;
            --primary-color: #ff3366;
            --border-color: #ddd;
            --secondary-text: #888;
        }
        [data-theme="dark"] {
            --bg-color: #1a1a1a;
            --text-color: #ffffff;
            --player-bg: #2d2d2d;
            --border-color: #444;
            --secondary-text: #aaa;
        }
        body {
            background-color: var(--bg-color);
            color: var(--text-color);
            font-family: 'Poppins', sans-serif;
            margin: 0;
            padding: 0;
            transition: all 0.3s;
        }

        /* BẢNG XẾP HẠNG – CỐ ĐỊNH BÊN TRÁI (giống playlist-management nhưng bên trái) */
        .top-chart-container {
            position: fixed;
            top: 60px;
            left: 10px;
            width: 30%;
            max-width: 400px;
            min-width: 250px;
            height: 60vh;
            padding: 10px;
            background-color: var(--player-bg);
            border: 1px solid var(--border-color);
            border-radius: 5px;
            z-index: 2;
            overflow: hidden;
            transition: opacity 0.3s ease;
            box-shadow: 0 8px 32px rgba(0,0,0,0.3);
        }
        @media (max-width: 768px) {
            .top-chart-container { display: none; }
        }

        .top-chart-container h3 {
            font-size: 16px;
            color: var(--primary-color);
            margin: 0 0 12px 0;
            text-align: center;
            font-weight: bold;
        }

        #topSongsList {
            max-height: calc(100% - 40px);
            overflow-y: auto;
            padding-right: 5px;
        }

        .top-song {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 10px;
            background-color: rgba(255,255,255,0.05);
            border-radius: 8px;
            margin-bottom: 8px;
            transition: all 0.3s;
        }
        [data-theme="dark"] .top-song {
            background-color: rgba(255,255,255,0.08);
        }
        .top-song:hover {
            background-color: rgba(255,51,102,0.15);
            transform: translateX(6px);
        }
        .top-song .rank {
            font-size: 20px;
            font-weight: bold;
            width: 36px;
            text-align: center;
            background: linear-gradient(135deg, #ff3366, #ff6b9d);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .top-song .thumb {
            width: 48px;
            height: 48px;
            border-radius: 10px;
            background-size: cover;
            background-position: center;
            flex-shrink: 0;
        }
        .top-song .info h4 {
            margin: 0;
            font-size: 14.5px;
            color: var(--text-color);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .top-song .info p {
            margin: 3px 0 0;
            font-size: 12.5px;
            opacity: 0.8;
        }
        .top-song .likes {
            margin-left: auto;
            font-size: 16px;
            font-weight: bold;
            color: #ff6b9d;
        }
       
    </style>
</head>
<body>

    <div id="loginRequired" class="login-required" style="display:none; text-align:center; padding:80px;">
        <h2>Vui lòng đăng nhập để sử dụng Music Player</h2>
        <a href="login.php">Đi đến Login</a>
    </div>

    <div id="playerContainer" class="player" style="display:none;">

        <!-- Volume cố định góc trên trái -->
        <div class="volume-control" style="position:fixed; top:10px; left:10px; z-index:10;">
            <i class="fas fa-volume-up" id="volumeIcon"></i>
            <input type="range" id="volume" min="0" max="1" step="0.01" value="1">
        </div>

        <!-- BẢNG XẾP HẠNG – CỐ ĐỊNH BÊN TRÁI -->
        <div class="top-chart-container">
            <h3>TOP HOT NHẤT</h3>
            <div id="topSongsList">
                <p style="text-align:center; opacity:0.6; padding:40px 0; color:#aaa; font-size:14px;">
                    Đang tải bảng xếp hạng...
                </p>
            </div>
        </div>

        <!-- MY PLAYLIST – CỐ ĐỊNH BÊN PHẢI (giữ nguyên) -->
        <div class="playlist-management">
            <h3>My Playlist</h3>
            <button id="addToPlaylistBtn">Add Current Song</button>
            <div id="personalPlaylist" class="personal-playlist"></div>
        </div>

        <!-- NỘI DUNG CHÍNH GIỮA -->
        <div class="player-content">
            <div class="dashboard">
                <div class="top-controls">
        <!-- Thanh trượt Dark Mode -->
        <div class="theme-switch">
            <input type="checkbox" id="themeToggle">
            <label for="themeToggle" class="slider"></label>
        </div>

        <!-- Nút Logout – chỉ 1 cái duy nhất -->
        <button id="logoutBtn" class="btn-logout">Logout</button>
        </div>
                <header><h4>Now playing:</h4><h2 id="songTitle">Nevada</h2></header>
                <div class="cd"><div class="cd-thumb" style="background-image: url('./assets/image/song1.jpg')"></div></div>
                <div class="control">
                    <div class="btn btn-repeat"><i class="fas fa-redo"></i></div>
                    <div class="btn btn-prev"><i class="fas fa-step-backward"></i></div>
                    <div class="btn btn-toggle-play"><i class="fas fa-pause icon-pause"></i><i class="fas fa-play icon-play"></i></div>
                    <div class="btn btn-next"><i class="fas fa-step-forward"></i></div>
                    <div class="btn btn-random"><i class="fas fa-random"></i></div>
                </div>
                <input id="progress" class="progress" type="range" value="0" step="1" min="0" max="100">
                <div class="time-display"><span class="current-time">0:00</span><span class="duration">0:00</span></div>
                <div class="search-filter">
                    <input type="text" id="searchInput" placeholder="Search by name or singer...">
                    <select id="filterSelect"><option value="all">All</option><option value="name">Name</option><option value="singer">Singer</option></select>
                </div>
                <audio id="audio" src="" preload="metadata"></audio>
            </div>

            <div class="playlist">
                <div class="song">
                <div class="thumb" style="background-image: url('https://i.ytimg.com/vi/jTLhQf5KJSc/maxresdefault.jpg')"></div>
                <div class="body">
                    <h3 class="title">Music name</h3>
                    <p class="author">Singer</p>
                </div>
                <div class="option">
                    <i class="fas fa-ellipsis-h"></i>
                </div>
            </div>
            <div class="song">
                <div class="thumb" style="background-image: url('https://i.ytimg.com/vi/jTLhQf5KJSc/maxresdefault.jpg')"></div>
                <div class="body">
                    <h3 class="title">Music name</h3>
                    <p class="author">Singer</p>
                </div>
                <div class="option">
                    <i class="fas fa-ellipsis-h"></i>
                </div>
            </div>
            <div class="song">
                <div class="thumb" style="background-image: url('https://i.ytimg.com/vi/jTLhQf5KJSc/maxresdefault.jpg')"></div>
                <div class="body">
                    <h3 class="title">Music name</h3>
                    <p class="author">Singer</p>
                </div>
                <div class="option">
                    <i class="fas fa-ellipsis-h"></i>
                </div>
            </div>
        </div>
    </div>

    <div id="toast" class="toast">Logout successful!</div>
    <script src="main.js"></script>

    <script>
  const toggle = document.getElementById('themeToggle');
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
    toggle.checked = true;
  }
  toggle.addEventListener('change', () => {
    if (toggle.checked) {
      document.body.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
    }
  });
</script>
</body>
</html>