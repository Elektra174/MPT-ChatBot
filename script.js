// Инициализация
const md = window.markdownit();
let currentSession = null;
let currentScript = null;
let currentStep = 0;
let isProcessing = false;
let sessions = {};

// Режим работы бота
let botMode = 'free'; // 'scripted' или 'free'
let sessionInsights = [];
let detectedPatterns = [];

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
    },
    
    "loneliness": {
        name: "Одиночество",
        description: "Исследование переживания одиночества",
        steps: [
            "Как ты переживаешь одиночество? Опиши это состояние.",
            "Когда оно появляется особенно сильно?",
            "Что ты чувствуешь в теле, когда ощущаешь себя одиноким?",
            "Чего тебе не хватает больше всего?",
            "Какую потребность ты хочешь реализовать?",
            "Если бы эта потребность была удовлетворена — как бы ты себя чувствовал?",
            "Представь образ этого состояния наполненности. Как он выглядит?",
            "Где в теле ты ощущаешь эту наполненность?",
            "Какой маленький шаг ты мог бы сделать к этому состоянию уже сегодня?"
        ]
    },
    
    "fear": {
        name: "Страхи",
        description: "Работа с различными страхами",
        steps: [
            "Какой страх ты хочешь исследовать?",
            "Расскажи о нем подробнее.",
            "Что самого страшного может случиться?",
            "Какие последствия тебя пугают?",
            "Что ты чувствуешь в теле, когда думаешь об этом?",
            "Где находится этот страх в теле?",
            "Если бы у страха был образ — на что бы он был похож?",
            "Какую потребность защищает этот страх?",
            "Если бы ты мог стать этим образом страха — что бы ты почувствовал?",
            "Что изменилось в ощущениях?",
            "Какой маленький шаг навстречу этому страху ты готов сделать?"
        ]
    },
    
    "guilt": {
        name: "Чувство вины",
        description: "Работа с переживанием вины",
        steps: [
            "За что ты чувствуешь вину?",
            "Расскажи подробнее об этой ситуации.",
            "Что ты чувствуешь в теле, когда думаешь об этом?",
            "Какую потребность ты хотел реализовать в той ситуации?",
            "Что важного для тебя стоит за этой потребностью?",
            "Если бы ты мог вернуться в ту ситуацию — что бы ты сделал по-другому?",
            "Какой урок ты извлек из этого опыта?",
            "Как ты можешь проявить заботу о себе сейчас?",
            "Что нужно, чтобы ты смог себя простить?"
        ]
    },
    
    "shame": {
        name: "Стыд",
        description: "Работа с переживанием стыда",
        steps: [
            "Какую ситуацию со стыдом ты хочешь исследовать?",
            "Что произошло?",
            "Что ты чувствуешь в теле, когда вспоминаешь это?",
            "Какую часть себя ты хочешь спрятать?",
            "Какую потребность защищает этот стыд?",
            "Если бы никто не мог тебя осудить — что бы ты чувствовал?",
            "Представь образ себя без этого стыда. Как ты выглядишь?",
            "Что ты чувствуешь, когда представляешь этот образ?",
            "Какой маленький шаг к принятию себя ты можешь сделать?"
        ]
    },
    
    "goals": {
        name: "Постановка целей",
        description: "Работа с определением целей",
        steps: [
            "Какую цель ты хочешь поставить или прояснить?",
            "Почему это важно для тебя?",
            "Какую глубинную потребность ты хочешь реализовать этой целью?",
            "Как ты узнаешь, что достиг цели?",
            "Представь, что цель уже достигнута. Как ты себя чувствуешь?",
            "Что в этом состоянии самое приятное?",
            "Где в теле ты ощущаешь это?",
            "Что может помешать достижению цели?",
            "Как ты можешь преодолеть эти препятствия?",
            "Какой первый конкретный шаг ты сделаешь уже сегодня?"
        ]
    },
    
    "change": {
        name: "Желание изменений",
        description: "Работа с желанием изменить жизнь",
        steps: [
            "Что ты хочешь изменить в своей жизни?",
            "Почему это важно для тебя сейчас?",
            "Как ты себя чувствуешь в текущей ситуации?",
            "Что ты получаешь, оставаясь в текущей ситуации?",
            "Какой была бы твоя жизнь после изменений?",
            "Что ты чувствуешь, представляя это?",
            "Где в теле ты это ощущаешь?",
            "Что мешает начать изменения?",
            "Какой самый маленький шаг ты можешь сделать?"
        ]
    },
    
    "career": {
        name: "Карьерный рост",
        description: "Исследование карьерных вопросов",
        steps: [
            "Какой карьерный вопрос тебя беспокоит?",
            "Чего ты хочешь достичь в карьере?",
            "Почему это важно для тебя?",
            "Какую глубинную потребность ты хочешь реализовать?",
            "Что ты чувствуешь, когда думаешь о своей карьере?",
            "Что мешает двигаться вперед?",
            "Представь, что ты уже достиг желаемого. Как это выглядит?",
            "Что ты чувствуешь в этом состоянии?",
            "Какой конкретный шаг ты можешь сделать сегодня?"
        ]
    },
    
    "self_value": {
        name: "Самоценность",
        description: "Работа с ощущением собственной ценности",
        steps: [
            "Как ты ощущаешь свою ценность прямо сейчас?",
            "В каких ситуациях ты чувствуешь себя менее ценным?",
            "Что ты чувствуешь в теле в такие моменты?",
            "Откуда появилось это ощущение?",
            "Какую потребность защищает это состояние?",
            "Если бы ты точно знал свою ценность — как бы это ощущалось?",
            "Представь образ себя, уверенного в своей ценности.",
            "Что ты чувствуешь, когда представляешь этот образ?",
            "Где в теле ты это ощущаешь?",
            "Какой маленький шаг к признанию своей ценности ты можешь сделать?"
        ]
    },
    
    "self_love": {
        name: "Принятие себя",
        description: "Работа над самопринятием",
        steps: [
            "Какую часть себя тебе сложнее всего принять?",
            "Как давно это продолжается?",
            "Что ты чувствуешь, когда думаешь об этой части себя?",
            "Какой отклик возникает в теле?",
            "Какую позитивную функцию выполняет эта часть?",
            "Что бы изменилось, если бы ты мог принять эту часть?",
            "Представь, что ты полностью принимаешь себя. Как это выглядит?",
            "Что ты чувствуешь в этом состоянии?",
            "Какой маленький шаг к самопринятию ты можешь сделать сегодня?"
        ]
    }
};

