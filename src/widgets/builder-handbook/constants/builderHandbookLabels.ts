import { defineLabels, pluralRu } from "@/shared/i18n/config";

const enNumber = new Intl.NumberFormat("en-US");
const ruNumber = new Intl.NumberFormat("ru-RU");

const en = {
  openButton: "Builder's Handbook",
  openButtonHint: "Arches, domes and portals you can resize and export",
  title: "Builder's Handbook",
  metaTitle: "Builder's Handbook | RealmWorks",
  metaDescription:
    "Resize arches, domes and portals in 3D, pick your blocks and export a schematic.",
  back: "Back",
  catalog: "Catalog",
  shape: "Shape",
  blocks: "Blocks",
  autoRotate: "Auto-rotate",
  resetView: "Reset view",
  download: "Download .schem",
  downloading: "Preparing…",
  randomize: "Surprise me",
  resetShape: "Reset",
  layer: "Layer",
  allLayers: "All layers",
  blocksSuffix: "blocks",
  blockPlaceholder: "Any block",
  noMatches: "No such block",
  totalLabel: "Total",
  stacks: (count: number): string => {
    const stacks = Math.floor(count / 64);
    const rest = count % 64;

    if (stacks === 0) return `${rest}`;
    return rest === 0 ? `${stacks} st` : `${stacks} st + ${rest}`;
  },
  dimensions: (width: number, height: number, length: number, total: number): string =>
    `${width} × ${height} × ${length} · ${enNumber.format(total)} blocks`,
  controlsHint: "Drag to orbit · Right-drag to pan · Scroll to zoom",
  exportNote:
    "Exports a Sponge .schem (Minecraft 1.20.4+) for WorldEdit, Litematica or Axiom.",
  style: "Style",
  stylesCount: (count: number): string => `${count} styles`,
  categories: {
    arches: {
      name: "Arch",
      description: "Round, pointed, segmental, horseshoe, ogee and trefoil arches.",
    },
    openings: {
      name: "Portal & window",
      description: "Recessed portals, lancet and rose windows, arcades.",
    },
    domes: {
      name: "Dome & vault",
      description: "Hemispherical, onion, pointed and saucer domes, barrel vaults.",
    },
  },
  presets: {
    "round-arch": {
      name: "Round arch",
      description: "Roman semicircular arch — calm, heavy and timeless.",
    },
    "pointed-arch": {
      name: "Pointed arch",
      description: "Gothic arch: from a soft drop arch to a sharp lancet.",
    },
    "segmental-arch": {
      name: "Segmental arch",
      description: "Shallow arc of a circle, great over wide doors and bridges.",
    },
    "horseshoe-arch": {
      name: "Horseshoe arch",
      description: "Moorish arch whose curve returns inward below the spring.",
    },
    "ogee-arch": {
      name: "Ogee arch",
      description: "S-curved arch with a flame-like tip, Venetian and late Gothic.",
    },
    "trefoil-arch": {
      name: "Trefoil arch",
      description: "Three-lobed Gothic opening with sharp cusps between lobes.",
    },
    "gothic-portal": {
      name: "Recessed portal",
      description: "Cathedral entrance with stepped archivolts, door and tympanum.",
    },
    "gothic-window": {
      name: "Lancet window",
      description: "Tall narrow Gothic window, optionally split by a mullion.",
    },
    "rose-window": {
      name: "Rose window",
      description: "Round stained-glass window with spokes, wheel or petal tracery.",
    },
    arcade: {
      name: "Arcade",
      description: "Row of arches on piers — cloisters, aqueducts and market halls.",
    },
    "barrel-vault": {
      name: "Barrel vault",
      description: "Arch pulled into a tunnel, with transverse ribs.",
    },
    "hemispherical-dome": {
      name: "Hemispherical dome",
      description: "Renaissance dome on a drum, with lantern or open oculus.",
    },
    "onion-dome": {
      name: "Onion dome",
      description: "Bulbous Russian dome that swells and tapers into a spire.",
    },
    "pointed-dome": {
      name: "Pointed dome",
      description: "Ogival dome, like a pointed arch spun around its axis.",
    },
    "saucer-dome": {
      name: "Saucer dome",
      description: "Low, wide dome in the spirit of the Pantheon.",
    },
  } as Record<string, { name: string; description: string }>,
  params: {
    shape: "Arch shape",
    span: "Opening width",
    legs: "Jamb height",
    factor: "Profile",
    thickness: "Thickness",
    depth: "Depth",
    fill: "Opening",
    mullion: "Central mullion",
    keystone: "Keystone",
    trim: "Imposts & base",
    wall: "Surrounding wall",
    orders: "Recessed orders",
    door: "Door",
    tympanum: "Tympanum",
    radius: "Radius",
    spokes: "Spokes",
    pattern: "Tracery",
    rim: "Rim",
    hub: "Hub",
    glass: "Stained glass",
    frame: "Wall frame",
    bays: "Bays",
    pier: "Pier width",
    upper: "Wall above",
    archivolt: "Arch outline",
    cornice: "Cornice",
    ribs: "Rib spacing",
    drum: "Drum height",
    windows: "Windows",
    oculus: "Oculus",
    lantern: "Lantern",
    finial: "Spire",
  } as Record<string, string>,
  factorHints: {
    "pointed-arch": "Drop ↔ Lancet",
    "gothic-window": "Drop ↔ Lancet",
    "segmental-arch": "Rise",
    "horseshoe-arch": "Return",
    "ogee-arch": "Crown",
    "onion-dome": "Bulge",
    "pointed-dome": "Sharpness",
    "saucer-dome": "Rise",
  } as Record<string, string>,
  options: {
    open: "Open",
    glass: "Glass",
    solid: "Solid",
    round: "Round",
    pointed: "Pointed",
    ogee: "Ogee",
    horseshoe: "Horseshoe",
    segmental: "Segmental",
    spokes: "Spokes",
    wheel: "Wheel",
    petals: "Petals",
  } as Record<string, string>,
  roles: {
    ring: "Arch",
    accent: "Accent",
    fill: "Infill",
    wall: "Wall",
    arch: "Archivolts",
    band: "Bands",
    door: "Door",
    tympanum: "Tympanum",
    tracery: "Tracery",
    hub: "Hub",
    glass: "Glass",
    glassAlt: "Glass 2",
    dome: "Dome",
    drum: "Drum",
    finial: "Spire",
  } as Record<string, string>,
};

