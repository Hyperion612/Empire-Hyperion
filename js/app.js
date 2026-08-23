// ===== ОБЩИЕ ФУНКЦИИ ПРИЛОЖЕНИЯ =====

// Функции для Казначейства
function sendMoney() {
    showNotification('Отправка средств', 'Введите получателя и сумму', 'info');
}

function receiveMoney() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    showNotification('Получение средств', `Ваш ID для получения: ${user.id}`, 'info');
}

function exchangeMoney() {
    showNotification('Обмен валюты', 'Курс: 1 HYPER = $0.50', 'info');
}

// Функции для Мессенджера
function sendMessage() {
    const input = document.getElementById('message-input');
    const messagesContainer = document.getElementById('messages');
    const text = input.value.trim();
    
    if (!text) return;
    
    const messageElement = document.createElement('div');
    messageElement.className = 'message sent';
    messageElement.innerHTML = `
        <div class="message-content">
            <div class="message-text">${text}</div>
            <span class="message-time">${new Date().toLocaleTimeString()}</span>
        </div>
    `;
    
    messagesContainer.appendChild(messageElement);
    input.value = '';
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    setTimeout(() => {
        const responseElement = document.createElement('div');
        responseElement.className = 'message received';
        responseElement.innerHTML = `
            <div class="message-avatar">📢</div>
            <div class="message-content">
                <p class="message-author">Имперский Канал</p>
                <div class="message-text">Слава Империи! ⚡</div>
                <span class="message-time">${new Date().toLocaleTimeString()}</span>
            </div>
        `;
        
        messagesContainer.appendChild(responseElement);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 2000);
}

function openChat(chatType) {
    const chatItems = document.querySelectorAll('.chat-item');
    chatItems.forEach(item => item.classList.remove('active'));
    event.target.closest('.chat-item').classList.add('active');
    
    const chatTitles = {
        'imperial': ['Имперский Канал', 'Официальный канал'],
        'general': ['Общий чат', 'Общение граждан'],
        'capital': ['Провинция Столица', 'Чат провинции']
    };
    
    if (chatTitles[chatType]) {
        document.getElementById('current-chat-title').textContent = chatTitles[chatType][0];
        document.getElementById('current-chat-info').textContent = chatTitles[chatType][1];
    }
}

function newChat() {
    showNotification('Новый чат', 'Функция в разработке', 'info');
}

function voiceCall() {
    showNotification('Звонок', 'Голосовой вызов...', 'info');
}

function videoCall() {
    showNotification('Видеозвонок', 'Видеосвязь устанавливается...', 'info');
}

function chatInfo() {
    showNotification('Информация', 'Информация о чате', 'info');
}

// Функции для Рынка
function buyItem(itemId) {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const item = DB.marketItems.find(i => i.id === itemId);
    
    if (!item) return;
    
    if (user.balance >= item.price) {
        user.balance -= item.price;
        DB.citizens[user.id].balance = user.balance;
        localStorage.setItem('currentUser', JSON.stringify(user));
        DB.saveToStorage();
        
        showNotification('Покупка', `Вы приобрели: ${item.name}`, 'success');
        loadMarketItems();
    } else {
        showNotification('Ошибка', 'Недостаточно средств', 'warning');
    }
}

function loadMarketItems() {
    const grid = document.getElementById('market-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    DB.marketItems.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'market-item';
        itemElement.innerHTML = `
            <div class="item-image">🏷️</div>
            <div class="item-info">
                <h4>${item.name}</h4>
                <p>${item.description}</p>
                <span class="item-price">${item.price} HYPER</span>
            </div>
            <button class="btn-buy" onclick="buyItem('${item.id}')">Купить</button>
        `;
        grid.appendChild(itemElement);
    });
    
    if (DB.marketItems.length === 0) {
        grid.innerHTML = '<p style="text-align:center;color:var(--gray);">Товаров пока нет</p>';
    }
}

// Функции для Правительства
function contactMinister(ministry) {
    const ministers = {
        'finance': 'Министр Финансов',
        'justice': 'Верховный Судья',
        'defense': 'Министр Обороны',
        'foreign': 'Министр Иностранных Дел'
    };
    
    showNotification('Связь', `Запрос отправлен: ${ministers[ministry]}`, 'info');
}

function loadProvinces() {
    const grid = document.getElementById('province-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    Object.values(DB.provinces).forEach(province => {
        const card = document.createElement('div');
        card.className = 'province-card';
        card.innerHTML = `
            <span class="province-icon">🏛</span>
            <h4>${province.name}</h4>
            <p>Население: ${province.population}</p>
            <p>Статус: ${province.status}</p>
        `;
        grid.appendChild(card);
    });
}

// Функция для Казначейства
function loadTransactions() {
    const list = document.getElementById('transactions-list');
    if (!list) return;
    
    list.innerHTML = '';
    
    const user = JSON.parse(localStorage.getItem('currentUser'));
    
    DB.treasury.transactions.slice(0, 10).forEach(tx => {
        const item = document.createElement('div');
        item.className = 'transaction';
        item.innerHTML = `
            <span class="tx-icon">💰</span>
            <div class="tx-info">
                <p class="tx-title">${tx.type}</p>
                <p class="tx-date">${new Date(tx.date).toLocaleDateString()}</p>
            </div>
            <span class="tx-amount ${tx.amount > 0 ? 'positive' : 'negative'}">
                ${tx.amount > 0 ? '+' : ''}${tx.amount} HYPER
            </span>
        `;
        list.appendChild(item);
    });
}

// Инициализация страниц
document.addEventListener('DOMContentLoaded', function() {
    // Рынок
    loadMarketItems();
    
    // Провинции
    loadProvinces();
    
    // Транзакции
    loadTransactions();
    
    // Баланс
    const balanceElement = document.getElementById('wallet-balance');
    if (balanceElement) {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        balanceElement.textContent = `${user.balance} HYPER`;
    }
});