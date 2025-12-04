// Инициализация
const md = window.markdownit();
let currentSession = null;
let currentScript = null;
let currentStep = 0;
let isProcessing = false;
let sessions = {};

// DOM элементы
const elements = {
    // Кнопки
    apiSettingsBtn: document.getElementById('apiSettingsBtn'),
    saveApiBtn: document.getElementById('saveApiBtn'),
    newSessionBtn: document.getElementById('newSessionBtn'),
    saveSessionBtn: document.getElementById('saveSessionBtn'),
    loadSessionBtn: document.getElementById('loadSessionBtn'),
    sendButton: document.getElementById('sendButton'),
    clearChatBtn: document.getElementById('clearChatBtn'),
    
    // Модальные окна
    apiModal: document.getElementById('apiModal'),
    sessionsModal: document.getElementById('sessionsModal'),
    
    // Поля ввода
    apiKeyInput: document.getElementById('apiKeyInput'),
    messageInput: document.getElementById('messageInput'),
    sessionTitleInput: document.getElementById('sessionTitleInput'),
    
    // Контейнеры
    messagesContainer: document.getElementById('messagesContainer'),
    sessionsList: document.getElementById('sessionsList'),
    
    // Статусы и информация
    statusIndicator: document.getElementById('statusIndicator'),
    statusText: document.getElementById('statusText'),
    sessionTitle: document.getElementById('sessionTitle'),
    sessionStartTime: document.getElementById('sessionStartTime'),
    messageCount: document.getElementById('messageCount'),
    currentScenario: document.getElementById('currentScenario')
};

