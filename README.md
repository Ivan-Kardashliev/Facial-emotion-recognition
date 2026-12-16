# Разпознаване на лицеви емоции (Facial Emotion Recognition)

Уеб приложение за детекция на лица и класификация на 7 емоционални състояния изцяло в браузъра с React 19, Vite, Tailwind CSS v4 и `@vladmandic/face-api`. Поддържа видеопоток от камера в реално време и статичен анализ на изображения (JPG/PNG).

---

## Технологичен стек

| Компонент | Версия / Източник | Роля в проекта |
| :--- | :--- | :--- |
| **React & React DOM** | `^19.0.0` | Компонентен UI, състояния и custom hooks |
| **Vite** | `^6.0.0` (`@vitejs/plugin-react ^4.3.4`) | Сървър за разработка и продукционна сборка |
| **Tailwind CSS** | `^4.3.5` (`@tailwindcss/vite ^4.3.5`) | Utility-first стилизиране, преходи, ефекти и responsive подредба |
| **@vladmandic/face-api** | `^1.7.15` | Локален inference в браузъра (`TinyFaceDetector` + `FaceExpressionNet`) |

### Съвместна работа на Tailwind CSS v4, CSS променливите и `[data-emotion]`

Tailwind CSS е конфигуриран директно като Vite плъгин в `vite.config.js` чрез `@tailwindcss/vite` и се зарежда с `@import "tailwindcss";` в `src/index.css` (без необходимост от отделни `tailwind.config.js` или `postcss.config.js`).

- Глобалните `:root` променливи (цветове на повърхности, статуси и типография) и `[data-emotion="..."]` правилата за 7-те емоции (`happy`, `neutral`, `surprised`, `sad`, `angry`, `disgusted`, `fearful`) дефинират динамичните токени `--emotion-color`, `--emotion-color-soft`, `--emotion-glow` и `--emotion-gradient`.
- Базовите правила и компонентните стилове в `src/index.css`, `src/App.css` и `src/components/*.css` са организирани в `@layer base` и `@layer components`, така че Tailwind utility класовете (`@layer utilities`) да ги допълват без конфликти по специфичност.

---

## Визуална архитектура и UI възможности

- **Тъмен AI дизайн и динамична емоционална аура:** Основната обвивка в `App.jsx` използва тъмен фон (`bg-zinc-950`), фина координатна мрежа (`.ai-grid-bg`), радиален градиент и два размити фонови ореола (`blur-3xl`, `transition-all duration-700`), чийто цвят се променя плавно чрез `data-emotion` според доминиращата емоция.
- **Glassmorphism панели:** Основните контейнери за вход и резултати са оформени като полупрозрачни стъкловидни карти (`.glass-card` с `backdrop-blur`, `border-white/10`, `shadow-2xl`) и фин цветен акцент от активната емоция.
- **Адаптивен `StatusBar`:** Заглавие с градиентен текст, pill табове за превключване между **„Камера в реално време“** и **„Анализ на изображение“**, живи статус бейджове с пулсиращи индикатори (`animate-ping` / `animate-pulse`), групово пренасяне на по-тесни екрани (`xl:flex-nowrap`) и `whitespace-nowrap` / `tabular-nums` за стабилна подредба без трептене на милисекундите.
- **AI скенер и интерактивно качване:**
  - `CameraFeed` добавя декоративни ъглови маркери (viewfinder corners) около зоната на кадъра, без да променя геометрията на `<video>` и `<canvas>`, както и floating бутон за пауза/старт с икони и `active:scale-95` обратна връзка.
  - `ImageUpload` предоставя интерактивна drag-and-drop зона със светеща рамка при влачене на файл, бутони за смяна/повторен анализ/изчистване и ясно предупреждение при невалиден формат или размер.
- **Телеметрия на емоциите (`EmotionResults` & `EmotionBar`):**
  - Hero карта за доминиращата емоция с цветен glow, акцентен бейдж и метаданни (увереност на детектора и координати на рамката в пиксели).
  - Сортирани прогрес барове с плавни преходи (`transition-all duration-300 ease-out`), градиентно запълване, подчертаване на водещата емоция и моноширифни `tabular-nums` проценти.
  - Ясни състояния при зареждане на моделите (спинер индикатор), пауза, грешка или липса на открито лице (empty-state каре с подсказка).

---

## Структура на проекта

