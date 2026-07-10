const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

// Returns a flat array of 42 cells (6 weeks x 7 days) for a Su-Sa month grid;
// cells outside the month are null so the caller can render blank slots.
export function getMonthGrid(year, month) {
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
  const totalDays = new Date(year, month, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let date = 1; date <= totalDays; date++) cells.push(date);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export { WEEKDAY_LABELS };

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
