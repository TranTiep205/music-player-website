<?php session_start(); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login</title>
    <link rel="stylesheet" href="style.css">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600&display=swap" rel="stylesheet">
    <style>
        :root { --bg-color: #ffffff; --text-color: #000000; --player-bg: #f9f9f9; --border-color: #ebebeb; --primary-color: #ec1f55; }
        [data-theme="dark"] { --bg-color: #1a1a1a; --text-color: #ffffff; --player-bg: #2d2d2d; --border-color: #444; }
        body { background-color: var(--bg-color); color: var(--text-color); font-family: 'Poppins', sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; transition: all 0.3s; }
        .login-container { background-color: var(--player-bg); padding: 30px; border-radius: 10px; width: 100%; max-width: 350px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); text-align: center; }
        h2 { margin-bottom: 20px; }
        .form-group { margin-bottom: 15px; text-align: left; }
        label { display: block; margin-bottom: 8px; font-weight: 600; }
        input { width: 100%; padding: 12px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--bg-color); color: var(--text-color); font-size: 15px; box-sizing: border-box; }
        button { width: 100%; padding: 12px; background: var(--primary-color); color: white; border: none; border-radius: 6px; font-size: 16px; cursor: pointer; margin-top: 10px; }
        button:hover { background: #c01043; }
        .error { color: #e74c3c; margin-top: 10px; font-size: 14px; display: none; }
        .register-link { margin-top: 20px; font-size: 14px; }
        .register-link a { color: var(--primary-color); text-decoration: none; }
        .toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); background: #4CAF50; color: white; padding: 16px 30px; border-radius: 6px; visibility: hidden; z-index: 1000; }
        .toast.show { visibility: visible; animation: fade 3s forwards; }
        @keyframes fade { 0%,100% { opacity: 0; } 10%,90% { opacity: 1; } }
    </style>
</head>
<body>
    <div class="login-container">
        <h2>Đăng Nhập</h2>
        <form id="loginForm">
            <div class="form-group">
                <label>Tên đăng nhập</label>
                <input type="text" name="username" required autocomplete="username">
            </div>
            <div class="form-group">
                <label>Mật khẩu</label>
                <input type="password" name="password" required autocomplete="current-password">
            </div>
            <button type="submit">Đăng Nhập</button>
            <div id="errorMsg" class="error">Sai tên đăng nhập hoặc mật khẩu!</div>
        </form>
        <div class="register-link">
            Chưa có tài khoản? <a href="register.php">Đăng ký ngay</a>
        </div>
    </div>

    <div id="toast" class="toast">Đăng nhập thành công! Đang chuyển...</div>

    <script>
        const form = document.getElementById('loginForm');
        const errorMsg = document.getElementById('errorMsg');
        const toast = document.getElementById('toast');

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);

            const res = await fetch('process_login.php', {
                method: 'POST',
                body: formData
            });

            const result = await res.text();

            if (result.trim() === 'success') {
                toast.textContent = 'Đăng nhập thành công!';
                toast.classList.add('show');
                setTimeout(() => location.href = 'index.php', 1500);
            } else {
                errorMsg.style.display = 'block';
            }
        });
    </script>
</body>
</html>