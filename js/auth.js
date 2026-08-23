// ===== АВТОРИЗАЦИЯ =====

// Функция переключения форм
function showAuthForm(type) {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const loginTab = document.getElementById('tab-login');
    const registerTab = document.getElementById('tab-register');
    
    // Скрываем обе формы
    loginForm.style.display = 'none';
    registerForm.style.display = 'none';
    
    // Убираем активные классы
    loginTab.classList.remove('active');
    registerTab.classList.remove('active');
    
    // Показываем нужную форму
    if (type === 'login') {
        loginForm.style.display = 'block';
        loginForm.classList.add('active');
        loginTab.classList.add('active');
    } else if (type === 'register') {
        registerForm.style.display = 'block';
        registerForm.classList.add('active');
        registerTab.classList.add('active');
    }
}

// Функция входа
function login(event) {
    event.preventDefault();
    
    const id = document.getElementById('login-id').value.trim();
    const password = document.getElementById('login-password').value;
    
    if (!id || !password) {
        showMessage('Ошибка', 'Заполните все поля', 'error');
        return;
    }
    
    const user = DB.login(id, password);
    
    if (user) {
        showMessage('Успех', 'Добро пожаловать в Империю!', 'success');
        setTimeout(() => {
            window.location.href = 'planet.html';
        }, 1000);
    } else {
        showMessage('Ошибка', 'Неверный ID или пароль', 'error');
    }
}

// Функция регистрации
function register(event) {
    event.preventDefault();
    
    // Получаем значения полей
    const name = document.getElementById('reg-name').value.trim();
    const birthdate = document.getElementById('reg-birthdate').value;
    const email = document.getElementById('reg-email').value.trim();
    const province = document.getElementById('reg-province').value;
    const password = document.getElementById('reg-password').value;
    const passwordConfirm = document.getElementById('reg-password-confirm').value;
    const agreeConstitution = document.getElementById('reg-agree').checked;
    const agreeData = document.getElementById('reg-data-agree').checked;
    
    // Валидация
    if (!name || !birthdate || !email || !province || !password || !passwordConfirm) {
        showMessage('Ошибка', 'Заполните все поля', 'error');
        return;
    }
    
    if (name.length < 3) {
        showMessage('Ошибка', 'Имя должно содержать минимум 3 символа', 'error');
        return;
    }
    
    if (!email.includes('@')) {
        showMessage('Ошибка', 'Введите корректный email', 'error');
        return;
    }
    
    if (password !== passwordConfirm) {
        showMessage('Ошибка', 'Пароли не совпадают', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage('Ошибка', 'Пароль должен быть минимум 6 символов', 'error');
        return;
    }
    
    if (!agreeConstitution) {
        showMessage('Ошибка', 'Необходимо принять Конституцию', 'error');
        return;
    }
    
    if (!agreeData) {
        showMessage('Ошибка', 'Необходимо согласие на обработку данных', 'error');
        return;
    }
    
    // Создаем заявку
    const applicationData = {
        name: name,
        birthdate: birthdate,
        email: email,
        province: province,
        password: password
    };
    
    const applicationId = DB.submitApplication(applicationData);
    
    if (applicationId) {
        showMessage('Заявка подана!', 'Ожидайте одобрения Императора. ID заявки: ' + applicationId, 'success');
        
        // Очищаем форму
        document.getElementById('reg-name').value = '';
        document.getElementById('reg-birthdate').value = '';
        document.getElementById('reg-email').value = '';
        document.getElementById('reg-province').value = '';
        document.getElementById('reg-password').value = '';
        document.getElementById('reg-password-confirm').value = '';
        document.getElementById('reg-agree').checked = false;
        document.getElementById('reg-data-agree').checked = false;
        
        // Переключаем на форму входа
        setTimeout(() => {
            showAuthForm('login');
        }, 2000);
    }
}

// Функция отображения сообщений
function showMessage(title, message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `auth-message ${type}`;
    messageDiv.innerHTML = `
        <div class="message-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</div>
        <div class="message-content">
            <h4>${title}</h4>
            <p>${message}</p>
        </div>
        <button class="message-close" onclick="this.parentElement.remove()">✕</button>
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', function() {
    // Показываем форму входа по умолчанию
    showAuthForm('login');
    
    // Обработка ошибки загрузки флага
    const flag = document.getElementById('auth-flag');
    if (flag) {
        flag.onerror = function() {
            this.style.display = 'none';
            this.parentElement.innerHTML = '<div style="font-size:80px;">🏴</div>';
        };
    }
});