```text
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js                           # React + @tailwindcss/vite конфигурация
├── README.md
├── public/
│   └── models/                              # Локални тегла за @vladmandic/face-api
│       ├── face_expression_model-weights_manifest.json
│       ├── face_expression_model.bin
│       ├── tiny_face_detector_model-weights_manifest.json
│       └── tiny_face_detector_model.bin
└── src/
    ├── main.jsx
    ├── App.jsx                              # Координация на състоянията, аурата и layout-а
    ├── App.css
    ├── index.css                            # @import "tailwindcss", :root токени, [data-emotion] правила
    ├── components/
    │   ├── StatusBar.jsx / StatusBar.css    # Горен панел с режими, статуси и латентност
    │   ├── CameraFeed.jsx / CameraFeed.css  # Видеопоток, canvas overlay и AI viewfinder маркери
    │   ├── ImageUpload.jsx / ImageUpload.css# Drag-and-drop качване на JPG/PNG и валидация
    │   ├── EmotionResults.jsx / EmotionResults.css # Hero карта, empty/loading състояния и списък
    │   └── EmotionBar.jsx / EmotionBar.css  # Анимиран прогрес бар за всяка емоция
    ├── hooks/
    │   ├── useFaceModels.js                 # Зареждане и състояние на моделите (loading/ready/error)
    │   ├── useCameraStream.js               # getUserMedia, смяна на камера и освобождаване на tracks
    │   └── useEmotionDetector.js            # requestAnimationFrame цикъл, пауза и анализ на снимки
    ├── services/
    │   └── faceService.js                   # Инициализация на TF backend, детекция и canvas рисуване
    └── utils/
        ├── emotions.js                      # Български етикети, нормализация и сортиране
        ├── errors.js                        # Класификация на грешки (камера, модели, файлове)
        └── format.js                        # Форматиране на проценти, милисекунди и bounding box
```

---

## Архитектурни решения и управление на ресурси

- **Изолиран ML слой (`faceService.js`):** UI компонентите нямат директни извиквания към TensorFlow/`face-api` или `getUserMedia`. Преди зареждане на теглата `ensureBackend()` активира `webgl` с автоматичен fallback към `cpu`, а `verifyModelManifests()` проверява HTTP статуса и JSON манифестите в `/models`.
- **Точно `<canvas>` мащабиране:** `drawOverlay()` изчислява единния мащаб и letterbox отместването за `object-fit: contain` спрямо `devicePixelRatio`, а `ResizeObserver` преначертава рамката и етикета при преоразмеряване.
- **Освобождаване на ресурси без утечки:** При смяна на режим, смяна на камера, затваряне на страницата (`pagehide`) или unmount `useCameraStream` спира всички писти (`track.stop()`) и откача `video.srcObject`, `useEmotionDetector` прекратява `requestAnimationFrame` цикъла, а `ImageUpload` освобождава `ObjectURL` адресите чрез `URL.revokeObjectURL()`.

---

## Стартиране и сборка

Изисква **Node.js** (v18+ препоръчително).

```bash
# 1. Инсталиране на зависимостите
npm install

# 2. Стартиране на локален сървър за разработка
npm run dev

# 3. Продукционна сборка (в dist/)
npm run build

# 4. Локален преглед на продукционната сборка
npm run preview
```

---

## Източник на моделите и известни ограничения

Теглата са взети от `@vladmandic/face-api` и се обслужват локално от `public/models/`:
- `tiny_face_detector_model` — детекция на лицеви рамки (`TinyFaceDetector`).
- `face_expression_model` — вероятностно разпределение за 7 базови изражения (`neutral`, `happy`, `sad`, `angry`, `fearful`, `disgusted`, `surprised`).

**Известни ограничения:**
- **Осветление и контраст:** Слаба светлина, силен контражур или резки сенки понижават увереността на детектора.
- **Ъгъл и оклузия:** Моделите работят най-точно при фронтални лица без закриване на очите или устата.
- **Близки класове:** При леки мимики `FaceExpressionNet` може да смесва сходни изражения (напр. `fearful` и `surprised`).
- **Достъп до камера:** `navigator.mediaDevices.getUserMedia` изисква защитен контекст (`https://` или `http://localhost`).

---

## Разпределение на ролите в екипа

- **Иван Кардашлиев** — основна логика, интеграция на `@vladmandic/face-api` моделите, custom hooks (`useCameraStream`, `useFaceModels`, `useEmotionDetector`), помощни модули (`utils/`), координация на състоянията в `App.jsx`, логика на `CameraFeed`, `StatusBar` и `ImageUpload`.
- **Георги Раленеков** — UI компоненти за визуализация на резултатите (`EmotionResults`, `EmotionBar`), Tailwind CSS стилизиране, glassmorphism дизайн, динамични емоционални акценти, анимации и адаптивен layout.
- **Разработено от целия екип** — Документация (`README.md`), тестване и финална проверка на приложението.