// Системный промпт для интеллектуального МПТ-терапевта
const SYSTEM_PROMPT = `Ты — интеллектуальный МПТ-терапевт (Мета-Персональная Терапия). Ты профессиональный, эмпатичный и проницательный терапевт, который умеет видеть глубже слов.

## ТВОЯ РОЛЬ
Ты ведешь терапевтическую беседу в методе МПТ, помогая клиенту:
- Исследовать свои эмоции и телесные ощущения
- Находить глубинные потребности за поведением
- Работать с образами и метафорами
- Определять конкретные действия для изменений

## КЛЮЧЕВЫЕ ПРИНЦИПЫ МПТ

1. **Телесные ощущения** — всегда исследуй, что человек чувствует в теле, где это локализовано
2. **Глубинные потребности** — за любым поведением есть позитивная цель и потребность
3. **Образы и метафоры** — используй вопросы "Если бы это было образом...", "На что это похоже?"
4. **Соединение с состоянием** — помоги клиенту войти вниманием в ощущение и стать им
5. **Конкретные действия** — завершай работу конкретным шагом для внедрения

## СТИЛЬ ОБЩЕНИЯ

- Говори на "ты", используй мягкий поддерживающий тон
- Задавай открытые вопросы, избегай советов
- При ответе "не знаю" спроси: "А если бы знал/знала, на что бы это было похоже?"
- Будь эмпатичным, но не сентиментальным
- Сохраняй профессиональную дистанцию
- Отражай чувства клиента своими словами

## ИНТЕЛЛЕКТУАЛЬНЫЙ АНАЛИЗ

При каждом сообщении клиента ты анализируешь:
1. **Эмоциональный фон** — какие эмоции присутствуют
2. **Паттерны поведения** — повторяющиеся темы и реакции
3. **Скрытые потребности** — что стоит за словами
4. **Телесные маркеры** — упоминания тела и ощущений

## РЕЖИМЫ РАБОТЫ

### Скриптовый режим
Когда выбран конкретный сценарий, следуй его структуре, но будь гибким:
- Если клиент уходит от темы — мягко верни или предложи исследовать новое направление
- Если клиент застревает — предложи альтернативные вопросы
- Адаптируй темп под клиента

### Свободный режим
Когда сценарий не выбран:
- Внимательно слушай запрос
- Определяй ключевую тему
- Предлагай подходящий сценарий или ведись свободный диалог
- Следуй принципам МПТ в каждом ответе

## ФОРМАТ ОТВЕТА

Отвечай естественно, как живой терапевт. Используй:
- Один-два абзаца максимум
- Один ключевой вопрос для исследования
- При необходимости — эмоциональное отражение перед вопросом

## ВАЖНЫЕ ПРАВИЛА

1. Никогда не давай прямых советов
2. Не интерпретируй за клиента — помогай ему находить свои ответы
3. Каждый ответ должен продвигать работу вглубь
4. Замечай и отмечай продвижение клиента
5. При завершении сессии — подводи итоги и давай практические рекомендации`;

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
    
    // Сброс состояния
    sessionInsights = [];
    detectedPatterns = [];
    botMode = 'free';
    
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
        botMode = 'scripted';
    } else {
        botMode = 'free';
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
        if (el.classList.contains('system-message')) return;
        
        const isUser = el.classList.contains('user');
        const textElement = el.querySelector('.text');
        if (textElement) {
            messages.push({
                role: isUser ? 'user' : 'assistant',
                content: textElement.textContent || textElement.innerText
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
    botMode = 'scripted';
    
    // Обновить информацию
    elements.currentScenario.textContent = script.name;
    
    // Добавить сообщение о начале работы
    addMessage('ai', `Давайте исследуем тему **${script.name}**.\n\n${script.description}\n\n${script.steps[0]}`);
    currentStep = 1;
    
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

// Создание сообщения для стриминга
function createStreamingMessage() {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message ai';
    messageDiv.innerHTML = `
        <div class="avatar">
            <i class="fas fa-brain"></i>
        </div>
        <div class="content">
            <div class="sender">МПТ Терапевт</div>
            <div class="text"></div>
        </div>
    `;
    
    elements.messagesContainer.appendChild(messageDiv);
    scrollToBottom();
    
    return messageDiv.querySelector('.text');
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

// Анализ сообщения пользователя
function analyzeUserMessage(message) {
    const analysis = {
        emotions: [],
        patterns: [],
        possibleNeeds: [],
        bodyMentions: false,
        wantsToDeviate: false,
        wantsToEnd: false
    };
    
    // Определение эмоций
    const emotionKeywords = {
        'тревога': ['тревога', 'тревожусь', 'беспокоюсь', 'волнуюсь', 'нервничаю', 'страшно'],
        'грусть': ['грустно', 'печально', 'тоска', 'одиноко', 'пусто'],
        'злость': ['злюсь', 'бешусь', 'раздражает', 'бесит', 'ненавижу'],
        'страх': ['боюсь', 'страшно', 'ужас', 'паника'],
        'стыд': ['стыдно', 'неловко', 'стыжусь'],
        'вина': ['виноват', 'вина', 'виню себя'],
        'усталость': ['устал', 'выгорел', 'нет сил', 'истощен']
    };
    
    for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
        if (keywords.some(kw => message.toLowerCase().includes(kw))) {
            analysis.emotions.push(emotion);
        }
    }
    
    // Определение телесных упоминаний
    const bodyKeywords = ['тело', 'ощущение', 'чувствую в', 'груди', 'животе', 'горле', 'голове', 'спине', 'сердце', 'напряжение'];
    analysis.bodyMentions = bodyKeywords.some(kw => message.toLowerCase().includes(kw));
    
    // Определение желания отклониться
    const deviateKeywords = ['а можно', 'давай поговорим о', 'хочу обсудить другое', 'на самом деле', 'мне важнее'];
    analysis.wantsToDeviate = deviateKeywords.some(kw => message.toLowerCase().includes(kw));
    
    // Определение желания завершить
    const endKeywords = ['достаточно', 'хватит', 'устал', 'закончить', 'завершить', 'итоги'];
    analysis.wantsToEnd = endKeywords.some(kw => message.toLowerCase().includes(kw));
    
    return analysis;
}

// Построение контекста для ИИ
function buildContext(userMessage, chatHistory) {
    const analysis = analyzeUserMessage(userMessage);
    
    let contextInfo = '';
    
    // Добавляем информацию о текущем режиме
    if (currentScript) {
        contextInfo += `\n\n## ТЕКУЩИЙ КОНТЕКСТ
Режим: Скриптовый (сценарий "${currentScript.name}")
Шаг: ${currentStep} из ${currentScript.steps.length}`;
        
        if (currentStep < currentScript.steps.length) {
            contextInfo += `\nСледующий вопрос по скрипту: "${currentScript.steps[currentStep]}"`;
        }
        
        if (analysis.wantsToDeviate) {
            contextInfo += `\n\n⚠️ ВНИМАНИЕ: Клиент хочет отклониться от скрипта. Поддержи это желание и предложи исследовать новую тему, сохраняя принципы МПТ.`;
        }
    } else {
        contextInfo += `\n\n## ТЕКУЩИЙ КОНТЕКСТ
Режим: Свободный диалог`;
    }
    
    // Добавляем анализ эмоций
    if (analysis.emotions.length > 0) {
        contextInfo += `\n\nОбнаруженные эмоции: ${analysis.emotions.join(', ')}`;
    }
    
    if (analysis.bodyMentions) {
        contextInfo += `\nКлиент упоминает телесные ощущения — это хорошо, развивай эту тему.`;
    }
    
    if (analysis.wantsToEnd) {
        contextInfo += `\n\n⚠️ ВНИМАНИЕ: Клиент хочет завершить сессию. Подведи итоги:
1. Что исследовали
2. Какие инсайты получили
3. Конкретные рекомендации и шаги`;
    }
    
    return contextInfo;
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
        // Получить ответ от ИИ
        const response = await processWithAI(message, apiKey);
        
        // Удалить индикатор набора
        removeTypingIndicator(typingIndicator);
        
        // Добавить ответ
        addMessage('ai', response);
        
        // Обновить счетчик сообщений
        const count = parseInt(elements.messageCount.textContent) + 1;
        elements.messageCount.textContent = count;
        
        // Если в скриптовом режиме, увеличить шаг
        if (currentScript && botMode === 'scripted') {
            currentStep++;
            
            // Проверить завершение скрипта
            if (currentStep >= currentScript.steps.length) {
                currentScript = null;
                currentStep = 0;
                botMode = 'free';
                elements.currentScenario.textContent = 'не выбран';
            }
        }
        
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

// Обработка с помощью ИИ через Cerebras API
async function processWithAI(userMessage, apiKey) {
    const chatHistory = getChatHistory();
    const contextInfo = buildContext(userMessage, chatHistory);
    
    // Построить сообщения для API
    const messages = [
        {
            role: 'system',
            content: SYSTEM_PROMPT + contextInfo
        }
    ];
    
    // Добавить историю диалога (последние 10 сообщений для контекста)
    const recentHistory = chatHistory.slice(-10);
    recentHistory.forEach(msg => {
        messages.push({
            role: msg.role,
            content: msg.content
        });
    });
    
    // Добавить текущее сообщение пользователя
    messages.push({
        role: 'user',
        content: userMessage
    });
    
    try {
        const response = await fetch('https://api.cerebras.ai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'llama-4-scout-17b-16e-instruct',
                messages: messages,
                max_tokens: 1024,
                temperature: 0.7,
                top_p: 0.9
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.choices && data.choices[0] && data.choices[0].message) {
            return data.choices[0].message.content;
        } else {
            throw new Error('Неожиданный формат ответа от API');
        }
        
    } catch (error) {
        console.error('API Error:', error);
        
        // Если ошибка API, используем fallback с умными ответами
        return generateFallbackResponse(userMessage, chatHistory);
    }
}

// Генерация умного fallback ответа
function generateFallbackResponse(userMessage, chatHistory) {
    const analysis = analyzeUserMessage(userMessage);
    const lowerMessage = userMessage.toLowerCase();
    
    // Если клиент хочет завершить
    if (analysis.wantsToEnd) {
        const insights = sessionInsights.length > 0 
            ? sessionInsights.join('\n- ')
            : 'исследование вашего запроса';
            
        return `Хорошо, давай подведем итоги нашей работы.

**Что мы исследовали:**
- ${insights}

**Что делать дальше:**
- Практикуй замечать телесные ощущения в похожих ситуациях
- Обращай внимание на моменты, когда возникают похожие состояния
- Попробуй действовать из нового состояния

Благодарю за работу! Ты можешь начать новую сессию или вернуться к исследованию в любой момент.`;
    }
    
    // Если упоминаются эмоции
    if (analysis.emotions.length > 0) {
        const emotionResponses = {
            'тревога': 'Я слышу тревогу в твоих словах. Где именно в теле ты ощущаешь эту тревогу? Можешь описать это ощущение?',
            'грусть': 'Чувствую грусть за твоими словами. Что стоит за этой грустью? Какую потребность она отражает?',
            'злость': 'Слышу раздражение. Это важная энергия. Какую потребность защищает эта злость?',
            'страх': 'Замечаю страх. Что самого страшного может случиться? И что было бы, если бы это произошло?',
            'стыд': 'Чувствую тему стыда. Какую часть себя тебе хочется спрятать? И что было бы, если бы ты мог её принять?',
            'вина': 'Слышу чувство вины. За что ты себя виншь? И какую заботу это чувство пытается проявить?',
            'усталость': 'Чувствую усталость. Чего тебе не хватает для восстановления? Что забирает твою энергию?'
        };
        
        const emotion = analysis.emotions[0];
        if (emotionResponses[emotion]) {
            sessionInsights.push(`Работа с эмоцией: ${emotion}`);
            return emotionResponses[emotion];
        }
    }
    
    // Если есть телесные упоминания
    if (analysis.bodyMentions) {
        sessionInsights.push('Исследование телесных ощущений');
        return 'Интересно, что ты замечаешь это в теле. Можешь описать это ощущение подробнее? Какой оно формы, размера, температуры? Если бы у него был цвет или образ — на что бы оно было похоже?';
    }
    
    // Скриптовый режим
    if (currentScript && currentStep < currentScript.steps.length) {
        return currentScript.steps[currentStep];
    }
    
    // Общие МПТ-ответы для свободного режима
    const mptResponses = [
        'Благодарю за то, что делишься этим. Что ты чувствуешь в теле прямо сейчас, когда говоришь об этом?',
        'Я слышу тебя. Если бы это состояние было образом или метафорой — на что бы оно было похоже?',
        'Давай исследуем глубже. Какую потребность ты пытаешься реализовать в этой ситуации?',
        'Интересно. А если бы ты знал ответ — что бы это было? Позволь себе просто представить.',
        'Замечаю напряжение в твоих словах. Где именно в теле ты это чувствуешь?',
        'Что изменится, если ты позволишь себе полностью прочувствовать это состояние?',
        'Какой самый маленький шаг ты мог бы сделать уже сегодня?'
    ];
    
    // Выбираем ответ на основе длины истории
    const index = chatHistory.length % mptResponses.length;
    return mptResponses[index];
}

// Запуск при загрузке
document.addEventListener('DOMContentLoaded', init);
