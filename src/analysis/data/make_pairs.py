"""Writes pairs.json: a SYNTHETIC development set for the PoC.

Sources and claims were drafted with an AI assistant, they are not quotations from real papers.
Labels must be reviewed by two team members. This is NOT the control sample of experiment E3.
"""
import json
from pathlib import Path

S, P, N = "supported", "partially_supported", "not_supported"
SETS = [
 ("en", "Link rot was measured in 1,200 student theses. After five years, 31% of the web links no longer opened. Links to university repositories were more stable than links to news sites. The study did not check whether the content of working links had changed.", [
  ("en", "After five years, 31% of web links in student theses no longer opened.", S),
  ("en", "Links to university repositories are more stable than links to news sites.", S),
  ("en", "Most links in theses break within five years, mainly on news sites.", P),
  ("en", "The study showed that the content of working links had changed.", N),
  ("ru", "Через пять лет 31% веб-ссылок в студенческих работах не открывался.", S)]),
 ("en", "A bilingual encoder was trained on parallel sentences. It maps translations to nearby vectors. On short sentences the encoder found the correct translation in 92% of cases. Accuracy fell for long paragraphs, and no tests were made for low-resource languages.", [
  ("en", "The encoder maps translations to nearby vectors.", S),
  ("en", "The encoder finds correct translations in 92% of cases for texts of any length.", P),
  ("en", "The encoder was tested successfully on low-resource languages.", N),
  ("en", "Accuracy increased for long paragraphs.", N),
  ("ru", "Кодировщик сопоставляет переводам близкие векторы.", S)]),
 ("en", "Reviewers compared manual and automatic checking of reference lists. Automatic checking took 6 minutes per document, while manual checking took 25 minutes. Both groups found a similar number of errors. Only ten reviewers took part, so the result is preliminary.", [
  ("en", "Automatic checking took 6 minutes per document and manual checking took 25 minutes.", S),
  ("en", "Both groups of reviewers found a similar number of errors.", S),
  ("en", "Automatic checking is faster and finds more errors than manual checking.", P),
  ("en", "Manual checking took less time than automatic checking.", N),
  ("ru", "Обе группы рецензентов нашли примерно одинаковое число ошибок.", S)]),
 ("en", "The summariser copies the most important sentences from a document. It needs no training data and runs on an ordinary laptop. Readers rated its summaries as accurate but not fluent. The method does not generate new sentences.", [
  ("en", "The summariser selects the most important sentences and needs no training data.", S),
  ("en", "People who read the output considered it correct, although it was hard to read smoothly.", S),
  ("en", "Readers rated the summaries as accurate and fluent.", P),
  ("en", "The method generates new sentences.", N),
  ("ru", "Метод требует большого размеченного корпуса и видеокарты.", N)]),
 ("en", "Password hashing with a slow function limits offline guessing. In the experiment, a cost factor of 12 took about 250 milliseconds per login. Users did not notice the delay. A higher cost factor was not tested on mobile devices.", [
  ("en", "A cost factor of 12 took about 250 milliseconds per login.", S),
  ("en", "Slow hashing makes it harder to guess stolen passwords offline.", S),
  ("en", "A cost factor of 12 is suitable for servers and for mobile devices.", P),
  ("en", "Users complained about the login delay.", N),
  ("ru", "Пользователи не заметили задержки при входе.", S)]),
 ("ru", "В работе сравнили два способа проверки цитирований. Эксперты проверили 300 цитат вручную. Каждая четвёртая цитата содержала неточность. Влияние опыта автора на число ошибок не изучалось.", [
  ("ru", "Каждая четвёртая цитата содержала неточность.", S),
  ("ru", "Эксперты вручную проверили 300 цитат.", S),
  ("ru", "Каждая четвёртая цитата полностью искажала смысл источника.", P),
  ("ru", "Опытные авторы допускают меньше ошибок в цитатах.", N),
  ("en", "One in four citations contained an inaccuracy.", S)]),
 ("ru", "Система сравнивает тему новой работы с архивом прошлых лет. Она показывает пять наиболее похожих тем. Окончательное решение принимает кафедра. Система не оценивает качество самой работы.", [
  ("ru", "Система показывает пять наиболее похожих тем из архива.", S),
  ("ru", "Окончательное решение о теме принимает кафедра.", S),
  ("ru", "Система находит похожие темы и автоматически отклоняет повторы.", P),
  ("ru", "Система оценивает качество работы.", N),
  ("en", "The final decision is made by the department.", S)]),
 ("ru", "Очередь заданий хранится в базе данных. При сбое сервиса задание запускается повторно не более трёх раз. После этого пользователь видит сообщение об ошибке. Остальные проверки при этом продолжаются.", [
  ("ru", "При сбое задание запускается повторно не более трёх раз.", S),
  ("ru", "Если одна проверка не удалась, остальные всё равно выполняются.", S),
  ("ru", "Задание повторяется до успешного завершения.", P),
  ("ru", "При сбое одной проверки все остальные останавливаются.", N),
  ("en", "The job queue is stored in the database.", S)]),
 ("kk", "Зерттеуде студенттердің 80 жұмысы тексерілді. Әдебиеттер тізіміндегі сілтемелердің 20%-ы ашылмады. Қазақ тіліндегі дереккөздер аз болды. Мақалалардың мазмұны тексерілген жоқ.", [
  ("kk", "Әдебиеттер тізіміндегі сілтемелердің 20%-ы ашылмады.", S),
  ("kk", "Зерттеуде студенттердің 80 жұмысы тексерілді.", S),
  ("kk", "Сілтемелердің 20%-ы ашылмады және мақалалардың мазмұны өзгерген.", P),
  ("kk", "Мақалалардың мазмұны толық тексерілді.", N),
  ("en", "Twenty percent of the links did not open.", S)]),
]
pairs = [{"id": f"s{i}-{j}", "source": i, "sourceLang": lang, "claimLang": cl, "claim": claim,
          "sourceText": text, "label": label}
         for i, (lang, text, claims) in enumerate(SETS, 1) for j, (cl, claim, label) in enumerate(claims, 1)]
Path(__file__).with_name("pairs.json").write_text(json.dumps(pairs, ensure_ascii=False, indent=1), "utf-8")
print(len(pairs), "pairs")
