// ===== БАЗА ДАННЫХ ИМПЕРИИ ГИПЕРИОН =====

class ImperialDatabase {
    constructor() {
        // Граждане
        this.citizens = {};
        
        // Заявки на гражданство
        this.applications = {};
        
        // Новости Империи
        this.news = [];
        
        // Провинции
        this.provinces = {
            'Столица': { 
                name: 'Столица', 
                population: 0, 
                status: 'Активна', 
                description: 'Центр Империи' 
            },
            'Агор': { 
                name: 'Агор', 
                population: 0, 
                status: 'Активна', 
                description: 'Культурный центр' 
            },
            'Арсенал': { 
                name: 'Арсенал', 
                population: 0, 
                status: 'Военная', 
                description: 'Военная провинция' 
            },
            'Рынок': { 
                name: 'Рынок', 
                population: 0, 
                status: 'Торговая', 
                description: 'Торговая провинция' 
            }
        };
        
        // Казначейство
        this.treasury = {
            balance: 1000000,
            transactions: []
        };
        
        // Товары на рынке
        this.marketItems = [];
        
        // Чаты мессенджера
        this.chats = [];
        
        // Сообщения мессенджера
        this.messages = {};
        
        // Загружаем данные из localStorage
        this.loadFromStorage();
    }
    
    // ===== СОХРАНЕНИЕ И ЗАГРУЗКА =====
    
    saveToStorage() {
        const data = {
            citizens: this.citizens,
            applications: this.applications,
            news: this.news,
            provinces: this.provinces,
            treasury: this.treasury,
            marketItems: this.marketItems,
            chats: this.chats,
            messages: this.messages
        };
        localStorage.setItem('imperialDatabase', JSON.stringify(data));
    }
    
    loadFromStorage() {
        const data = localStorage.getItem('imperialDatabase');
        if (data) {
            try {
                const parsed = JSON.parse(data);
                this.citizens = parsed.citizens || {};
                this.applications = parsed.applications || {};
                this.news = parsed.news || [];
                this.provinces = parsed.provinces || this.provinces;
                this.treasury = parsed.treasury || this.treasury;
                this.marketItems = parsed.marketItems || [];
                this.chats = parsed.chats || [];
                this.messages = parsed.messages || {};
            } catch (error) {
                console.error('Ошибка загрузки данных:', error);
            }
        }
    }
    
    // ===== ГЕНЕРАЦИЯ ID =====
    
    generateCitizenId() {
        const count = Object.keys(this.citizens).length + 1;
        return `HIT-${String(count).padStart(5, '0')}`;
    }
    
    generateApplicationId() {
        return `APP-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    }
    
    generateNewsId() {
        return `NEWS-${Date.now()}`;
    }
    
    generateItemId() {
        return `ITEM-${Date.now()}`;
    }
    
    generateMessageId() {
        return `MSG-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    }
    
    // ===== УПРАВЛЕНИЕ ГРАЖДАНАМИ =====
    
    // Подача заявки на гражданство
    submitApplication(applicationData) {
        const applicationId = this.generateApplicationId();
        this.applications[applicationId] = {
            id: applicationId,
            name: applicationData.name,
            birthdate: applicationData.birthdate || '',
            email: applicationData.email || '',
            province: applicationData.province,
            password: applicationData.password,
            status: 'pending', // pending, approved, rejected
            date: new Date().toISOString()
        };
        this.saveToStorage();
        return applicationId;
    }
    