export const builderHandbookLabels = defineLabels({
  en,
  ru: {
    openButton: "Справочник строителя",
    openButtonHint: "Арки, купола и порталы — меняйте размеры и экспортируйте",
    title: "Справочник строителя",
    metaTitle: "Справочник строителя | RealmWorks",
    metaDescription:
      "Меняйте размеры арок, куполов и порталов в 3D, подбирайте блоки и экспортируйте схему.",
    back: "Назад",
    catalog: "Каталог",
    shape: "Форма",
    blocks: "Блоки",
    autoRotate: "Автовращение",
    resetView: "Сбросить вид",
    download: "Скачать .schem",
    downloading: "Готовим…",
    randomize: "Удиви меня",
    resetShape: "Сбросить",
    layer: "Слой",
    allLayers: "Все слои",
    blocksSuffix: "блоков",
    blockPlaceholder: "Любой блок",
    noMatches: "Такого блока нет",
    totalLabel: "Всего",
    stacks: (count) => {
      const stacks = Math.floor(count / 64);
      const rest = count % 64;

      if (stacks === 0) return `${rest}`;
      return rest === 0 ? `${stacks} ст.` : `${stacks} ст. + ${rest}`;
    },
    dimensions: (width, height, length, total) =>
      `${width} × ${height} × ${length} · ${ruNumber.format(total)} ${pluralRu(total, "блок", "блока", "блоков")}`,
    controlsHint: "Тяните — вращение · Правая кнопка — сдвиг · Колесо — масштаб",
    exportNote:
      "Экспорт в Sponge .schem (Minecraft 1.20.4+) для WorldEdit, Litematica или Axiom.",
    style: "Стиль",
    stylesCount: (count) =>
      `${count} ${pluralRu(count, "стиль", "стиля", "стилей")}`,
    categories: {
      arches: {
        name: "Арка",
        description:
          "Полуциркульные, стрельчатые, лучковые, подковообразные, килевидные и трилистные арки.",
      },
      openings: {
        name: "Портал и окно",
        description: "Перспективные порталы, ланцетные окна, розы и аркады.",
      },
      domes: {
        name: "Купол и свод",
        description: "Полусферические, луковичные, стрельчатые и пологие купола, цилиндрические своды.",
      },
    },
    presets: {
      "round-arch": {
        name: "Полуциркульная арка",
        description: "Римская полукруглая арка — спокойная, массивная и вечная.",
      },
      "pointed-arch": {
        name: "Стрельчатая арка",
        description: "Готическая арка: от мягкой пониженной до острой ланцетной.",
      },
      "segmental-arch": {
        name: "Лучковая арка",
        description: "Пологая дуга окружности — хороша над широкими воротами и мостами.",
      },
      "horseshoe-arch": {
        name: "Подковообразная арка",
        description: "Мавританская арка, чья дуга сужается ниже пяты.",
      },
      "ogee-arch": {
        name: "Килевидная арка",
        description: "S-образная арка с пламенеющим навершием — Венеция и поздняя готика.",
      },
      "trefoil-arch": {
        name: "Трилистная арка",
        description: "Готический проём из трёх лепестков с острыми зубцами между ними.",
      },
      "gothic-portal": {
        name: "Перспективный портал",
        description: "Вход собора со ступенчатыми архивольтами, дверью и тимпаном.",
      },
      "gothic-window": {
        name: "Ланцетное окно",
        description: "Высокое узкое готическое окно, при желании — с импостом посередине.",
      },
      "rose-window": {
        name: "Окно-роза",
        description: "Круглый витраж со спицами, колесом или лепестковым ажуром.",
      },
      arcade: {
        name: "Аркада",
        description: "Ряд арок на столбах — клуатры, акведуки и торговые галереи.",
      },
      "barrel-vault": {
        name: "Цилиндрический свод",
        description: "Арка, вытянутая в тоннель, с поперечными рёбрами.",
      },
      "hemispherical-dome": {
        name: "Полусферический купол",
        description: "Ренессансный купол на барабане с фонарём или открытым окулюсом.",
      },
      "onion-dome": {
        name: "Луковичный купол",
        description: "Пузатая русская главка, которая расширяется и сходится в шпиль.",
      },
      "pointed-dome": {
        name: "Стрельчатый купол",
        description: "Купол оживальной формы — как стрельчатая арка, вращённая вокруг оси.",
      },
      "saucer-dome": {
        name: "Пологий купол",
        description: "Низкий широкий купол в духе Пантеона.",
      },
    },
    params: {
      shape: "Форма арки",
      span: "Ширина проёма",
      legs: "Высота откосов",
      factor: "Профиль",
      thickness: "Толщина",
      depth: "Глубина",
      fill: "Проём",
      mullion: "Центральный импост",
      keystone: "Замковый камень",
      trim: "Импосты и цоколь",
      wall: "Окружающая стена",
      orders: "Уступы портала",
      door: "Дверь",
      tympanum: "Тимпан",
      radius: "Радиус",
      spokes: "Спицы",
      pattern: "Ажур",
      rim: "Обод",
      hub: "Центр",
      glass: "Витраж",
      frame: "Стена вокруг",
      bays: "Пролёты",
      pier: "Ширина столба",
      upper: "Стена сверху",
      archivolt: "Обводка арки",
      cornice: "Карниз",
      ribs: "Шаг рёбер",
      drum: "Высота барабана",
      windows: "Окна",
      oculus: "Окулюс",
      lantern: "Фонарь",
      finial: "Шпиль",
    },
    factorHints: {
      "pointed-arch": "Пониженная ↔ Ланцет",
      "gothic-window": "Пониженная ↔ Ланцет",
      "segmental-arch": "Подъём",
      "horseshoe-arch": "Сужение",
      "ogee-arch": "Навершие",
      "onion-dome": "Пузатость",
      "pointed-dome": "Острота",
      "saucer-dome": "Подъём",
    },
    options: {
      open: "Открытый",
      glass: "Стекло",
      solid: "Глухой",
      round: "Полукруглая",
      pointed: "Стрельчатая",
      ogee: "Килевидная",
      horseshoe: "Подкова",
      segmental: "Лучковая",
      spokes: "Спицы",
      wheel: "Колесо",
      petals: "Лепестки",
    },
    roles: {
      ring: "Арка",
      accent: "Акцент",
      fill: "Заполнение",
      wall: "Стена",
      arch: "Архивольты",
      band: "Пояса",
      door: "Дверь",
      tympanum: "Тимпан",
      tracery: "Ажур",
      hub: "Центр",
      glass: "Стекло",
      glassAlt: "Стекло 2",
      dome: "Купол",
      drum: "Барабан",
      finial: "Шпиль",
    },
  },
});
