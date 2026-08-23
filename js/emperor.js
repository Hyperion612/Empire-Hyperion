// ===== КАБИНЕТ ИМПЕРАТОРА =====
document.addEventListener('DOMContentLoaded', function() {
    const user = DB.checkAuth();
    
    if (!DB.isEmperor(user)) {
        alert('Доступ запрещен! Только для Императора');
        window.location.href = 'planet.html';
        return;
    }
    
    loadEmperorDashboard();
});

function showEmperorTab(tabName) {
    const tabs = document.querySelectorAll('.emperor-tab');
    const panels = document.querySelectorAll('.emperor-panel');
    
    tabs.forEach(tab => tab.classList.remove('active'));
    panels.forEach(panel => panel.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(`panel-${tabName}`).classList.add('active');
}

function loadEmperorDashboard() {
    document.getElementById('total-citizens').textContent = Object.keys(DB.citizens).length;
    document.getElementById('pending-applications').textContent = 
        Object.values(DB.applications).filter(app => app.status === 'pending').length;
    document.getElementById('total-provinces').textContent = Object.keys(DB.provinces).length;
    document.getElementById('treasury-balance').textContent = 
        `${DB.treasury.balance.toLocaleString()} HYPER`;
    
    loadCitizens();
    loadApplications();
    loadNews();
    loadProvinces();
    loadMarketItems();
    loadTransactions();
}

function loadCitizens() {
    const list = document.getElementById('citizens-list');
    list.innerHTML = '';
    
    Object.values(DB.citizens).forEach(citizen => {
        if (citizen.id === 'HIT-00000') return;
        
        const item = document.createElement('div');
        item.className = 'citizen-item';
        item.innerHTML = `
            <div>
                <h4>${citizen.name}</h4>
                <p>ID: ${citizen.id} | Провинция: ${citizen.province} | Ранг: ${citizen.rank}</p>
                <p>Баланс: ${citizen.balance} HYPER | Свет: ${citizen.lightLevel}</p>
            </div>
            <div class="action-buttons">
                <button class="btn-approve" onclick="changeRank('${citizen.id}')">Повысить</button>
                <button class="btn-reject" onclick="deactivateCitizen('${citizen.id}')">Отстранить</button>
            </div>
        `;
        list.appendChild(item);
    });
}

function loadApplications() {
    const list = document.getElementById('applications-list');
    list.innerHTML = '';
    
    const pendingApps = Object.values(DB.applications).filter(app => app.status === 'pending');
    
    if (pendingApps.length === 0) {
        list.innerHTML = '<p style="text-align:center;color:var(--gray);">Нет pending заявок</p>';
        return;
    }
    
    pendingApps.forEach(app => {
        const item = document.createElement('div');
        item.className = 'application-item';
        item.innerHTML = `
            <div>
                <h4>${app.name}</h4>
                <p>Провинция: ${app.province}</p>
                <p>Дата: ${new Date(app.date).toLocaleDateString()}</p>
            </div>
            <div class="action-buttons">
                <button class="btn-approve" onclick="approveApplication('${app.id}')">Одобрить</button>
                <button class="btn-reject" onclick="rejectApplication('${app.id}')">Отклонить</button>
            </div>
        `;
        list.appendChild(item);
    });
}

function loadNews() {
    const list = document.getElementById('news-list');
    list.innerHTML = '';
    
    DB.news.forEach(news => {
        const item = document.createElement('div');
        item.className = 'news-item';
        item.innerHTML = `
            <div>
                <h4>${news.title}</h4>
                <p>${news.content}</p>
                <p>Дата: ${new Date(news.date).toLocaleDateString()}</p>
            </div>
            <button class="btn-reject" onclick="deleteNews('${news.id}')">Удалить</button>
        `;
        list.appendChild(item);
    });
}

function loadProvinces() {
    const list = document.getElementById('provinces-list');
    list.innerHTML = '';
    
    Object.values(DB.provinces).forEach(province => {
        const item = document.createElement('div');
        item.className = 'province-item';
        item.innerHTML = `
            <div>
                <h4>${province.name}</h4>
                <p>Население: ${province.population} | Статус: ${province.status}</p>
                ${province.description ? `<p>${province.description}</p>` : ''}
            </div>
        `;
        list.appendChild(item);
    });
}

function loadMarketItems() {
    const list = document.getElementById('market-items-list');
    list.innerHTML = '';
    
    DB.marketItems.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'market-item-admin';
        itemElement.innerHTML = `
            <div>
                <h4>${item.name}</h4>
                <p>${item.description}</p>
                <p>Цена: ${item.price} HYPER</p>
            </div>
            <button class="btn-reject" onclick="deleteMarketItem('${item.id}')">Удалить</button>
        `;
        list.appendChild(itemElement);
    });
}