    // Одобрение заявки
    approveApplication(applicationId) {
        const application = this.applications[applicationId];
        if (application && application.status === 'pending') {
            const citizenId = this.generateCitizenId();
            this.citizens[citizenId] = {
                id: citizenId,
                name: application.name,
                birthdate: application.birthdate,
                email: application.email,
                province: application.province,
                password: application.password,
                rank: 'НОВИЧОК',
                lightLevel: 0,
                balance: 100, // Стартовый баланс
                registrationDate: new Date().toISOString(),
                expiryDate: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000).toISOString(), // 2 года
                isActive: true,
                online: false
            };
            
            application.status = 'approved';
            application.approvedDate = new Date().toISOString();
            application.citizenId = citizenId;
            
            // Увеличиваем население провинции
            if (this.provinces[application.province]) {
                this.provinces[application.province].population++;
            }
            
            this.saveToStorage();
            return citizenId;
        }
        return null;
    }
    
    // Отклонение заявки
    rejectApplication(applicationId) {
        if (this.applications[applicationId]) {
            this.applications[applicationId].status = 'rejected';
            this.applications[applicationId].rejectedDate = new Date().toISOString();
            this.saveToStorage();
        }
    }
    
    // Изменение ранга гражданина
    changeRank(citizenId, newRank) {
        if (this.citizens[citizenId]) {
            this.citizens[citizenId].rank = newRank;
            this.saveToStorage();
        }
    }
    
    // Деактивация гражданина
    deactivateCitizen(citizenId) {
        if (this.citizens[citizenId]) {
            this.citizens[citizenId].isActive = false;
            this.saveToStorage();
        }
    }
    
    // Активация гражданина
    activateCitizen(citizenId) {
        if (this.citizens[citizenId]) {
            this.citizens[citizenId].isActive = true;
            this.saveToStorage();
        }
    }
    
    // ===== УПРАВЛЕНИЕ НОВОСТЯМИ =====
    
    publishNews(title, content, author = 'Император') {
        const newsItem = {
            id: this.generateNewsId(),
            title: title,
            content: content,
            author: author,
            date: new Date().toISOString()
        };
        this.news.unshift(newsItem);
        this.saveToStorage();
        return newsItem;
    }
    
    deleteNews(newsId) {
        this.news = this.news.filter(news => news.id !== newsId);
        this.saveToStorage();
    }
    
    getLatestNews(count = 5) {
        return this.news.slice(0, count);
    }
    
    // ===== УПРАВЛЕНИЕ ПРОВИНЦИЯМИ =====
    
    createProvince(name, description) {
        if (!this.provinces[name]) {
            this.provinces[name] = {
                name: name,
                description: description,
                population: 0,
                status: 'Новая'
            };
            this.saveToStorage();
            return true;
        }
        return false;
    }
    
    deleteProvince(name) {
        if (this.provinces[name] && name !== 'Столица') {
            delete this.provinces[name];
            this.saveToStorage();
            return true;
        }
        return false;
    }
    
    getProvinces() {
        return Object.values(this.provinces);
    }
    
    // ===== УПРАВЛЕНИЕ КАЗНАЧЕЙСТВОМ =====
    
    issueCurrency(amount) {
        this.treasury.balance += amount;
        this.treasury.transactions.push({
            id: this.generateMessageId(),
            type: 'Эмиссия',
            amount: amount,
            date: new Date().toISOString()
        });
        this.saveToStorage();
    }
    
    distributeSalary(amount) {
        let totalDistributed = 0;
        Object.values(this.citizens).forEach(citizen => {
            if (citizen.id !== 'HIT-00000' && citizen.isActive) {
                citizen.balance += amount;
                totalDistributed += amount;
            }
        });
        
        if (totalDistributed > 0) {
            this.treasury.balance -= totalDistributed;
            this.treasury.transactions.push({
                id: this.generateMessageId(),
                type: 'Зарплата',
                amount: totalDistributed,
                date: new Date().toISOString()
            });
            this.saveToStorage();
        }
        return totalDistributed;
    }
    
    transferMoney(fromId, toId, amount, reason = 'Перевод') {
        if (this.citizens[fromId] && this.citizens[toId]) {
            if (this.citizens[fromId].balance >= amount) {
                this.citizens[fromId].balance -= amount;
                this.citizens[toId].balance += amount;
                
                this.treasury.transactions.push({
                    id: this.generateMessageId(),
                    type: 'Перевод',
                    from: fromId,
                    to: toId,
                    amount: amount,
                    reason: reason,
                    date: new Date().toISOString()
                });
                
                this.saveToStorage();
                return true;
            }
        }
        return false;
    }
    
    // ===== УПРАВЛЕНИЕ РЫНКОМ =====
    
    addMarketItem(name, description, price, category = 'general') {
        const item = {
            id: this.generateItemId(),
            name: name,
            description: description,
            price: price,
            category: category,
            date: new Date().toISOString()
        };
        this.marketItems.push(item);
        this.saveToStorage();
        return item;
    }
    
    deleteMarketItem(itemId) {
        this.marketItems = this.marketItems.filter(item => item.id !== itemId);
        this.saveToStorage();
    }
    
    buyItem(itemId, citizenId) {
        const item = this.marketItems.find(i => i.id === itemId);
        const citizen = this.citizens[citizenId];
        
        if (item && citizen && citizen.balance >= item.price) {
            citizen.balance -= item.price;
            this.treasury.balance += item.price;
            
            this.treasury.transactions.push({
                id: this.generateMessageId(),
                type: 'Покупка',
                citizenId: citizenId,
                itemId: itemId,
                amount: item.price,
                date: new Date().toISOString()
            });
            
            this.saveToStorage();
            return true;
        }
        return false;
    }
    
    // ===== УПРАВЛЕНИЕ МЕССЕНДЖЕРОМ =====
    
    // Добавление чата
    addChat(chat) {
        if (!this.chats.find(c => c.id === chat.id)) {
            this.chats.push(chat);
            this.saveToStorage();
            return true;
        }
        return false;
    }
    
    // Получение чата по ID
    getChat(chatId) {
        return this.chats.find(c => c.id === chatId);
    }
    
    // Получение всех чатов
    getChats() {
        return this.chats;
    }
    
    // Добавление сообщения
    addMessage(message) {
        if (!this.messages[message.chatId]) {
            this.messages[message.chatId] = [];
        }
        message.id = this.generateMessageId();
        this.messages[message.chatId].push(message);
        this.saveToStorage();
        return message;
    }
    
    // Получение сообщений чата
    getMessages(chatId) {
        return this.messages[chatId] || [];
    }
    
    // Очистка сообщений чата
    clearMessages(chatId) {
        this.messages[chatId] = [];
        this.saveToStorage();
    }
    
    // ===== АВТОРИЗАЦИЯ =====
    
    login(id, password) {
        const citizen = this.citizens[id];
        if (citizen && citizen.password === password && citizen.isActive) {
            citizen.online = true;
            localStorage.setItem('currentUser', JSON.stringify(citizen));
            this.saveToStorage();
            return citizen;
        }
        return null;
    }
    
    logout() {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (user) {
            const citizen = this.citizens[user.id];
            if (citizen) {
                citizen.online = false;
                this.saveToStorage();
            }
        }
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
    
    checkAuth() {
        const user = localStorage.getItem('currentUser');
        if (!user) {
            window.location.href = 'index.html';
            return null;
        }
        const parsedUser = JSON.parse(user);
        const citizen = this.citizens[parsedUser.id];
        if (!citizen || !citizen.isActive) {
            this.logout();
            return null;
        }
        return citizen;
    }
    
    isEmperor(user) {
        return user && user.rank === 'ИМПЕРАТОР';
    }
    
    // ===== СИСТЕМА РАНГОВ =====
    
    getRanks() {
        return [
            { name: 'НОВИЧОК', minLight: 0, privileges: ['Базовый доступ'] },
            { name: 'ГРАЖДАНИН', minLight: 10, privileges: ['Доступ к рынку', 'Участие в выборах'] },
            { name: 'СТРАЖ', minLight: 25, privileges: ['Модерирование', 'Скидки на рынке'] },
            { name: 'ОФИЦЕР', minLight: 50, privileges: ['Управление провинцией', 'Особый статус'] },
            { name: 'ГЕНЕРАЛ', minLight: 75, privileges: ['Военное командование', 'VIP-доступ'] },
            { name: 'СЕНАТОР', minLight: 90, privileges: ['Законодательная власть', 'Иммунитет'] },
            { name: 'ИМПЕРАТОР', minLight: 100, privileges: ['Абсолютная власть'] }
        ];
    }
    
    getRank(lightLevel) {
        const ranks = this.getRanks();
        let currentRank = ranks[0];
        for (const rank of ranks) {
            if (lightLevel >= rank.minLight) {
                currentRank = rank;
            }
        }
        return currentRank;
    }
    
    getNextRank(lightLevel) {
        const ranks = this.getRanks();
        for (const rank of ranks) {
            if (lightLevel < rank.minLight) {
                return rank;
            }
        }
        return null;
    }
    
    // ===== СТАТИСТИКА =====
    
    getStatistics() {
        return {
            totalCitizens: Object.keys(this.citizens).length,
            activeCitizens: Object.values(this.citizens).filter(c => c.isActive).length,
            pendingApplications: Object.values(this.applications).filter(a => a.status === 'pending').length,
            totalProvinces: Object.keys(this.provinces).length,
            treasuryBalance: this.treasury.balance,
            totalNews: this.news.length,
            marketItems: this.marketItems.length,
            totalMessages: Object.values(this.messages).reduce((sum, msgs) => sum + msgs.length, 0),
            totalChats: this.chats.length
        };
    }
    
    // ===== ПОИСК =====
    
    searchCitizens(query) {
        query = query.toLowerCase();
        return Object.values(this.citizens).filter(citizen => 
            citizen.name.toLowerCase().includes(query) ||
            citizen.id.toLowerCase().includes(query)
        );
    }
    
    searchNews(query) {
        query = query.toLowerCase();
        return this.news.filter(news => 
            news.title.toLowerCase().includes(query) ||
            news.content.toLowerCase().includes(query)
        );
    }
    
    searchMarketItems(query) {
        query = query.toLowerCase();
        return this.marketItems.filter(item => 
            item.name.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query)
        );
    }
}

