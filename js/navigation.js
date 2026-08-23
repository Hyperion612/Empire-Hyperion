// ===== НАВИГАЦИЯ И АВТОРИЗАЦИЯ =====
document.addEventListener('DOMContentLoaded', function() {
    const user = DB.checkAuth();
    
    if (!user) {
        return;
    }
    
    // Отображение информации о пользователе
    const userName = document.getElementById('user-name');
    const userRank = document.getElementById('user-rank');
    const userAvatar = document.getElementById('user-avatar');
    
    if (userName) userName.textContent = user.name;
    if (userRank) userRank.textContent = user.rank;
    if (userAvatar) {
        userAvatar.textContent = user.rank === 'ИМПЕРАТОР' ? '👑' : '👤';
    }
    
    // Показ ссылки на кабинет Императора
    if (DB.isEmperor(user)) {
        const emperorLinks = document.querySelectorAll('.emperor-link');
        emperorLinks.forEach(link => {
            link.style.display = 'block';
        });
    }
    
    // Загрузка данных
    updateStats();
    loadNews();
});

function logout() {
    DB.logout();
}

function updateStats() {
    const populationCount = document.getElementById('population-count');
    if (populationCount) {
        const citizens = Object.keys(DB.citizens).length;
        populationCount.textContent = citizens;
    }
    
    const provinceCount = document.getElementById('province-count');
    if (provinceCount) {
        provinceCount.textContent = Object.keys(DB.provinces).length;
    }
}

function loadNews() {
    const newsTicker = document.getElementById('news-ticker');
    if (newsTicker) {
        newsTicker.innerHTML = '';
        
        DB.news.slice(0, 5).forEach(news => {
            const newsItem = document.createElement('p');
            newsItem.textContent = `📢 ${news.title}`;
            newsTicker.appendChild(newsItem);
        });
        
        if (DB.news.length === 0) {
            newsTicker.innerHTML = '<p>Новостей пока нет</p>';
        }
    }
}

function enterCapital() {
    window.location.href = 'government.html';
}

function showNotification(title, message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-icon">${type === 'success' ? '✅' : 'ℹ️'}</div>
        <div class="notification-content">
            <h4>${title}</h4>
            <p>${message}</p>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">✕</button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}