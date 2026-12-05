<?php session_start(); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Register</title>
    <link rel="stylesheet" href="style.css">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600&display=swap" rel="stylesheet">
    <style>
        body { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); margin: 0; height: 100vh; display: flex; justify-content: center; align-items: center; }
        .login-container { background: white; padding: 40px; border-radius: 15px; box-shadow: 0 15px 35px rgba(0,0,0,0.2); width: 100%; max-width: 380px; }
        h2 { text-align: center; color: #333; margin-bottom: 30px; }
        input { width: 100%; padding: 12px; margin: 10px 0; border: 1px solid #ddd; border-radius: 8px; font-size: 15px; box-sizing: border-box; }
        button { width: 100%; padding: 13px; background: #667eea; color: white; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; }
        button:hover { background: #5a6fd8; }
        .error { color: red; font-size: 14px; text-align: center; margin-top: 10px; display: none; }
        .success { color: green; font-size: 14px; text-align: center; margin-top: 10px; display: none; }
        a { color: #667eea; text-decoration: none; display: block; text-align: center; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="login-container">
        <h2>Đăng Ký Tài Khoản</h2>
        <form id="registerForm">
            <input type="text" name="username" placeholder="Tên đăng nhập" required>
            <input type="password" name="password" placeholder="Mật khẩu" required>
            <input type="password" name="confirm_password" placeholder="Nhập lại mật khẩu" required>
            <button type="submit">Đăng Ký</button>
            <div id="errorMsg" class="error"></div>
            <div id="successMsg" class="success">Đăng ký thành công! Đang chuyển về đăng nhập...</div>
        </form>
        <a href="login.php">Đã có tài khoản? Đăng nhập</a>
    </div>

    <script>
        document.getElementById('registerForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const pass1 = formData.get('password');
            const pass2 = formData.get('confirm_password');
            if (pass1 !== pass2) {
                document.getElementById('errorMsg').textContent = 'Mật khẩu không khớp!';
                document.getElementById('errorMsg').style.display = 'block';
                return;
            }
            const res = await fetch('process_register.php', { method: 'POST', body: formData });
            const text = await res.text();
            if (text.trim() === 'success') {
                document.getElementById('successMsg').style.display = 'block';
                setTimeout(() => location.href = 'login.php', 2000);
            } else {
                document.getElementById('errorMsg').textContent = text;
                document.getElementById('errorMsg').style.display = 'block';
            }
        });
    </script>
</body>
</html>