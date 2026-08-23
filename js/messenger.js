// ===== МЕССЕНДЖЕР ИМПЕРИУМ ЛИНК =====

let currentChat = null;
let currentUser = null;
let chatFilter = 'all';

// Инициализация мессенджера
document.addEventListener('DOMContentLoaded', function() {
    currentUser = DB.checkAuth();
    if (!currentUser) return;
    
    // Загружаем чаты
    loadChats();
    
    // Автоматическое обновление каждые 5 секунд
    setInterval(loadChats, 5000);
    
    // Обновление статуса пользователя
    updateUserStatus();
});

// ===== ЗАГРУЗКА ЧАТОВ =====
function loadChats() {
    const chatList = document.getElementById('chat-list');
    chatList.innerHTML = '';
    
    // Системные каналы
    const systemChats = [
        {
            id: 'imperial-channel',
            type: 'channel',
            name: 'Имперский Канал',
            icon: '📢',
            lastMessage: 'Официальные новости Империи',
            unread: 0,
            participants: 'Все граждане'
        },
        {
            id: 'general-chat',
            type: 'group',
            name: 'Общий чат',
            icon: '💬',
            lastMessage: 'Общение граждан',
            unread: 0,
            participants: 'Все граждане'
        },
        {
            id: 'capital-chat',
            type: 'group',
            name: 'Провинция Столица',
            icon: '🏛',
            lastMessage: 'Чат столицы',
            unread: 0,
            participants: 'Жители Столицы'
        }
    ];
    
    // Добавляем системные чаты
    systemChats.forEach(chat => {
        if (shouldShowChat(chat)) {
            chatList.appendChild(createChatItem(chat));
        }
    });
    
    // Добавляем чаты провинций
    Object.values(DB.provinces).forEach(province => {
        if (province.name !== 'Столица') {
            const provinceChat = {
                id: `province-${province.name}`,
                type: 'group',
                name: `Провинция ${province.name}`,
                icon: getProvinceIcon(province.name),
                lastMessage: `Чат провинции ${province.name}`,
                unread: 0,
                participants: `Жители ${province.name}`
            };
            if (shouldShowChat(provinceChat)) {
                chatList.appendChild(createChatItem(provinceChat));
            }
        }
    });
    
    // Добавляем личные чаты
    Object.values(DB.citizens).forEach(citizen => {
        if (citizen.id !== currentUser.id && citizen.id !== 'HIT-00000') {
            const privateChat = {
                id: `private-${citizen.id}`,
                type: 'private',
                name: citizen.name,
                icon: '👤',
                lastMessage: 'Личное сообщение',
                unread: 0,
                participants: citizen.name
            };
            if (shouldShowChat(privateChat)) {
                chatList.appendChild(createChatItem(privateChat));
            }
        }
    });
    
    // Добавляем Императора в список
    if (currentUser.id !== 'HIT-00000') {
        const emperorChat = {
            id: 'private-HIT-00000',
            type: 'private',
            name: 'Император',
            icon: '👑',
            lastMessage: 'Личное сообщение',
            unread: 0,
            participants: 'Император'
        };
        if (shouldShowChat(emperorChat)) {
            chatList.appendChild(createChatItem(emperorChat));
        }
    }
}

function shouldShowChat(chat) {
    if (chatFilter === 'all') return true;
    return chat.type === chatFilter;
}

function createChatItem(chat) {
    const item = document.createElement('div');
    item.className = 'chat-item' + (currentChat && currentChat.id === chat.id ? ' active' : '');
    item.onclick = () => openChat(chat);
    item.innerHTML = `
        <div class="chat-avatar">${chat.icon}</div>
        <div class="chat-info">
            <p class="chat-name">${chat.name}</p>
            <p class="chat-last">${chat.lastMessage}</p>
        </div>
        ${chat.unread > 0 ? `<span class="chat-badge">${chat.unread}</span>` : ''}
    `;
    return item;
}

function getProvinceIcon(provinceName) {
    const icons = {
        'Агор': '🏪',
        'Арсенал': '⚔️',
        'Рынок': '🛒'
    };
    return icons[provinceName] || '🏛';
}