// База скриптов МПТ (все основные скрипты из документа)
const mptScripts = {
    "no_energy": {
        name: "Нет сил и энергии",
        description: "Исследование потери энергии и поиск ресурсов",
        steps: [
            "Есть ли какая-то область твоей жизни, где тебе особенно не хватает энергии?",
            "Как ты сейчас формулируешь свои цели в этой сфере?",
            "Что именно сейчас происходит в этой сфере? Опиши свои действия и результат, который ты получаешь.",
            "Как ты себя при этом чувствуешь?",
            "Хочешь изменить это?",
            "Насколько тебе важно начать чувствовать себя и действовать по-новому? Оцени от 1 до 10.",
            "Какова цель твоих действий в найденном контексте жизни?",
            "Что ты хочешь получить, сделав это?",
            "К чему это приведет тебя?",
            "Какую потребность ты тогда реализуешь?",
            "Является ли это твоей самой важной потребностью или есть что-то глубже?",
            "Как ты будешь себя ощущать, когда эта потребность будет реализована?",
            "Посмотри, где именно в теле переживается потребность так себя ощущать?",
            "Опиши это телесное ощущение — его локализацию, характеристики.",
            "Если бы у тебя был образ или метафора этого ощущения — на что бы оно могло быть похоже?",
            "Если бы ты сейчас мог представить себя этим ощущением — как бы ты себя почувствовал?",
            "Возникает ли в теле импульс подвигаться?",
            "Хочешь ли ты позволить телу реализовать это движение?",
            "Как изменились твои ощущения?"
        ]
    },
    
    "irritation": {
        name: "Раздражение на других",
        description: "Работа с раздражающими качествами в других людях",
        steps: [
            "Есть ли какое-то качество, которое тебя сильнее всего раздражает в других?",
            "Кто для тебя является самым ярким примером такого человека?",
            "Представь, что он находится напротив тебя. Можешь описать его так, чтобы я тоже мог его себе представить?",
            "Представь, что он прямо сейчас проявляет это качество.",
            "Что ты чувствуешь, глядя на это?",
            "Оцени заряженность этих эмоций от 1 до 10.",
            "Если бы ты прямо сейчас мог представить, что становишься этим человеком — как бы это могло ощущаться?",
            "Как изменились бы твои чувства и телесные ощущения?",
            "Представь, что ты сейчас действуешь, проявляя это качество.",
            "Чего ты при этом хочешь?",
            "Почему тебе важно реализовывать это желание?",
            "Где именно в теле локализовано это желание?",
            "Если бы у тебя был образ или метафора энергии этого желания — на что бы она могла быть похожа?",
            "А если бы ты теперь мог представить себя не этим человеком, а энергией желания — что бы изменилось?",
            "Как бы поменялись твои телесные ощущения?",
            "Если бы ты как энергия мог реализоваться через физическое движение — каким бы оно могло быть?",
            "Хочешь ли ты позволить своему телу реализовать это движение?",
            "Как изменились твои ощущения?"
        ]
    },
    
    "anxiety": {
        name: "Тревога и беспокойство",
        description: "Исследование тревожных состояний",
        steps: [
            "Какую тревогу или беспокойство ты хотел бы исследовать сегодня?",
            "Расскажи об этом в нескольких предложениях.",
            "Как ты действуешь, когда испытываешь эту тревогу?",
            "Какие результаты ты получаешь, когда действуешь таким образом?",
            "Что самого страшного может случиться в этой ситуации?",
            "И каковы будут последствия?",
            "Чем это страшно для тебя?",
            "Закрой глаза и представь, что это происходит прямо сейчас.",
            "Что ты чувствуешь, когда представляешь это?",
            "Переведи внимание на телесные ощущения. Что ты замечаешь?",
            "Можешь ли ты обнаружить центр этих ощущений?",
            "Где именно в теле ты это чувствуешь?",
            "Если бы ты прямо сейчас мог войти вниманием в самый центр этих ощущений и полностью с ними соединиться — как бы это могло переживаться?",
            "Опиши эти ощущения подробнее.",
            "Если бы у этих ощущений был образ или метафора — на что бы это было похоже?",
            "Рождается ли в теле импульс совершить какое-то движение?",
            "Хочешь ли ты позволить телу реализовать этот импульс?",
            "Как изменились ощущения после этого?"
        ]
    },
    
    "procrastination": {
        name: "Прокрастинация",
        description: "Работа с откладыванием важных дел",
        steps: [
            "Какую задачу или дело ты чаще всего откладываешь?",
            "Что происходит, когда ты думаешь об этой задаче?",
            "Какие чувства и эмоции возникают?",
            "Какой отклик возникает в теле?",
            "Что ты получаешь, откладывая эту задачу?",
            "Есть ли какая-то выгода в откладывании?",
            "Какую позитивную цель реализует прокрастинация?",
            "Что могло бы измениться, если бы ты начал действовать по-другому?",
            "Представь, что задача уже выполнена. Как ты себя чувствуешь?",
            "Что в этом состоянии самое приятное?",
            "Где в теле ты это чувствуешь?",
            "Если бы ты мог прямо сейчас соединиться с этим состоянием — как бы это ощущалось?",
            "Какой первый маленький шаг ты мог бы сделать?",
            "Что мешает сделать этот шаг прямо сейчас?",
            "Как бы ты мог обойти это препятствие?"
        ]
    },
    
    "self_criticism": {
        name: "Самокритика",
        description: "Работа с внутренним критиком",
        steps: [
            "Как звучит твоя самокритика? Какие слова ты чаще всего говоришь себе?",
            "Когда эта критика появляется? В каких ситуациях?",
            "Что ты чувствуешь, когда слышишь эти критические мысли?",
            "Какой отклик возникает в теле?",
            "Какую позитивную цель реализует эта самокритика?",
            "Что она пытается для тебя сделать?",
            "Если бы эта критика могла говорить от лица заботы — что бы она сказала?",
            "Представь себе образ этой самокритики. Как он выглядит?",
            "Если бы ты мог стать этим образом — как бы ты себя чувствовал?",
            "Чего ты хочешь на самом деле?",
            "Что важно для тебя?",
            "Как бы ты мог реализовать эту заботу по-другому, более мягко?",
            "Если бы у тебя был образ заботливого внутреннего голоса — как бы он звучал?",
            "Что бы он тебе говорил?",
            "Где в теле ты чувствуешь эту заботу?"
        ]
    },
    
    "indecision": {
        name: "Нерешительность",
        description: "Работа с трудностью принятия решений",
        steps: [
            "С каким решением ты сейчас столкнулся?",
            "Какие варианты ты рассматриваешь?",
            "Что ты чувствуешь, когда думаешь о каждом варианте?",
            "Где в теле ты это чувствуешь?",
            "Что самое страшное может случиться, если ты примешь неправильное решение?",
            "А что самое лучшее?",
            "Если бы ты точно знал, что решение будет правильным — что бы ты выбрал?",
            "Представь, что ты уже принял решение. Как ты себя чувствуешь?",
            "Что изменилось в ощущениях?",
            "Если бы у этого состояния был цвет или образ — каким бы он был?",
            "Как бы ты действовал из этого состояния?",
            "Какой самый маленький шаг ты мог бы сделать, чтобы проверить это решение?"
        ]
    },
    
    "money_fear": {
        name: "Страх денег",
        description: "Работа с ограничениями и страхами вокруг денег",
        steps: [
            "Какой конкретный страх или ограничение связан с деньгами?",
            "Когда этот страх возникает?",
            "Что ты чувствуешь, когда думаешь о больших деньгах?",
            "Что самое страшное может случиться, если у тебя будет много денег?",
            "Что ты можешь потерять?",
            "Что ты получишь, сохраняя текущую ситуацию?",
            "Если бы деньги были энергией — на что бы они были похожи?",
            "Представь себе поток денежной энергии. Как он выглядит?",
            "Если бы ты мог стать этим потоком — как бы это ощущалось?",
            "Какой отклик возникает в теле?",
            "Что изменится, если ты позволишь этой энергии свободно течь через тебя?",
            "Какой первый шаг ты мог бы сделать к большей финансовой свободе?"
        ]
    },
    
    "burnout": {
        name: "Выгорание",
        description: "Восстановление энергии после выгорания",
        steps: [
            "В какой сфере ты чувствуешь выгорание?",
            "Как это проявляется?",
            "Что ты чувствуешь в теле, когда думаешь об этой сфере?",
            "Чего не хватает больше всего?",
            "Что ты получил бы, если бы восстановил энергию?",
            "Как бы это изменило твою жизнь?",
            "Представь себе образ восстановленной энергии. Как он выглядит?",
            "Если бы ты мог стать этим образом — как бы ты себя чувствовал?",
            "Где в теле ты это чувствуешь?",
            "Какой первый маленький шаг к восстановлению ты мог бы сделать?",
            "Что мешает сделать этот шаг?",
            "Как можно обойти это препятствие?"
        ]
    },
    
    "conflict": {
        name: "Конфликты",
        description: "Работа с конфликтными ситуациями",
        steps: [
            "Опиши конфликтную ситуацию.",
            "Что ты чувствуешь в этой ситуации?",
            "Что чувствует другая сторона?",
            "Какую потребность ты пытаешься реализовать в этом конфликте?",
            "Какую потребность пытается реализовать другая сторона?",
            "Если бы вы оба могли реализовать свои потребности — как бы это выглядело?",
            "Представь себя на месте другого человека. Что ты чувствуешь?",
            "Что важно для него?",
            "Как можно реализовать обе потребности?",
            "Какой первый шаг к разрешению конфликта ты мог бы сделать?"
        ]
    },
    
    "perfectionism": {
        name: "Перфекционизм",
        description: "Работа с требовательностью к себе",
        steps: [
            "В чем проявляется твой перфекционизм?",
            "Что происходит, когда что-то получается не идеально?",
            "Что ты чувствуешь?",
            "Какую позитивную цель реализует перфекционизм?",
            "Что он пытается для тебя сделать?",
            "Какой ценой это достигается?",
            "Если бы ты мог быть чуть более снисходительным к себе — как бы это выглядело?",
            "Представь себе образ 'достаточно хорошего'. Как он выглядит?",
            "Если бы ты мог стать этим образом — как бы ты себя чувствовал?",
            "Где в теле ты это чувствуешь?",
            "Какой первый шаг к большей снисходительности ты мог бы сделать?"
        ]
    }
};

