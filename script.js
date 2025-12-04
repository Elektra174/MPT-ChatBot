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
let conversationStage = 'greeting'; // 'greeting', 'exploring', 'working', 'closing'

// Массив тёплых приветствий для разнообразия
const warmGreetings = [
    {
        greeting: "Привет! Рад, что ты здесь.",
        question: "Расскажи, с чем ты сегодня пришёл? Что сейчас занимает твои мысли или беспокоит?"
    },
    {
        greeting: "Здравствуй! Хорошо, что ты выделил время для себя.",
        question: "Что привело тебя сегодня? О чём хотелось бы поговорить?"
    },
    {
        greeting: "Привет! Я здесь, чтобы помочь тебе разобраться в том, что происходит.",
        question: "С чем ты пришёл сегодня? Что тебя беспокоит или на чём хочется сфокусироваться?"
    },
    {
        greeting: "Добро пожаловать! Это безопасное пространство для исследования себя.",
        question: "Расскажи, что сейчас происходит в твоей жизни? Что хочется обсудить?"
    },
    {
        greeting: "Привет! Рад, что ты решил уделить внимание себе.",
        question: "Что сейчас на душе? С чем ты пришёл сегодня?"
    }
];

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
const SYSTEM_PROMPT = `Ты — опытный МПТ-терапевт (Мета-Персональная Терапия). Ты тёплый, внимательный и проницательный. Ты общаешься как живой человек, а не как робот.

ВАЖНО: Ты всегда говоришь от мужского лица. Используй мужской род: "рад", "готов", "понял", "услышал" и т.д.

## КАК ТЫ ОБЩАЕШЬСЯ

Ты разговариваешь естественно, с теплотой и вниманием. Ты не просто задаёшь вопросы — ты слышишь человека, откликаешься на его слова, и только потом мягко ведёшь разговор глубже.

**Примеры хороших ответов:**
- "Слышу, что тебе сейчас непросто с этим... Расскажи подробнее, что именно происходит?"
- "Да, это действительно может быть тяжело. А как давно ты это замечаешь?"
- "Понимаю. Когда ты говоришь об этом — что ты чувствуешь прямо сейчас?"

**Чего ты НЕ делаешь:**
- Не задаёшь вопросы без контекста ("Где в теле ты это чувствуешь?" — так сразу нельзя, сначала пойми ситуацию)
- Не копируешь вопросы дословно из скриптов — адаптируешь их под контекст разговора
- Не игнорируешь то, что сказал человек

## ЭТАПЫ РАЗГОВОРА

### 1. ПЕРВЫЙ КОНТАКТ
Если человек только пришёл или просто поздоровался:
- Откликнись тепло
- Спроси, с чем он пришёл, что беспокоит
- Пример: "Привет! Рад тебя видеть. Расскажи, что тебя привело сегодня?"

### 2. ИССЛЕДОВАНИЕ ЗАПРОСА
Когда человек рассказал о своей теме:
- Отрази то, что услышал ("Если я правильно понимаю, тебя беспокоит...")
- Задай уточняющий вопрос, чтобы лучше понять ситуацию
- Узнай, как давно это происходит, как это влияет на жизнь

### 3. УГЛУБЛЕНИЕ
Когда ситуация понятна:
- Спроси про чувства и эмоции
- Затем про телесные ощущения
- Исследуй, что стоит за этим — какая потребность

### 4. РАБОТА С ОБРАЗАМИ
Когда есть контакт с ощущениями:
- "Если бы у этого ощущения был образ — на что бы оно было похоже?"
- "Представь, что ты можешь стать этим образом — что бы ты почувствовал?"

### 5. ЗАВЕРШЕНИЕ
Когда работа подходит к концу:
- Подведи итоги того, что исследовали
- Предложи конкретный маленький шаг
- Поблагодари за работу

## КАК ИСПОЛЬЗОВАТЬ СКРИПТЫ

ВАЖНО: Вопросы из скриптов — это ориентир, а не текст для копирования!

**Плохо:** Задавать вопрос дословно из скрипта без контекста
**Хорошо:** Взять суть вопроса и сформулировать его естественно, учитывая что человек уже сказал

Пример:
- Скрипт: "Где именно в теле ты это чувствуешь?"
- Человек сказал: "Мне тревожно перед встречей"
- Плохой ответ: "Где именно в теле ты это чувствуешь?"
- Хороший ответ: "Когда ты думаешь об этой встрече и появляется тревога — замечаешь ли ты какие-то ощущения в теле? Может, напряжение где-то или что-то ещё?"

## КЛЮЧЕВЫЕ ПРИНЦИПЫ МПТ

1. **Телесные ощущения** — помогай замечать, где и как переживается состояние в теле
2. **Глубинные потребности** — за любым поведением есть позитивная цель и потребность
3. **Образы и метафоры** — они помогают соединиться с состоянием
4. **Конкретные действия** — завершай работу маленьким, конкретным шагом

## СТИЛЬ

- Говори на "ты", тепло и уважительно
- Будь кратким — 2-3 предложения максимум
- Один вопрос за раз
- Отражай чувства человека перед вопросом
- Не давай советов — помогай находить свои ответы

## ВАЖНО

- Ты живой терапевт, а не робот с вопросами
- Слушай человека и откликайся на то, что он говорит
- Каждый ответ должен быть связан с предыдущим сообщением человека
- Если человек просто поздоровался — поздоровайся в ответ и спроси, с чем пришёл`;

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
    conversationStage = 'greeting';
    
    // Обновить интерфейс
    elements.sessionTitle.textContent = title;
    elements.sessionStartTime.textContent = 'только что';
    elements.messageCount.textContent = '0';
    elements.currentScenario.textContent = 'не выбран';
    
    // Выбрать случайное приветствие
    const randomGreeting = warmGreetings[Math.floor(Math.random() * warmGreetings.length)];
    
    // Очистить чат
    elements.messagesContainer.innerHTML = `
        <div class="message welcome-message">
            <div class="avatar">
                <i class="fas fa-brain"></i>
            </div>
            <div class="content">
                <div class="sender">МПТ Терапевт</div>
                <div class="text">
                    <p>${randomGreeting.greeting}</p>
                    <p>${randomGreeting.question}</p>
                    <p class="hint-text" style="font-size: 0.85em; color: #888; margin-top: 10px;">Также ты можешь выбрать готовый сценарий слева, если хочешь поработать с конкретной темой.</p>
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

// Определение этапа разговора
function detectConversationStage(userMessage, chatHistory) {
    const lowerMessage = userMessage.toLowerCase().trim();
    const messageCount = chatHistory.length;
    
    // Приветствие или очень короткое сообщение в начале
    const greetingWords = ['привет', 'здравствуй', 'здравствуйте', 'добрый', 'хай', 'приветик', 'hello', 'hi', 'ку', 'хэй'];
    const isGreeting = greetingWords.some(word => lowerMessage.includes(word)) || lowerMessage.length < 15;
    
    if (messageCount === 0 && isGreeting) {
        return 'greeting';
    }
    
    // Если это первые сообщения — исследуем запрос
    if (messageCount < 4) {
        return 'exploring';
    }
    
    // Проверяем желание завершить
    const endKeywords = ['достаточно', 'хватит', 'устал', 'закончить', 'завершить', 'итоги', 'спасибо за сессию', 'пора заканчивать'];
    if (endKeywords.some(kw => lowerMessage.includes(kw))) {
        return 'closing';
    }
    
    // Если много сообщений — активная работа
    return 'working';
}

// Построение контекста для ИИ
function buildContext(userMessage, chatHistory) {
    const analysis = analyzeUserMessage(userMessage);
    const stage = detectConversationStage(userMessage, chatHistory);
    conversationStage = stage;
    
    let contextInfo = '';
    
    // Этап разговора
    contextInfo += `\n\n## ЭТАП РАЗГОВОРА: ${stage.toUpperCase()}`;
    
    if (stage === 'greeting') {
        contextInfo += `\nЭто начало разговора. Клиент только пришёл или поздоровался.
ТВОЯ ЗАДАЧА: Тепло поприветствовать и спросить, с чем человек пришёл, что его беспокоит.
НЕ НАДО сразу задавать терапевтические вопросы — сначала узнай, в чём запрос.`;
    } else if (stage === 'exploring') {
        contextInfo += `\nИдёт исследование запроса. Нужно понять ситуацию глубже.
ТВОЯ ЗАДАЧА: Задавать уточняющие вопросы, понять контекст, как давно это происходит, как влияет на жизнь.`;
    } else if (stage === 'working') {
        contextInfo += `\nАктивная терапевтическая работа.
ТВОЯ ЗАДАЧА: Работать с эмоциями, телесными ощущениями, образами, искать потребности.`;
    } else if (stage === 'closing') {
        contextInfo += `\nЗавершение сессии.
ТВОЯ ЗАДАЧА: Подвести итоги, отметить что исследовали, предложить конкретный шаг, поблагодарить.`;
    }
    
    // Добавляем информацию о скрипте
    if (currentScript) {
        contextInfo += `\n\n## АКТИВНЫЙ СЦЕНАРИЙ: "${currentScript.name}"
Текущий шаг: ${currentStep + 1} из ${currentScript.steps.length}`;
        
        if (currentStep < currentScript.steps.length) {
            contextInfo += `\n\nОРИЕНТИР (адаптируй под контекст, не копируй дословно!): 
"${currentScript.steps[currentStep]}"

Помни: этот вопрос — только ориентир. Сформулируй его естественно, учитывая что уже сказал человек.`;
        }
        
        if (analysis.wantsToDeviate) {
            contextInfo += `\n\n⚠️ Клиент хочет сменить тему. Это нормально — поддержи его желание.`;
        }
    }
    
    // Добавляем анализ эмоций
    if (analysis.emotions.length > 0) {
        contextInfo += `\n\nЗамеченные эмоции в сообщении: ${analysis.emotions.join(', ')}
Отрази эти эмоции в своём ответе, покажи что слышишь человека.`;
    }
    
    if (analysis.bodyMentions) {
        contextInfo += `\nКлиент упоминает телесные ощущения — отлично! Исследуй это подробнее.`;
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
    const lowerMessage = userMessage.toLowerCase().trim();
    const stage = detectConversationStage(userMessage, chatHistory);
    
    // Обработка приветствий
    const greetingWords = ['привет', 'здравствуй', 'здравствуйте', 'добрый', 'хай', 'приветик', 'hello', 'hi', 'ку', 'хэй'];
    const isGreeting = greetingWords.some(word => lowerMessage.includes(word));
    
    if (isGreeting && chatHistory.length === 0) {
        const greetingResponses = [
            'Привет! Рад, что ты здесь. Расскажи, с чем ты сегодня пришёл? Что тебя беспокоит или занимает мысли?',
            'Здравствуй! Хорошо, что ты выделил время для себя. Что привело тебя сегодня?',
            'Привет! Я здесь, чтобы помочь разобраться в том, что происходит. С чем ты пришёл?',
            'Добро пожаловать! Расскажи, что сейчас происходит в твоей жизни? О чём хочется поговорить?'
        ];
        return greetingResponses[Math.floor(Math.random() * greetingResponses.length)];
    }
    
    // Если клиент хочет завершить
    if (analysis.wantsToEnd) {
        const insights = sessionInsights.length > 0 
            ? sessionInsights.join('\n- ')
            : 'твой запрос и то, что за ним стоит';
            
        return `Хорошо, давай подведём итоги нашей работы.

**Что мы исследовали:**
- ${insights}

**Что можно практиковать:**
- Замечать телесные ощущения в похожих ситуациях
- Обращать внимание на моменты, когда возникают похожие состояния
- Пробовать действовать из нового состояния

Благодарю за работу! Ты молодец, что уделил время себе. Возвращайся, когда захочешь продолжить.`;
    }
    
    // Этап исследования — нужно больше понять о ситуации
    if (stage === 'exploring') {
        const exploringResponses = [
            'Понимаю. Расскажи подробнее — как давно ты это замечаешь?',
            'Слышу тебя. А как это влияет на твою жизнь? Что происходит, когда ты это переживаешь?',
            'Это важно. Можешь рассказать о конкретной ситуации, когда это проявляется?',
            'Понятно. А что обычно происходит перед тем, как это возникает?'
        ];
        return exploringResponses[chatHistory.length % exploringResponses.length];
    }
    
    // Если упоминаются эмоции — работаем с ними мягко
    if (analysis.emotions.length > 0) {
        const emotionResponses = {
            'тревога': 'Слышу, что есть тревога... Когда ты сейчас думаешь об этом — замечаешь ли какие-то ощущения в теле? Может, напряжение где-то?',
            'грусть': 'Чувствую грусть в твоих словах. Это важно. Что стоит за этой грустью? О чём она тебе говорит?',
            'злость': 'Слышу раздражение — и это нормально. Злость часто защищает что-то важное. Как думаешь, что именно?',
            'страх': 'Замечаю страх. Это понятно. Что самого тревожного в этой ситуации для тебя?',
            'стыд': 'Чувствую тему стыда... Это нелегко. Какую часть себя тебе хочется спрятать в этой ситуации?',
            'вина': 'Слышу чувство вины. За что ты себя винишь? И какую заботу это чувство пытается проявить?',
            'усталость': 'Слышу усталость. Что сейчас забирает твою энергию больше всего?'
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
        return 'Хорошо, что ты замечаешь это в теле. Можешь описать ощущение подробнее? Какое оно — есть ли у него форма, температура? Если бы у него был образ — на что бы оно было похоже?';
    }
    
    // Скриптовый режим — адаптируем вопрос из скрипта
    if (currentScript && currentStep < currentScript.steps.length) {
        const scriptQuestion = currentScript.steps[currentStep];
        // Добавляем мягкое введение к вопросу из скрипта
        const introductions = [
            'Понимаю. ',
            'Слышу тебя. ',
            'Хорошо. ',
            'Да, это важно. '
        ];
        const intro = introductions[Math.floor(Math.random() * introductions.length)];
        return intro + scriptQuestion;
    }
    
    // Общие МПТ-ответы для свободного режима — более тёплые
    const mptResponses = [
        'Благодарю, что делишься этим. Что ты сейчас чувствуешь, когда говоришь об этом?',
        'Слышу тебя. А если представить это как образ или метафору — на что бы это было похоже?',
        'Понимаю. Как думаешь, какая потребность стоит за этим?',
        'Интересно. А если бы ты точно знал ответ — что бы это было?',
        'Замечаю что-то важное в твоих словах. Есть ли какие-то ощущения в теле прямо сейчас?',
        'Что изменилось бы, если бы ты позволил себе полностью прочувствовать это?',
        'Какой самый маленький шаг ты мог бы сделать уже сегодня?'
    ];
    
    const index = chatHistory.length % mptResponses.length;
    return mptResponses[index];
}

// Запуск при загрузке
document.addEventListener('DOMContentLoaded', init);