// ===== СОЗДАНИЕ ГЛОБАЛЬНОГО ЭКЗЕМПЛЯРА =====

const DB = new ImperialDatabase();

// ===== ИНИЦИАЛИЗАЦИЯ АККАУНТА ИМПЕРАТОРА =====

if (!DB.citizens['HIT-00000']) {
    DB.citizens['HIT-00000'] = {
        id: 'HIT-00000',
        name: 'Император',
        birthdate: '',
        email: 'emperor@hyperion.empire',
        province: 'Столица',
        password: 'imperator2026',
        rank: 'ИМПЕРАТОР',
        lightLevel: 100,
        balance: 1000000,
        registrationDate: new Date().toISOString(),
        expiryDate: new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000).toISOString(),
        isActive: true,
        online: false
    };
    DB.saveToStorage();
}

// ===== ИНИЦИАЛИЗАЦИЯ СИСТЕМНЫХ ЧАТОВ =====

// Имперский канал
if (!DB.getChat('imperial-channel')) {
    DB.addChat({
        id: 'imperial-channel',
        type: 'channel',
        name: 'Имперский Канал',
        icon: '📢',
        lastMessage: 'Официальные новости Империи',
        unread: 0,
        participants: 'Все граждане',
        createdAt: new Date().toISOString()
    });
}