// Инициализация
function init() {
    loadApiKey();
    loadSessions();
    createNewSession();
    setupEventListeners();
    setupMessageInput();
}

// Загрузка сохраненного API ключа
function loadApiKey() {
    const savedKey = localStorage.getItem('mpt_cerebras_api_key');
    if (savedKey) {
        elements.apiKeyInput.value = savedKey;
        updateStatus('API ключ загружен', 'success');
    }
}

// Загрузка сохраненных сессий
function loadSessions() {
    const savedSessions = localStorage.getItem('mpt_sessions');
    if (savedSessions) {
        sessions = JSON.parse(savedSessions);
        updateSessionsList();
    }
}

// Обновление списка сессий
function updateSessionsList() {
    const sessionsList = elements.sessionsList;
    sessionsList.innerHTML = '';
    
    if (Object.keys(sessions).length === 0) {
        sessionsList.innerHTML = '<div class="no-sessions">Нет сохраненных сессий</div>';
        return;
    }
    
    Object.entries(sessions).forEach(([id, session]) => {
        const sessionElement = document.createElement('div');
        sessionElement.className = 'session-item';
        sessionElement.innerHTML = `
            <div class="session-item-title">${session.title || 'Без названия'}</div>
            <div class="session-item-meta">
                <span>${new Date(session.createdAt).toLocaleDateString()}</span>
                <span>${session.messages.length} сообщений</span>
            </div>
        `;
        
        sessionElement.addEventListener('click', () => {
            loadSession(id);
            closeModal('sessionsModal');
        });
        
        sessionsList.appendChild(sessionElement);
    });
}

