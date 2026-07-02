export function eachDayInRange(start, end) {
  const days = [];
  const s = new Date(start);
  s.setHours(0, 0, 0, 0);
  const e = new Date(end);
  e.setHours(0, 0, 0, 0);
  for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
    days.push(new Date(d));
  }
  return days;
}

export function daysBetweenInclusive(start, end) {
  const s = new Date(start);
  s.setHours(0, 0, 0, 0);
  const e = new Date(end);
  e.setHours(0, 0, 0, 0);
  return Math.round((e - s) / (24 * 60 * 60 * 1000)) + 1;
}

export function isWeekend(d) {
  const day = new Date(d).getDay();
  return day === 0 || day === 6;
}
