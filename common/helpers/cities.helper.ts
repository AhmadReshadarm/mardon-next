// Small inline fallback so the modal works even before the full file is added.
const FALLBACK_CITIES = [
  'Москва',
  'Санкт-Петербург',
  'Новосибирск',
  'Екатеринбург',
  'Казань',
  'Нижний Новгород',
  'Челябинск',
  'Красноярск',
  'Самара',
  'Уфа',
  'Ростов-на-Дону',
  'Омск',
  'Краснодар',
  'Воронеж',
  'Пермь',
  'Волгоград',
  'Красноярск',
  'Саратов',
  'Тюмень',
  'Тольятти',
  'Ижевск',
  'Барнаул',
  'Ульяновск',
  'Иркутск',
  'Хабаровск',
  'Ярославль',
  'Владивосток',
  'Махачкала',
  'Томск',
  'Оренбург',
  'Кемерово',
  'Новокузнецк',
  'Рязань',
  'Набережные Челны',
  'Астрахань',
  'Пенза',
  'Липецк',
  'Тула',
  'Киров',
  'Чебоксары',
  'Калининград',
  'Брянск',
  'Курск',
  'Иваново',
  'Магнитогорск',
  'Тверь',
  'Ставрополь',
  'Сочи',
  'Белгород',
  'Нижний Тагил',
];

let cache: string[] | null = null;

export const loadCities = async (): Promise<string[]> => {
  if (cache) return cache;
  // try {
  //   const resp = await fetch('/data/russian-cities.json');
  //   if (resp.ok) {
  //     const data = await resp.json();
  //     // If the file is the package's format (array of {name}), normalise:
  //     const names: string[] = Array.isArray(data)
  //       ? data
  //           .map((c: any) => (typeof c === 'string' ? c : c?.name))
  //           .filter(Boolean)
  //       : [];
  //     if (names.length) {
  //       cache = names;
  //       return names;
  //     }
  //   }
  // } catch {
  //   // ignore — fall through to fallback
  // }
  cache = FALLBACK_CITIES;
  return FALLBACK_CITIES;
};