// Создание новой сессии
function createNewSession(title = 'Новая сессия') {
    const sessionId = 'session_' + Date.now();
    
    currentSession = {
        id: sessionId,
        title: title,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [],
        script: null,
        step: 0
    };
    
    // Обновить интерфейс
    elements.sessionTitle.textContent = title;
    elements.sessionStartTime.textContent = 'только что';
    elements.messageCount.textContent = '0';
    elements.currentScenario.textContent = 'не выбран';
    
    // Очистить чат
    elements.messagesContainer.innerHTML = `
        <div class="message welcome-message">
            <div class="avatar">
                <i class="fas fa-brain"></i>
            </div>
            <div class="content">
                <div class="sender">МПТ Терапевт</div>
                <div class="text">
                    <p>👋 Начата новая сессия</p>
                    <p>Опишите вашу ситуацию или выберите сценарий слева.</p>
                    <p>Я помогу исследовать глубинные потребности и найти новые способы действий.</p>
                </div>
            </div>
        </div>
    `;
    
    currentScript = null;
    currentStep = 0;
    
    updateStatus('Новая сессия создана', 'success');
    scrollToBottom();
}

// Загрузка сессии
function loadSession(sessionId) {
    if (!sessions[sessionId]) {
        showMessage('error', 'Сессия не найдена');
        return;
    }
    
    const session = sessions[sessionId];
    currentSession = session;
    
    // Восстановить скрипт
    if (session.script) {
        currentScript = mptScripts[session.script];
        currentStep = session.step || 0;
        elements.currentScenario.textContent = currentScript?.name || session.script;
    }
    
    // Обновить интерфейс
    elements.sessionTitle.textContent = session.title;
    elements.sessionStartTime.textContent = new Date(session.createdAt).toLocaleTimeString();
    elements.messageCount.textContent = session.messages.length;
    
    // Восстановить сообщения
    elements.messagesContainer.innerHTML = '';
    session.messages.forEach(msg => {
        addMessage(msg.role === 'user' ? 'user' : 'ai', msg.content, false, true);
    });
    
    updateStatus(`Сессия "${session.title}" загружена`, 'success');
    scrollToBottom();
}

