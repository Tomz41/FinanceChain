export const CATEGORIES = [
  "Зарплата",
  "Бизнес",
  "Инвестиции",
  "Еда",
  "Транспорт",
  "Жилье",
  "Развлечения",
  "Образование",
  "Здоровье",
  "Прочее",
] as const;

export type Category = (typeof CATEGORIES)[number];
