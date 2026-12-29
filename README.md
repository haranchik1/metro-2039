# WinterNight 3.1 + Metro 2039

Одно расширение для **Spotify Desktop со Spicetify на Windows**. Зимой в плеере появляется заснеженный лес. Кот гуляет по экрану, засыпает на паузе и чинит гирлянду, если нажать на лампочку. В конце зимней недели включается Metro 2039.

## Установка одной командой

> Тестовый кандидат **0.9.13**, не стабильная ветка main. Команда загружает проверенные файлы из неизменяемого коммита b28957a и запускает локальный установщик без -Online.

**Одна команда устанавливает обе темы.** Файл `metro-2039.js` содержит зимний лес, шапку, кота, снег, гирлянды, все стадии перехода, заставку со звуком и четыре локации Metro. Отдельно ставить WinterNight не нужно.

Понадобятся установленный Spotify Desktop и работающий [Spicetify](https://spicetify.app/docs/getting-started/). Открой обычный PowerShell и выполни команду целиком. Spotify может перезапуститься.

```powershell
& { $d=Join-Path $env:TEMP ("metro-"+[guid]::NewGuid()); New-Item -ItemType Directory -Path $d -ErrorAction Stop | Out-Null; try { $base='https://raw.githubusercontent.com/haranchik1/metro-2039/b28957a9cc913fd4145ac0085e6d4df75069fcc0'; $p=Join-Path $d 'install.ps1'; Invoke-WebRequest "$base/install.ps1" -UseBasicParsing -OutFile $p -ErrorAction Stop; if ((Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash -ne '8D92FBE74F70CA837188A43140DDA8805C18F8DD615A2B2F67246903A2E1F3D0') { throw 'Checksum mismatch' }; Invoke-WebRequest "$base/metro-2039.js" -UseBasicParsing -OutFile (Join-Path $d 'metro-2039.js') -ErrorAction Stop; & $p } finally { Remove-Item -LiteralPath $d -Recurse -Force -ErrorAction SilentlyContinue } }
```

Команда проверяет контрольную сумму скрипта перед запуском. Установщик сверяет SHA-256 расширения, сохраняет копию предыдущего файла при обновлении и применяет Spicetify. Текущую тему Spicetify установщик не меняет. Изображения и звук уже в плагине.

Если ты скачал репозиторий через **Code → Download ZIP**, распакуй его и выполни `.\install.ps1` в папке со скриптом. Если Windows блокирует запуск скриптов, используй [ручную установку расширений Spicetify](https://spicetify.app/docs/customization/extensions/) с файлом `metro-2039.js`.

### Если запуск install.ps1 запрещён политикой PowerShell

Эта команда использует стандартную ручную установку Spicetify: скачивает исключительно JS из проверенного коммита, сверяет SHA-256, сохраняет резервную копию старого JS и регистрирует расширение, только если оно ещё не включено. Никаких изменений политики запуска скриптов или защиты Windows.

```powershell
& { $ini=(spicetify -c | ForEach-Object { $_.Trim().Trim('"') } | Where-Object { $_ -match 'config-xpui\.ini$' -and (Test-Path -LiteralPath $_ -PathType Leaf) } | Select-Object -Last 1); if (!$ini) { throw 'Spicetify config not found' }; $dir=Join-Path (Split-Path -Parent $ini) 'Extensions'; $t=Join-Path $env:TEMP ("metro-"+[guid]::NewGuid()+".js"); try { Invoke-WebRequest 'https://raw.githubusercontent.com/haranchik1/metro-2039/b28957a9cc913fd4145ac0085e6d4df75069fcc0/metro-2039.js' -UseBasicParsing -OutFile $t -ErrorAction Stop; if ('B4E4A91EC6F3751F13C6D9DB906839D4CC169A5B6C983D15929F7C3134A3E226' -ne (Get-FileHash -LiteralPath $t -Algorithm SHA256).Hash) { throw 'Checksum mismatch' }; New-Item -ItemType Directory -Force -Path $dir -ErrorAction Stop | Out-Null; $dest=Join-Path $dir 'metro-2039.js'; if (Test-Path -LiteralPath $dest) { Copy-Item -LiteralPath $dest -Destination ($dest+'.'+[guid]::NewGuid()+'.bak') -ErrorAction Stop }; Copy-Item -LiteralPath $t -Destination $dest -Force -ErrorAction Stop; $line=Get-Content -LiteralPath $ini | Where-Object { $_ -match '^\s*extensions\s*=' } | Select-Object -First 1; if ((($line -replace '^\s*extensions\s*=\s*','') -split '\s*\|\s*') -notcontains 'metro-2039.js') { spicetify config extensions metro-2039.js; if ($LASTEXITCODE -ne 0) { throw 'Registration failed' } }; spicetify apply; if ($LASTEXITCODE -ne 0) { throw 'Spicetify apply failed' } } finally { Remove-Item -LiteralPath $t -Force -ErrorAction SilentlyContinue } }
```

Если включён отдельный Winter Cat, проверь отсутствие дублирующего кота после установки. На Windows эту ручную команду нужно проверять в реальном Spotify Desktop.

При обновлении до даты перехода старый режим «Metro сейчас» один раз сменится на «По дате». Настройки кота, дата перехода и отметка просмотра заставки сохранятся.

Если у тебя включён отдельный оригинальный `winter-cat.js` из WinterNight 3.1, установщик отключит дубликат после проверки его SHA-256. Файл останется на диске. Другие расширения и изменённые версии кота сохранятся. При ручной установке самостоятельно отключи дубликат.

## Расписание по местному времени

| Дата 2027 года | Что происходит |
| --- | --- |
| До 28 января | Зимний лес, кот, гирлянды и снег |
| 28–31 января | Каждые сутки лес темнеет ещё на 6 % |
| 1 февраля | Появляются плёночные помехи |
| 2 февраля | Чёрный появляется за домом |
| 3 февраля | Чёрный за елью и часы Артёма с обратным отсчётом |
| 4 февраля в 00:00 | Однократная заставка со звуком и переход на Metro |

Если Spotify был закрыт, при следующем запуске плагин выберет актуальную стадию. После первого показа или пропуска заставки в течение 24 часов виден тоннель. Затем раз в час плавно сменяются вагон, станция, Москва и тоннель.

## Управление

- **Alt + Shift + M** открывает общие настройки обеих тем. Кнопка «Зима» включает WinterNight в любой день. Для автоматического перехода оставь режим «По дате». Кнопка «Metro сейчас» запустит переход досрочно и засчитает просмотр. «Выключить» вернёт основное оформление.
- **Alt + Shift + O** или правый клик на коте открывает настройки зимы. Здесь можно настроить гирлянды и снег, выбрать окрас кота и включить экономичный режим.
- Если воспроизведение звука требует действия, нажми кнопку на заставке. При включённом системном сокращении движения заставка пропускается.

## Сборка из исходников

Для разработки нужен Node.js 22 или новее. Установка готового расширения не требует Node.js.

Изменяй файлы в `src/`. Это части одной программы с общей областью видимости. Порядок задаёт [scripts/parts.json](scripts/parts.json). При смене версии обнови заголовок в `src/shared/preamble.js` и номер в панели настроек в `src/shared/start.js`.

Из корня репозитория выполни `node scripts/build.js`. Сборщик соединит части без изменения байтов, запишет `metro-2039.js`, обновит SHA-256 расширения в `install.ps1`, затем версию и SHA-256 установщика в README. Сохрани эти три файла вместе с исходниками. Для проверки без перезаписи и теста двух чистых сборок выполни

```sh
node scripts/build.js --check
node --check metro-2039.js
node --test tests/build.test.cjs tests/qa/boot.cjs tests/metro/performance.cjs tests/metro/adaptive.cjs tests/shared/adaptive.cjs
```

Для браузерных тестов установи Playwright и Chromium в рабочей копии. Если Chromium уже установлен, вместо второй команды можно задать переменную окружения `CHROMIUM_PATH` с полным путём к его исполняемому файлу.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node --test tests/winter/lifecycle.cjs tests/metro/intro.cjs tests/shared/performance.cjs tests/winter/performance.cjs tests/qa/entry.cjs tests/qa/adaptive.cjs
```

Тесты открывают локальную имитацию панели Spotify в Chromium. Они проверяют прерывание ремонта, десять смен тем, сохранность настроек и остановку заставки со звуком. Установку в Spotify Desktop под Windows нужно проверять отдельно.

### Изменения 0.9.12 (кандидат)

- Поиск панели при её пересоздании сгруппирован по кадрам; в скрытом окне он откладывается до возвращения.
- WinterNight реагирует на появление, удаление и перенос нужных панелей, не пересканируя интерфейс при посторонних изменениях.
- Повторная синхронизация Metro не перезапускает плавное изменение скорости анимаций.
- Настройки обновляют отображаемые значения только при открытом диалоге. Оформление и календарь не менялись.

### Адаптивная производительность (0.9.13)

В общих настройках Alt + Shift + M переключатель «Адаптивная производительность» включён по умолчанию. Он действует только в Metro при видимом окне и включённых живых эффектах; во время перехода, заставки и открытых настроек измерения приостанавливаются. WinterNight не затрагивается.

Если несколько окон замеров подряд показывают ухудшение межкадровых интервалов, 23 декоративные частицы заменяются 8, остаётся один слой дымки, отключаются второстепенные слои снега, тумана и отражений. После устойчивого восстановления плавности полное качество возвращается автоматически. Основной фон, ключевые события и ручные настройки эффектов сохраняются. Переключатель можно выключить в любой момент.

Это оценка ритма отрисовки, а не замер CPU/GPU или физической частоты монитора. Нагрузка в реальном Spotify зависит от устройства и клиента.

## Удаление

```powershell
spicetify config extensions metro-2039.js-
spicetify apply
```

Чтобы вернуть ранее установленный отдельный Winter Cat 3.1, выполни `spicetify config extensions winter-cat.js`, затем `spicetify apply`.

После отключения можно удалить файл `metro-2039.js` из папки Extensions. [Документация Spicetify](https://spicetify.app/docs/customization/extensions/) поможет найти её.

Неофициальный фанатский проект. Версия 0.9.13.