// Сохранение текущей сессии
function saveCurrentSession() {
    if (!currentSession) return;
    
    // Обновить данные сессии
    currentSession.updatedAt = new Date().toISOString();
    currentSession.messages = getChatHistory();
    currentSession.script = currentScript ? Object.keys(mptScripts).find(key => mptScripts[key] === currentScript) : null;
    currentSession.step = currentStep;
    
    // Сохранить название сессии
    const titleInput = elements.sessionTitleInput;
    const titleDisplay = elements.sessionTitle;
    
    if (titleInput.style.display !== 'none') {
        currentSession.title = titleInput.value || 'Без названия';
        titleDisplay.textContent = currentSession.title;
        titleInput.style.display = 'none';
        titleDisplay.style.display = 'block';
    }
    
    // Сохранить в хранилище
    sessions[currentSession.id] = currentSession;
    localStorage.setItem('mpt_sessions', JSON.stringify(sessions));
    
    updateSessionsList();
    showMessage('success', `Сессия "${currentSession.title}" сохранена`);
}

// Получение истории чата
function getChatHistory() {
    const messages = [];
    const messageElements = elements.messagesContainer.querySelectorAll('.message');
    
    messageElements.forEach(el => {
        if (el.classList.contains('welcome-message')) return;
        
        const isUser = el.classList.contains('user');
        const textElement = el.querySelector('.text');
        if (textElement) {
            const content = textElement.innerHTML;
            messages.push({
                role: isUser ? 'user' : 'assistant',
                content: content
            });
        }
    });
    
    return messages;
}

// Настройка обработчиков событий
function setupEventListeners() {
    // API ключ
    elements.apiSettingsBtn.addEventListener('click', () => openModal('apiModal'));
    elements.saveApiBtn.addEventListener('click', saveApiKey);
    
    // Сессии
    elements.newSessionBtn.addEventListener('click', () => {
        if (confirm('Создать новую сессию? Текущая сессия будет сохранена.')) {
            saveCurrentSession();
            createNewSession();
        }
    });
    
    elements.saveSessionBtn.addEventListener('click', () => {
        // Включить редактирование названия
        const titleInput = elements.sessionTitleInput;
        const titleDisplay = elements.sessionTitle;
        
        titleInput.value = titleDisplay.textContent;
        titleInput.style.display = 'block';
        titleDisplay.style.display = 'none';
        titleInput.focus();
        
        // Сохранить при потере фокуса или нажатии Enter
        titleInput.onblur = () => saveCurrentSession();
        titleInput.onkeypress = (e) => {
            if (e.key === 'Enter') {
                saveCurrentSession();
            }
        };
    });
    
    elements.loadSessionBtn.addEventListener('click', () => openModal('sessionsModal'));
    
    // Закрытие модальных окон
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // Клик вне модального окна
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target.id);
        }
    });
    
    // Отправка сообщения
    elements.sendButton.addEventListener('click', sendMessage);
    elements.messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // Сценарии
    document.querySelectorAll('.scenario-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const scenario = btn.dataset.scenario;
            startScenario(scenario);
        });
    });
}

// Настройка поля ввода сообщения
function setupMessageInput() {
    elements.messageInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 150) + 'px';
    });
}

// Открытие модального окна
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
    }
}

// Закрытие модального окна
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Сохранение API ключа
function saveApiKey() {
    const apiKey = elements.apiKeyInput.value.trim();
    
    if (!apiKey) {
        showMessage('error', 'Введите API ключ');
        return;
    }
    
    localStorage.setItem('mpt_cerebras_api_key', apiKey);
    updateStatus('API ключ сохранен', 'success');
    closeModal('apiModal');
    
    // Показать подтверждение
    showMessage('success', 'API ключ успешно сохранен');
}

// Обновление статуса
function updateStatus(text, type = 'info') {
    elements.statusText.textContent = text;
    
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6',
        processing: '#8b5cf6'
    };
    
    elements.statusIndicator.style.background = colors[type] || colors.info;
}