// Общий чат
if (!DB.getChat('general-chat')) {
    DB.addChat({
        id: 'general-chat',
        type: 'group',
        name: 'Общий чат',
        icon: '💬',
        lastMessage: 'Общение граждан',
        unread: 0,
        participants: 'Все граждане',
        createdAt: new Date().toISOString()
    });
}

// Чат Столицы
if (!DB.getChat('capital-chat')) {
    DB.addChat({
        id: 'capital-chat',
        type: 'group',
        name: 'Провинция Столица',
        icon: '🏛',
        lastMessage: 'Чат столицы',
        unread: 0,
        participants: 'Жители Столицы',
        createdAt: new Date().toISOString()
    });
}

// Приветственное сообщение в Имперском канале
if (DB.getMessages('imperial-channel').length === 0) {
    DB.addMessage({
        chatId: 'imperial-channel',
        senderId: 'HIT-00000',
        text: '⚡ Добро пожаловать в Имперский Канал! Здесь публикуются официальные новости Империи Гиперион.',
        date: new Date().toISOString()
    });
    
    DB.addMessage({
        chatId: 'imperial-channel',
        senderId: 'HIT-00000',
        text: '📜 Соблюдайте законы Империи. Порядок. Справедливость. Равновесие.',
        date: new Date().toISOString()
    });
}

// Приветственное сообщение в Общем чате
if (DB.getMessages('general-chat').length === 0) {
    DB.addMessage({
        chatId: 'general-chat',
        senderId: 'HIT-00000',
        text: '👋 Добро пожаловать в Общий чат! Здесь граждане могут общаться друг с другом.',
        date: new Date().toISOString()
    });
}

console.log('База данных Империи Гиперион загружена');
console.log('Граждане:', Object.keys(DB.citizens).length);
console.log('Чаты:', DB.chats.length);
console.log('Сообщения:', Object.values(DB.messages).reduce((sum, msgs) => sum + msgs.length, 0));