// ===== ОТКРЫТИЕ ЧАТА =====
function openChat(chat) {
    currentChat = chat;
    
    // Обновляем заголовок
    document.getElementById('chat-icon').textContent = chat.icon;
    document.getElementById('current-chat-title').textContent = chat.name;
    document.getElementById('current-chat-info').textContent = chat.participants;
    
    // Обновляем активный чат в списке
    document.querySelectorAll('.chat-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.closest('.chat-item').classList.add('active');
    
    // Загружаем сообщения
    loadMessages(chat.id);
}

function loadMessages(chatId) {
    const messagesContainer = document.getElementById('messages');
    messagesContainer.innerHTML = '';
    
    // Загружаем сообщения из базы данных
    const messages = DB.getMessages(chatId);
    
    if (messages.length === 0) {
        // Показываем приветственное сообщение
        const welcomeMessage = createWelcomeMessage();
        messagesContainer.appendChild(welcomeMessage);
    } else {
        messages.forEach(msg => {
            messagesContainer.appendChild(createMessageElement(msg));
        });
    }
    
    // Прокручиваем вниз
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function createWelcomeMessage() {
    const div = document.createElement('div');
    div.className = 'message system';
    div.innerHTML = `
        <p>📢 Добро пожаловать в чат! Соблюдайте законы Империи.</p>
    `;
    return div;
}

function createMessageElement(msg) {
    const isSent = msg.senderId === currentUser.id;
    const sender = DB.citizens[msg.senderId];
    const senderName = sender ? sender.name : 'Неизвестный';
    const senderIcon = sender && sender.rank === 'ИМПЕРАТОР' ? '👑' : '👤';
    
    const div = document.createElement('div');
    div.className = `message ${isSent ? 'sent' : 'received'}`;
    div.innerHTML = `
        ${!isSent ? `<div class="message-avatar">${senderIcon}</div>` : ''}
        <div class="message-content">
            ${!isSent ? `<p class="message-author">${senderName}</p>` : ''}
            <div class="message-text">${msg.text}</div>
            <span class="message-time">${formatTime(msg.date)}</span>
        </div>
    `;
    return div;
}

function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

// ===== ОТПРАВКА СООБЩЕНИЙ =====
function handleMessageInput(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

function sendMessage() {
    const input = document.getElementById('message-input');
    const text = input.value.trim();
    
    if (!text || !currentChat) return;
    
    // Сохраняем сообщение
    const message = {
        id: `MSG-${Date.now()}`,
        chatId: currentChat.id,
        senderId: currentUser.id,
        text: text,
        date: new Date().toISOString()
    };
    
    DB.addMessage(message);
    
    // Добавляем сообщение в интерфейс
    const messagesContainer = document.getElementById('messages');
    messagesContainer.appendChild(createMessageElement(message));
    
    // Очищаем поле ввода
    input.value = '';
    input.style.height = 'auto';
    
    // Прокручиваем вниз
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Имитация ответа для системных чатов
    if (currentChat.type === 'channel') {
        setTimeout(() => {
            const response = {
                id: `MSG-${Date.now()}-response`,
                chatId: currentChat.id,
                senderId: 'HIT-00000',
                text: 'Слава Империи! ⚡',
                date: new Date().toISOString()
            };
            DB.addMessage(response);
            messagesContainer.appendChild(createMessageElement(response));
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, 2000);
    }
}

// ===== ФИЛЬТРАЦИЯ ЧАТОВ =====
function filterChats(type) {
    chatFilter = type;
    
    document.querySelectorAll('.chat-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    loadChats();
}

function searchChats(query) {
    if (query.length === 0) {
        loadChats();
        return;
    }
    
    const chatList = document.getElementById('chat-list');
    const items = chatList.querySelectorAll('.chat-item');
    
    items.forEach(item => {
        const name = item.querySelector('.chat-name').textContent.toLowerCase();
        if (name.includes(query.toLowerCase())) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// ===== СОЗДАНИЕ НОВОГО ЧАТА =====
function showNewChatModal() {
    const modal = document.getElementById('new-chat-modal');
    modal.style.display = 'flex';
    
    // Загружаем список граждан
    const recipientSelect = document.getElementById('chat-recipient');
    recipientSelect.innerHTML = '<option value="">Выберите гражданина</option>';
    
    Object.values(DB.citizens).forEach(citizen => {
        if (citizen.id !== currentUser.id) {
            const option = document.createElement('option');
            option.value = citizen.id;
            option.textContent = `${citizen.name} (${citizen.id})`;
            recipientSelect.appendChild(option);
        }
    });
}

function closeNewChatModal() {
    document.getElementById('new-chat-modal').style.display = 'none';
}

function toggleChatType() {
    const type = document.getElementById('new-chat-type').value;
    const recipientGroup = document.getElementById('recipient-group');
    const chatNameGroup = document.getElementById('chat-name-group');
    
    if (type === 'private') {
        recipientGroup.style.display = 'block';
        chatNameGroup.style.display = 'none';
    } else {
        recipientGroup.style.display = 'none';
        chatNameGroup.style.display = 'block';
    }
}

function createNewChat() {
    const type = document.getElementById('new-chat-type').value;
    const chatName = document.getElementById('chat-name').value;
    const recipientId = document.getElementById('chat-recipient').value;
    
    let newChat;
    
    if (type === 'private') {
        const recipient = DB.citizens[recipientId];
        if (!recipient) {
            alert('Выберите гражданина');
            return;
        }
        newChat = {
            id: `private-${recipient.id}`,
            type: 'private',
            name: recipient.name,
            icon: '👤',
            lastMessage: 'Новый чат',
            unread: 0,
            participants: recipient.name
        };
    } else {
        if (!chatName) {
            alert('Введите название');
            return;
        }
        newChat = {
            id: `${type}-${Date.now()}`,
            type: type,
            name: chatName,
            icon: type === 'channel' ? '📢' : '👥',
            lastMessage: 'Новый чат',
            unread: 0,
            participants: 'Участники'
        };
    }
    
    // Добавляем чат в базу данных
    DB.addChat(newChat);
    
    closeNewChatModal();
    loadChats();
    
    // Открываем новый чат
    currentChat = newChat;
    openChat(newChat);
}

// ===== ФУНКЦИИ ЧАТА =====
function showChatInfo() {
    if (!currentChat) return;
    
    const infoPanel = document.getElementById('messenger-info');
    const infoContent = document.getElementById('chat-info-content');
    
    infoContent.innerHTML = `
        <div class="chat-info-section">
            <h4>${currentChat.icon} ${currentChat.name}</h4>
            <p>Тип: ${currentChat.type === 'channel' ? 'Канал' : currentChat.type === 'group' ? 'Группа' : 'Личный чат'}</p>
            <p>Участники: ${currentChat.participants}</p>
        </div>
        <div class="chat-info-section">
            <h4>Действия</h4>
            <button class="btn-dark" onclick="clearChatHistory()">Очистить историю</button>
            <button class="btn-dark" onclick="muteChat()">Отключить уведомления</button>
            <button class="btn-dark" onclick="leaveChat()">Покинуть чат</button>
        </div>
    `;
    
    infoPanel.style.display = 'block';
}

function hideChatInfo() {
    document.getElementById('messenger-info').style.display = 'none';
}

function clearChatHistory() {
    if (confirm('Очистить историю чата?')) {
        DB.clearMessages(currentChat.id);
        loadMessages(currentChat.id);
    }
}

function muteChat() {
    alert('Уведомления отключены');
}

function leaveChat() {
    if (confirm('Покинуть чат?')) {
        currentChat = null;
        document.getElementById('current-chat-title').textContent = 'Выберите чат';
        document.getElementById('current-chat-info').textContent = 'Начните общение';
        document.getElementById('messages').innerHTML = '<div class="empty-chat"><div class="empty-chat-icon">💬</div><p>Выберите чат для начала общения</p></div>';
        hideChatInfo();
    }
}

// ===== ЭМОДЗИ =====
function addEmoji() {
    const picker = document.getElementById('emoji-picker');
    if (picker.style.display === 'none') {
        picker.style.display = 'block';
    } else {
        picker.style.display = 'none';
    }
}

function insertEmoji(emoji) {
    const input = document.getElementById('message-input');
    input.value += emoji;
    document.getElementById('emoji-picker').style.display = 'none';
    input.focus();
}

// ===== ПРОЧИЕ ФУНКЦИИ =====
function attachFile() {
    alert('Функция прикрепления файлов в разработке');
}

function voiceCall() {
    if (!currentChat) return;
    showNotification('Звонок', `Вызов: ${currentChat.name}`, 'info');
}

function videoCall() {
    if (!currentChat) return;
    showNotification('Видеозвонок', `Видеовызов: ${currentChat.name}`, 'info');
}

function searchInChat() {
    const query = prompt('Поиск в чате:');
    if (query) {
        showNotification('Поиск', `Результаты для: "${query}"`, 'info');
    }
}

function showChatSettings() {
    showNotification('Настройки', 'Настройки мессенджера', 'info');
}

function updateUserStatus() {
    // Обновляем статус пользователя
    if (currentUser) {
        currentUser.online = true;
        DB.citizens[currentUser.id].online = true;
        DB.saveToStorage();
    }
}

function logout() {
    if (currentUser) {
        currentUser.online = false;
        DB.citizens[currentUser.id].online = false;
        DB.saveToStorage();
    }
    DB.logout();
}

// ===== УВЕДОМЛЕНИЯ =====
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