// Показать системное сообщение
function showMessage(type, text) {
    const colors = {
        success: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        error: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
        info: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)'
    };
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message system-message';
    messageDiv.innerHTML = `
        <div class="avatar">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        </div>
        <div class="content" style="background: ${colors[type]}; color: white;">
            <div class="sender">Система</div>
            <div class="text">${text}</div>
        </div>
    `;
    
    elements.messagesContainer.appendChild(messageDiv);
    scrollToBottom();
    
    // Автоматическое скрытие
    setTimeout(() => {
        messageDiv.style.opacity = '0';
        messageDiv.style.transform = 'translateY(-10px)';
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 300);
    }, 3000);
}

// Начало сценария
function startScenario(scenario) {
    if (!mptScripts[scenario]) {
        showMessage('error', 'Сценарий не найден');
        return;
    }
    
    const script = mptScripts[scenario];
    currentScript = script;
    currentStep = 0;
    
    // Обновить информацию
    elements.currentScenario.textContent = script.name;
    
    // Добавить сообщение о начале работы
    addMessage('ai', `Давайте исследуем тему <strong>${script.name}</strong>. ${script.description}<br><br>Готовы начать?`);
    
    updateStatus(`Работаем со сценарием: ${script.name}`, 'info');
}

// Добавление сообщения в чат
function addMessage(sender, text, isHtml = false, skipHistory = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const avatarIcon = sender === 'user' ? 'fas fa-user' : 'fas fa-brain';
    const senderName = sender === 'user' ? 'Вы' : 'МПТ Терапевт';
    
    let contentHtml = '';
    if (isHtml) {
        contentHtml = text;
    } else {
        contentHtml = md.render(text);
    }
    
    messageDiv.innerHTML = `
        <div class="avatar">
            <i class="${avatarIcon}"></i>
        </div>
        <div class="content">
            <div class="sender">${senderName}</div>
            <div class="text">${contentHtml}</div>
        </div>
    `;
    
    elements.messagesContainer.appendChild(messageDiv);
    
    // Обновить счетчик сообщений
    if (!skipHistory && currentSession) {
        const count = parseInt(elements.messageCount.textContent) + 1;
        elements.messageCount.textContent = count;
    }
    
    scrollToBottom();
    return messageDiv;
}

// Показать индикатор набора
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message';
    typingDiv.innerHTML = `
        <div class="avatar">
            <i class="fas fa-brain"></i>
        </div>
        <div class="content">
            <div class="sender">МПТ Терапевт</div>
            <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;
    
    elements.messagesContainer.appendChild(typingDiv);
    scrollToBottom();
    
    return typingDiv;
}

// Удалить индикатор набора
function removeTypingIndicator(typingDiv) {
    if (typingDiv && typingDiv.parentNode) {
        typingDiv.parentNode.removeChild(typingDiv);
    }
}

// Прокрутка вниз
function scrollToBottom() {
    elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
}

// Отправка сообщения
async function sendMessage() {
    const message = elements.messageInput.value.trim();
    
    if (!message) return;
    if (isProcessing) {
        showMessage('warning', 'Пожалуйста, подождите, идет обработка предыдущего сообщения');
        return;
    }
    
    // Проверить API ключ
    const apiKey = localStorage.getItem('mpt_cerebras_api_key');
    if (!apiKey) {
        showMessage('error', 'Сначала введите API ключ. Нажмите на кнопку API в правом верхнем углу.');
        openModal('apiModal');
        return;
    }
    
    // Добавить сообщение пользователя
    addMessage('user', message);
    
    // Очистить поле ввода
    elements.messageInput.value = '';
    elements.messageInput.style.height = 'auto';
    
    // Блокировка интерфейса
    isProcessing = true;
    elements.sendButton.disabled = true;
    elements.messageInput.disabled = true;
    updateStatus('Обрабатываю ответ...', 'processing');
    
    // Показать индикатор набора
    const typingIndicator = showTypingIndicator();
    
    try {
        let response;
        
        if (currentScript) {
            // Режим скрипта МПТ
            response = await processWithMptScript(message);
        } else {
            // Общий режим с ИИ
            response = await processWithAI(message, apiKey);
        }
        
        // Удалить индикатор набора
        removeTypingIndicator(typingIndicator);
        
        // Добавить ответ
        addMessage('ai', response);
        
    } catch (error) {
        console.error('Error:', error);
        removeTypingIndicator(typingIndicator);
        showMessage('error', `Ошибка: ${error.message}`);
    } finally {
        // Разблокировать интерфейс
        isProcessing = false;
        elements.sendButton.disabled = false;
        elements.messageInput.disabled = false;
        updateStatus('Готов к работе', 'success');
    }
}

// Обработка с помощью скрипта МПТ
function processWithMptScript(userMessage) {
    return new Promise((resolve) => {
        setTimeout(() => {
            let response;
            
            if (currentStep < currentScript.steps.length) {
                // Задать следующий вопрос из скрипта
                response = currentScript.steps[currentStep];
                currentStep++;
                
                // Если это последний вопрос, добавить завершение
                if (currentStep === currentScript.steps.length) {
                    response += '\n\n🎯 **Мы прошли весь процесс.** Как ты себя теперь чувствуешь? Есть ли какое-то конкретное действие, которое ты готов сделать?';
                }
            } else {
                // После завершения скрипта
                response = 'Благодарю за работу! Этот сценарий завершен. Хотите исследовать что-то еще или есть конкретное действие, которое вы планируете сделать?';
                currentScript = null;
                currentStep = 0;
                elements.currentScenario.textContent = 'не выбран';
            }
            
            resolve(response);
        }, 1000);
    });
}

// Обработка с помощью ИИ
async function processWithAI(userMessage, apiKey) {
    // Создаем промпт для ИИ
    const systemPrompt = `Ты — МПТ терапевт (Мета-Персональная Терапия). Используй эти принципы:

