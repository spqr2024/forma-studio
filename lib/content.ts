export const types = [
  ["Apartment", "Квартира"],
  ["House", "Будинок"],
  ["Café", "Кафе"],
  ["Office", "Офіс"],
];
function project(
  id: string,
  title: string,
  type: number,
  area: number,
  year: number,
  pics: number[],
  brief: string[],
  plan: string[],
  materials: string[],
) {
  return { id, title, type, area, year, pics, brief, plan, materials };
}
export const works = [
  project(
    "apt-48",
    "Podil",
    0,
    48,
    2026,
    [0, 30, 31, 39, 41, 43],
    [
      "A single bank of windows left the entry in shadow.",
      "Вікна з одного боку залишали передпокій темним.",
    ],
    [
      "A glazed partition borrows daylight for the hall. A full-height cabinet conceals the laundry beside the bedroom.",
      "Скляна перегородка впускає світло в коридор. Вбудована шафа біля спальні приховує пральню.",
    ],
    ["Oak, linen, limewash", "Дуб, льон, вапняна фарба"],
  ),
  project(
    "house-230",
    "Pine Court",
    1,
    230,
    2025,
    [3, 26, 21],
    [
      "The best light came from the street, where privacy mattered most.",
      "Найбільше світла надходило з вулиці, де бракувало приватності.",
    ],
    [
      "Two wings wrap around a sheltered courtyard. Vertical fins screen the bedrooms above the entrance.",
      "Два крила оточують закритий дворик. Вертикальні ламелі захищають спальні над входом.",
    ],
    ["Charred timber, glass, concrete", "Обпалене дерево, скло, бетон"],
  ),
  project(
    "cafe-76",
    "Rill",
    2,
    76,
    2026,
    [11, 32, 33, 40, 42, 44],
    [
      "Queues at the counter blocked the only door.",
      "Черга біля стійки перекривала єдиний вхід.",
    ],
    [
      "A recessed pickup point splits the queue from the window seats. Storage moves beneath the bar.",
      "Ніша для видачі відділяє чергу від місць біля вікна. Зберігання перенесено під бар.",
    ],
    ["Steel, terracotta, ash", "Сталь, теракота, ясен"],
  ),
  project(
    "apt-91",
    "Line House",
    0,
    91,
    2025,
    [2, 34, 35],
    [
      "A stair cut through the family room.",
      "Сходи розділяли сімейну кімнату.",
    ],
    [
      "A transparent balustrade keeps sight lines open from kitchen to lounge. Bookshelves occupy the low landing.",
      "Прозоре огородження відкриває вид із кухні на вітальню. Під сходами розташували книжкові полиці.",
    ],
    ["Glass, walnut, plaster", "Скло, горіх, штукатурка"],
  ),
  project(
    "house-145",
    "Orchard",
    1,
    145,
    2024,
    [36, 37, 38],
    [
      "A mature tree stood in the centre of a narrow plot.",
      "Посеред вузької ділянки росло велике дерево.",
    ],
    [
      "A low living wing steps back around the roots. A covered terrace links it to the private rooms.",
      "Вітальню відсунули від коріння. Крита тераса з’єднує її з приватними кімнатами.",
    ],
    ["Cedar, brick, zinc", "Кедр, цегла, цинк"],
  ),
  project(
    "office-180",
    "Interval",
    3,
    180,
    2024,
    [13, 14, 12],
    [
      "Calls interrupted focused work across an open floor.",
      "Дзвінки заважали зосередитися у відкритому офісі.",
    ],
    [
      "Meeting rooms form an acoustic buffer between reception and desks. Glazing shares the perimeter light.",
      "Переговорні створюють звуковий бар’єр між рецепцією та робочими місцями. Скло пропускає денне світло.",
    ],
    ["Felt, steel, acoustic glass", "Повсть, сталь, акустичне скло"],
  ),
];
export const services = [
  [
    "Interior design",
    "Інтер’єр",
    "Room layouts, lighting plans and finish schedules. Excludes procurement and installation.",
    "Планування, освітлення й відомість оздоблення. Без закупівлі та монтажу.",
  ],
  [
    "Architecture",
    "Архітектура",
    "Site strategy, plans, elevations and sections. Excludes engineering and permits.",
    "Посадка будинку, плани, фасади й розрізи. Без інженерії та дозволів.",
  ],
  [
    "Consultation",
    "Консультація",
    "One hour to review your plan and a written action list. Excludes drawings and revisions.",
    "Година на огляд плану й письмові рекомендації. Без креслень і правок.",
  ],
];
export const steps = [
  [
    "Brief",
    "Бриф",
    "Agree on rooms, priorities and budget.",
    "Узгоджуємо приміщення, пріоритети та бюджет.",
  ],
  [
    "Concept",
    "Концепція",
    "Review two layouts and sign off one direction.",
    "Розглядаємо два плани та затверджуємо один.",
  ],
  [
    "Details",
    "Деталі",
    "Approve samples, lighting and joinery.",
    "Погоджуємо зразки, світло й меблі.",
  ],
  [
    "Handover",
    "Передача",
    "Check the drawing set together before tender.",
    "Разом перевіряємо креслення перед тендером.",
  ],
];
export const routes = [
  "",
  "projects",
  "services",
  "studio",
  "estimate",
  "privacy",
  ...works.map((w) => "projects/" + w.id),
];
export const names = [
  ["Home", "Головна"],
  ["Projects", "Проєкти"],
  ["Services", "Послуги"],
  ["Studio", "Бюро"],
  ["Estimate my project", "Розрахувати проєкт"],
  ["Privacy", "Конфіденційність"],
];
