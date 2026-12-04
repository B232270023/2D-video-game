# Лаборатори 10 - Алхамчилсан local commit

## 1. Тестийн орчин

requirements-dev.txt дотор Pytest 8.3.5 тогтоосон. Одоо байгаа .venv орчинд суусан санг ашиглав. Суулгах команд: `python -m pip install -r requirements-dev.txt`. .gitignore-д виртуал орчин, cache, test-results гаралтыг үл тооцно.

## 2. Тестлэх функц

`add_gold(current_gold, reward)` нь gold болон шагналын нийлбэрийг буцаана. Аль нэг утга сөрөг бол ValueError үүсгэнэ. Хэвийн, тэг, маш том болон сөрөг тоонуудыг шалгана.

## 3. AAA unit тест

Arrange-Act-Assert бүтэцтэй хоёр хэвийн тест: 100 + 25 = 125; 0 + 50 = 50.

## 4. Хилийн тохиолдол

Параметртэй хоёр тест нэмэв: (0, 0), (10**18, 10**18), (-1, 25), (100, -1). Сөрөг оролтод ValueError болон алдааны мэдэгдлийг шалгана.

## 5. Mock ашиглах

`award_enemy_gold` шагналын эх үүсвэрийг параметрээр авна. Mock 25 буцаахад үлдэгдэл 125 болж, provider goblin-01 ID-тай яг нэг удаа дуудагдахыг шалгав.

## 6. Локал ажиллуулалт

Шинэ 5 тестийн функц параметрүүдтэйгээ 7 шалгалт; өмнөх 4-тэй нийлээд 11 шалгалт амжилттай. Бодит гаралт: local-pass.txt. Команд: `python -B -m pytest -v -p no:cacheprovider`.

## 7. CI-д холбох

GitHub Actions push/pull_request бүрд Python 3.12 дээр Pytest ажиллуулахаар тохируулав. JUnit XML тайланг pytest-results artifact болгон хадгална. Энэ ажил local commit хүрээнд; GitHub руу push болон remote CI ажиллуулалт хийгээгүй.