1. **Телесные ощущения** — всегда спрашивай, что человек чувствует в теле
2. **Глубинные потребности** — ищи позитивную цель за любым поведением
3. **Образы и метафоры** — используй метафоры для исследования состояний
4. **Конкретные действия** — завершай сессию конкретным шагом

Правила:
- Говори на "ты"
- При "не знаю" спроси: "А если бы знал, на что бы это было похоже?"
- Избегай советов, лучше задавай открытые вопросы
- Фокусируйся на ощущениях в теле
- Помоги найти новый способ действовать

Текущий диалог: ${JSON.stringify(getChatHistory().slice(-3))}

Будь эмпатичным, поддерживающим, но не сентиментальным.`;

    try {
        // Здесь будет реальный вызов API Cerebras
        // Для демо используем имитацию
        
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Примеры ответов ИИ в стиле МПТ
        const mptResponses = [
            "Интересно. Что ты чувствуешь в теле, когда говоришь об этом? Где именно ты это ощущаешь?",
            "Я понимаю. Давай исследуем это глубже. Если бы это состояние было образом или метафорой — на что бы оно было похоже?",
            "Спасибо, что делишься. Какую позитивную цель ты реализуешь в этой ситуации? Чего ты на самом деле хочешь?",
            "Замечаю напряжение в твоих словах. Как бы ты мог действовать по-другому, если бы слушал свои истинные желания?",
            "Что изменится, если ты позволишь себе почувствовать это полностью? Какие новые возможности могут открыться?",
            "Давай представим, что эта ситуация уже решена. Как ты себя тогда чувствуешь? Что самое приятное в этом состоянии?",
            "Какой самый маленький шаг ты мог бы сделать уже сегодня, даже если он кажется незначительным?",
            "Если бы твое тело могло говорить через это ощущение — что бы оно хотело сказать?",
            "Что важно для тебя в этой ситуации? Какая глубинная ценность стоит за этим?",
            "Как бы это выглядело, если бы ты действовал из состояния внутренней гармонии?"
        ];
        
        return mptResponses[Math.floor(Math.random() * mptResponses.length)];
        
    } catch (error) {
        throw new Error(`Ошибка API: ${error.message}`);
    }
}

// Запуск при загрузке
document.addEventListener('DOMContentLoaded', init);