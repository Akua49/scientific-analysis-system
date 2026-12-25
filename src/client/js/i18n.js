// All interface texts. Every language must have the same keys.
// kk is the standard code for Kazakh (the button shows KZ).
const TEXTS = {
  en: {
    newCheck: 'New check',
    subtitle: 'Upload a scientific text and choose what to check.',
    report: 'Report',
    reportLater: 'Available after a check',
    overview: 'Overview',

    document: 'Document',
    dropFile: 'Drop a file here or click to choose',
    fileRules: 'DOCX or PDF, up to 20 MB, in English, Russian or Kazakh',
    remove: 'Remove',
    uploading: 'Uploading…',
    uploaded: 'Uploaded',
    uploadFailed: 'Not uploaded',
    pages: 'pages',
    kb: 'KB',
    mb: 'MB',
    langEn: 'English',
    langRu: 'Russian',
    langKk: 'Kazakh',

    whatToCheck: 'What to check',
    selectAll: 'Select all',
    references: 'References',
    referencesText: 'Do the sources exist, and do the DOI, authors and year match?',
    citations: 'Citations',
    citationsText: 'Do the cited sources support the statements in the text?',
    abstract: 'Abstract',
    abstractText: 'Does the abstract match the content of the work?',
    requirements: 'Requirements',
    requirementsText: 'Does the document meet the template and your own requirements?',
    topic: 'Topic',
    topicText: 'Is the topic similar to theses of previous years?',

    requirementsOff: 'To set requirements, select “Requirements” in step 2.',
    template: 'Template',
    templateDiploma: 'AITU Diploma Thesis 2026',
    noTemplate: 'No template',
    ownRequirements: 'Your own requirements',
    requirementExample: 'At least 30 sources',
    add: 'Add',

    privacy: 'Privacy',
    allowAi: 'Allow external AI',
    aiNote: 'Without permission, the text is not sent to external AI services.',

    start: 'Start check',
    hintNoFile: 'Upload a document first',
    hintUploading: 'Wait until the document is uploaded',
    hintNoChecks: 'Select at least one check',
    hintReady: 'Everything is ready to start',

    checking: 'Checking the document…',
    completed: 'Check completed',
    failedTitle: 'The check failed',
    queued: 'Waiting',
    running: 'Checking',
    done: 'Done',
    failed: 'Failed',
    checkAnother: 'Check another document',

    errorType: 'Only DOCX and PDF files are supported.',
    errorSize: 'The file is larger than 20 MB.',
    errorEmpty: 'The file is empty.',
    errorServer: 'The server did not respond correctly. Please try again.',
  },

  ru: {
    newCheck: 'Новая проверка',
    subtitle: 'Загрузите научный текст и выберите, что проверить.',
    report: 'Отчёт',
    reportLater: 'Появится после проверки',
    overview: 'Обзор',

    document: 'Документ',
    dropFile: 'Перетащите файл сюда или нажмите, чтобы выбрать',
    fileRules: 'DOCX или PDF до 20 МБ на русском, казахском или английском',
    remove: 'Удалить',
    uploading: 'Загружается…',
    uploaded: 'Загружен',
    uploadFailed: 'Не загружен',
    pages: 'стр.',
    kb: 'КБ',
    mb: 'МБ',
    langEn: 'английский',
    langRu: 'русский',
    langKk: 'казахский',

    whatToCheck: 'Что проверить',
    selectAll: 'Выбрать все',
    references: 'Источники',
    referencesText: 'Существуют ли источники, верны ли DOI, авторы и год?',
    citations: 'Цитаты',
    citationsText: 'Подтверждают ли источники то, что написано в тексте?',
    abstract: 'Аннотация',
    abstractText: 'Соответствует ли аннотация содержанию работы?',
    requirements: 'Требования',
    requirementsText: 'Соответствует ли документ шаблону и вашим требованиям?',
    topic: 'Тема',
    topicText: 'Похожа ли тема на работы прошлых лет?',

    requirementsOff: 'Чтобы задать требования, отметьте «Требования» в шаге 2.',
    template: 'Шаблон',
    templateDiploma: 'AITU: дипломная работа 2026',
    noTemplate: 'Без шаблона',
    ownRequirements: 'Свои требования',
    requirementExample: 'От 30 источников',
    add: 'Добавить',

    privacy: 'Конфиденциальность',
    allowAi: 'Разрешить внешний ИИ',
    aiNote: 'Без разрешения текст не отправляется во внешние ИИ-сервисы.',

    start: 'Начать проверку',
    hintNoFile: 'Сначала загрузите документ',
    hintUploading: 'Дождитесь загрузки документа',
    hintNoChecks: 'Выберите хотя бы одну проверку',
    hintReady: 'Всё готово к проверке',

    checking: 'Проверяем документ…',
    completed: 'Проверка завершена',
    failedTitle: 'Проверка не удалась',
    queued: 'Ожидает',
    running: 'Проверяется',
    done: 'Готово',
    failed: 'Ошибка',
    checkAnother: 'Проверить другой документ',

    errorType: 'Поддерживаются только файлы DOCX и PDF.',
    errorSize: 'Файл больше 20 МБ.',
    errorEmpty: 'Файл пустой.',
    errorServer: 'Сервер не ответил как нужно. Попробуйте ещё раз.',
  },

  kk: {
    newCheck: 'Жаңа тексеру',
    subtitle: 'Ғылыми мәтінді жүктеп, нені тексеру керегін таңдаңыз.',
    report: 'Есеп',
    reportLater: 'Тексеруден кейін пайда болады',
    overview: 'Шолу',

    document: 'Құжат',
    dropFile: 'Файлды осы жерге сүйреп әкеліңіз немесе таңдау үшін басыңыз',
    fileRules: 'Қазақ, орыс немесе ағылшын тіліндегі DOCX не PDF, 20 МБ-қа дейін',
    remove: 'Жою',
    uploading: 'Жүктелуде…',
    uploaded: 'Жүктелді',
    uploadFailed: 'Жүктелмеді',
    pages: 'бет',
    kb: 'КБ',
    mb: 'МБ',
    langEn: 'ағылшын тілі',
    langRu: 'орыс тілі',
    langKk: 'қазақ тілі',

    whatToCheck: 'Нені тексеру керек',
    selectAll: 'Барлығын таңдау',
    references: 'Дереккөздер',
    referencesText: 'Дереккөздер бар ма, DOI, авторлары мен жылы дұрыс па?',
    citations: 'Дәйексөздер',
    citationsText: 'Дереккөздер мәтінде жазылғанды растай ма?',
    abstract: 'Аңдатпа',
    abstractText: 'Аңдатпа жұмыстың мазмұнына сәйкес келе ме?',
    requirements: 'Талаптар',
    requirementsText: 'Құжат үлгіге және сіздің талаптарыңызға сәйкес келе ме?',
    topic: 'Тақырып',
    topicText: 'Тақырып өткен жылдардағы жұмыстарға ұқсай ма?',

    requirementsOff: 'Талаптарды енгізу үшін 2-қадамда «Талаптар» тармағын белгілеңіз.',
    template: 'Үлгі',
    templateDiploma: 'AITU: дипломдық жұмыс 2026',
    noTemplate: 'Үлгісіз',
    ownRequirements: 'Өз талаптарыңыз',
    requirementExample: 'Кемінде 30 дереккөз',
    add: 'Қосу',

    privacy: 'Құпиялылық',
    allowAi: 'Сыртқы ЖИ-ге рұқсат беру',
    aiNote: 'Рұқсатсыз мәтін сыртқы ЖИ сервистеріне жіберілмейді.',

    start: 'Тексеруді бастау',
    hintNoFile: 'Алдымен құжатты жүктеңіз',
    hintUploading: 'Құжаттың жүктелуін күтіңіз',
    hintNoChecks: 'Кемінде бір тексеруді таңдаңыз',
    hintReady: 'Тексеруге бәрі дайын',

    checking: 'Құжат тексерілуде…',
    completed: 'Тексеру аяқталды',
    failedTitle: 'Тексеру сәтсіз аяқталды',
    queued: 'Кезекте',
    running: 'Тексерілуде',
    done: 'Дайын',
    failed: 'Қате',
    checkAnother: 'Басқа құжатты тексеру',

    errorType: 'Тек DOCX және PDF файлдарын жүктеуге болады.',
    errorSize: 'Файл 20 МБ-тан үлкен.',
    errorEmpty: 'Файл бос.',
    errorServer: 'Сервер дұрыс жауап бермеді. Қайталап көріңіз.',
  },
};

let language = readSavedLanguage();

function readSavedLanguage() {
  let saved = null;
  try { saved = localStorage.getItem('language'); } catch { /* storage is blocked */ }
  if (TEXTS[saved]) return saved;
  const browserLanguage = navigator.language.slice(0, 2);
  return TEXTS[browserLanguage] ? browserLanguage : 'en';
}

// Returns the text for the current language
export function t(key) {
  return TEXTS[language][key];
}

// Puts texts on the page and calls onChange after every language change
export function initLanguage(onChange) {
  const buttons = document.querySelectorAll('[data-lang]');

  function apply() {
    document.documentElement.lang = language;
    document.title = `Scirevia – ${t('newCheck')}`;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    buttons.forEach((button) => button.setAttribute('aria-pressed', button.dataset.lang === language));
    onChange();
  }

  buttons.forEach((button) => button.addEventListener('click', () => {
    language = button.dataset.lang;
    try { localStorage.setItem('language', language); } catch { /* storage is blocked */ }
    apply();
  }));
  apply();
}
