// ===== ПАСПОРТ =====
document.addEventListener('DOMContentLoaded', function() {
    loadPassportData();
});

function loadPassportData() {
    const user = DB.checkAuth();
    if (!user) return;
    
    document.getElementById('passport-name').textContent = user.name;
    document.getElementById('passport-id').textContent = user.id;
    document.getElementById('passport-province').textContent = user.province;
    document.getElementById('registration-date').textContent = new Date(user.registrationDate).toLocaleDateString();
    document.getElementById('expiry-date').textContent = new Date(user.expiryDate).toLocaleDateString();
    document.getElementById('light-level').textContent = user.lightLevel + ' / 5.0';
    document.getElementById('hyper-balance').textContent = user.balance + ' HYPER';
    
    const rankDisplay = document.getElementById('passport-rank-display');
    rankDisplay.textContent = 'РАНГ: ' + user.rank;
    
    // Генерация QR-кода
    generateQRCode(user);
}

function generateQRCode(userData) {
    const qrContainer = document.getElementById('passport-qr');
    qrContainer.innerHTML = '';
    
    const canvas = document.createElement('canvas');
    canvas.width = 100;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 100, 100);
    
    ctx.fillStyle = '#fff';
    const dataString = JSON.stringify({
        id: userData.id,
        name: userData.name,
        province: userData.province
    });
    
    let hash = 0;
    for (let i = 0; i < dataString.length; i++) {
        hash = ((hash << 5) - hash) + dataString.charCodeAt(i);
        hash = hash & hash;
    }
    
    for (let i = 0; i < 20; i++) {
        for (let j = 0; j < 20; j++) {
            const value = (hash >> (i * j) % 32) & 1;
            if (value) {
                ctx.fillRect(i * 5, j * 5, 5, 5);
            }
        }
    }
    
    qrContainer.appendChild(canvas);
}

function renewPassport() {
    showNotification('Обновление паспорта', 'Паспорт будет обновлен на 2 года', 'info');
}

function downloadPassport() {
    showNotification('Скачивание', 'Паспорт сохраняется в PDF...', 'info');
}

function sharePassport() {
    showNotification('Отправка', 'Ссылка на паспорт скопирована', 'success');
}