function loadTransactions() {
    const list = document.getElementById('transactions-list');
    list.innerHTML = '';
    
    DB.treasury.transactions.forEach(tx => {
        const item = document.createElement('div');
        item.className = 'transaction-item';
        item.innerHTML = `
            <div>
                <h4>${tx.type}</h4>
                <p>Сумма: ${tx.amount} HYPER</p>
                <p>Дата: ${new Date(tx.date).toLocaleDateString()}</p>
            </div>
        `;
        list.appendChild(item);
    });
}

// ===== ФУНКЦИИ УПРАВЛЕНИЯ =====
function publishNews(event) {
    event.preventDefault();
    
    const title = document.getElementById('news-title').value;
    const content = document.getElementById('news-content').value;
    
    DB.publishNews(title, content);
    
    document.getElementById('news-title').value = '';
    document.getElementById('news-content').value = '';
    
    loadNews();
    loadEmperorDashboard();
    alert('Новость опубликована!');
}

function createProvince(event) {
    event.preventDefault();
    
    const name = document.getElementById('province-name').value;
    const description = document.getElementById('province-description').value;
    
    DB.createProvince(name, description);
    
    document.getElementById('province-name').value = '';
    document.getElementById('province-description').value = '';
    
    loadProvinces();
    loadEmperorDashboard();
    alert('Провинция создана!');
}

function addMarketItem(event) {
    event.preventDefault();
    
    const name = document.getElementById('item-name').value;
    const description = document.getElementById('item-description').value;
    const price = parseInt(document.getElementById('item-price').value);
    
    DB.addMarketItem(name, description, price);
    
    document.getElementById('item-name').value = '';
    document.getElementById('item-description').value = '';
    document.getElementById('item-price').value = '';
    
    loadMarketItems();
    alert('Товар добавлен!');
}

function approveApplication(applicationId) {
    const citizenId = DB.approveApplication(applicationId);
    
    if (citizenId) {
        alert(`Гражданство одобрено! ID: ${citizenId}`);
        loadEmperorDashboard();
    }
}

function rejectApplication(applicationId) {
    DB.rejectApplication(applicationId);
    loadApplications();
    alert('Заявка отклонена');
}

function changeRank(citizenId) {
    const ranks = ['НОВИЧОК', 'ГРАЖДАНИН', 'СТРАЖ', 'ОФИЦЕР', 'ГЕНЕРАЛ', 'СЕНАТОР'];
    const citizen = DB.citizens[citizenId];
    
    if (citizen) {
        const currentIndex = ranks.indexOf(citizen.rank);
        if (currentIndex < ranks.length - 1) {
            citizen.rank = ranks[currentIndex + 1];
            DB.saveToStorage();
            loadCitizens();
            alert(`Ранг повышен до: ${citizen.rank}`);
        } else {
            alert('Достигнут максимальный ранг');
        }
    }
}

function deactivateCitizen(citizenId) {
    if (confirm('Вы уверены?')) {
        DB.citizens[citizenId].isActive = false;
        DB.saveToStorage();
        loadCitizens();
    }
}

function deleteNews(newsId) {
    DB.news = DB.news.filter(news => news.id !== newsId);
    DB.saveToStorage();
    loadNews();
}

function deleteMarketItem(itemId) {
    DB.marketItems = DB.marketItems.filter(item => item.id !== itemId);
    DB.saveToStorage();
    loadMarketItems();
}

function issueCurrency() {
    const amount = prompt('Сколько HYPER выпустить?', '100000');
    if (amount && parseInt(amount) > 0) {
        DB.issueCurrency(parseInt(amount));
        loadEmperorDashboard();
        alert('Валюта выпущена!');
    }
}

function distributeSalary() {
    const amount = prompt('Сумма зарплаты?', '500');
    if (amount && parseInt(amount) > 0) {
        Object.values(DB.citizens).forEach(citizen => {
            if (citizen.id !== 'HIT-00000') {
                citizen.balance += parseInt(amount);
                DB.treasury.balance -= parseInt(amount);
                DB.treasury.transactions.push({
                    type: 'Зарплата',
                    amount: parseInt(amount),
                    date: new Date().toISOString()
                });
            }
        });
        DB.saveToStorage();
        loadEmperorDashboard();
        alert('Зарплата выдана!');
    }
}

function logout() {
    DB.logout();
}