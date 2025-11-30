// Хранилище паролей в localStorage
const STORAGE_KEY = 'passwords';

// Получение паролей из localStorage
function getPasswords() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

// Сохранение паролей в localStorage
function savePasswords(passwords) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(passwords));
}

// Генерация уникального ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

// Генерация пароля
function generatePassword(length, options) {
  const { includeLower, includeUpper, includeNumbers, includeSymbols } = options;
  
  let charset = '';
  if (includeLower) charset += 'abcdefghijklmnopqrstuvwxyz';
  if (includeUpper) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (includeNumbers) charset += '0123456789';
  if (includeSymbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';
  
  if (charset === '') {
    alert('Выберите хотя бы один тип символов');
    return '';
  }
  
  let password = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length);
    password += charset[randomIndex];
  }
  
  return password;
}

// Добавление пароля
function addPassword(login, password, url) {
  const passwords = getPasswords();
  const newEntry = {
    id: generateId(),
    login,
    password,
    url: url || '',
    createdAt: new Date().toISOString()
  };
  
  passwords.push(newEntry);
  savePasswords(passwords);
  return newEntry;
}

// Удаление пароля
function deletePassword(id) {
  const passwords = getPasswords().filter(p => p.id !== id);
  savePasswords(passwords);
}

// Поиск паролей
function searchPasswords(query) {
  const passwords = getPasswords();
  if (!query.trim()) return passwords;
  
  const q = query.toLowerCase();
  return passwords.filter(p => 
    p.login.toLowerCase().includes(q) || 
    (p.url && p.url.toLowerCase().includes(q))
  );
}

// Отображение списка паролей
function renderPasswordList(query = '') {
  const passwords = searchPasswords(query);
  const container = document.getElementById('passwordList');
  
  if (passwords.length === 0) {
    container.innerHTML = '<div class="empty-state">Пароли не найдены. Добавьте первый пароль!</div>';
    return;
  }
  
  container.innerHTML = passwords.map(p => `
    <div class="password-item">
      <div>
        <h3>${p.login}</h3>
        <p>${p.url ? `URL: ${p.url}` : 'URL: не указан'}</p>
        <div class="password-content">
          <span class="password-value">${p.password}</span>
          <button class="btn secondary copy-password" data-password="${p.password}">Копировать</button>
        </div>
      </div>
      <div class="password-actions">
        <button class="btn secondary delete-password" data-id="${p.id}">Удалить</button>
      </div>
    </div>
  `).join('');
  
  // Добавляем обработчики для кнопок
  container.querySelectorAll('.copy-password').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const password = e.target.getAttribute('data-password');
      navigator.clipboard.writeText(password).then(() => {
        e.target.textContent = 'Скопировано!';
        setTimeout(() => {
          e.target.textContent = 'Копировать';
        }, 2000);
      });
    });
  });
  
  container.querySelectorAll('.delete-password').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-id');
      if (confirm('Удалить этот пароль?')) {
        deletePassword(id);
        renderPasswordList(document.getElementById('search').value);
      }
    });
  });
}

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
  // Регистрация сервис-воркера
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js')
      .then(registration => console.log('SW registered'))
      .catch(error => console.log('SW registration failed'));
  }
  
  // Генератор паролей
  const lengthSlider = document.getElementById('length');
  const lengthValue = document.getElementById('lengthValue');
  const includeLower = document.getElementById('includeLower');
  const includeUpper = document.getElementById('includeUpper');
  const includeNumbers = document.getElementById('includeNumbers');
  const includeSymbols = document.getElementById('includeSymbols');
  const generateBtn = document.getElementById('generateBtn');
  const passwordOutput = document.getElementById('passwordOutput');
  const copyBtn = document.getElementById('copyBtn');
  
  lengthValue.textContent = lengthSlider.value;
  
  lengthSlider.addEventListener('input', () => {
    lengthValue.textContent = lengthSlider.value;
  });
  
  generateBtn.addEventListener('click', () => {
    const options = {
      includeLower: includeLower.checked,
      includeUpper: includeUpper.checked,
      includeNumbers: includeNumbers.checked,
      includeSymbols: includeSymbols.checked
    };
    
    const password = generatePassword(parseInt(lengthSlider.value), options);
    passwordOutput.value = password;
  });
  
  copyBtn.addEventListener('click', () => {
    if (passwordOutput.value) {
      navigator.clipboard.writeText(passwordOutput.value).then(() => {
        copyBtn.textContent = 'Скопировано!';
        setTimeout(() => {
          copyBtn.textContent = 'Копировать';
        }, 2000);
      });
    }
  });
  
  // Форма добавления пароля
  const passwordForm = document.getElementById('passwordForm');
  passwordForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const login = document.getElementById('login').value.trim();
    const password = document.getElementById('password').value.trim();
    const url = document.getElementById('url').value.trim();
    
    if (!login || !password) {
      alert('Заполните логин и пароль');
      return;
    }
    
    addPassword(login, password, url);
    passwordForm.reset();
    renderPasswordList();
    
    // Автоматически подставляем сгенерированный пароль
    document.getElementById('password').value = passwordOutput.value;
  });
  
  // Поиск паролей
  const searchInput = document.getElementById('search');
  searchInput.addEventListener('input', (e) => {
    renderPasswordList(e.target.value);
  });
  
  // Изначальное отображение списка
  renderPasswordList();
});