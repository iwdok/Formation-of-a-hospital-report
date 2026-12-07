const MAX_IMPORT_CASES = 100_000;

function count(value) {
  if (
    (typeof value !== 'number' && typeof value !== 'string') ||
    (typeof value === 'string' && !/^\d+$/.test(value.trim())) ||
    !Number.isSafeInteger(Number(value)) ||
    Number(value) < 0
  ) {
    throw new Error('В таблице допустимы только целые неотрицательные числа.');
  }
  return Number(value);
}

/** Convert the eight summary rows to records without changing the saved report. */
export function recordsFromSummary(table) {
  if (!Array.isArray(table) || table.length !== 8) throw new Error('Неверный формат таблицы.');
  let total = 0;
  const rows = table.map((row, i) => {
    if (!Array.isArray(row) || row.length !== 12) throw new Error('Неверный формат строки.');
    const [cases, days, ...ages] = row.map(count);
    total += cases;
    if (total > MAX_IMPORT_CASES) throw new Error('В таблице слишком много случаев.');
    if (ages.reduce((sum, n) => sum + n, 0) !== cases || (cases === 0 && days !== 0)) {
      throw new Error(`Строка ${i + 1}: число случаев должно совпадать с суммой возрастных групп; дни без случаев недопустимы.`);
    }
    return { i, cases, days, ages };
  });

  return rows.flatMap(({ i, cases, days, ages }) => {
    if (cases === 0) return [];
    const amount = Math.floor(days / cases);
    const entries = ages.flatMap((size, age) => (
      Array.from({ length: size }, () => ({
        gender: i % 2, type: i - i % 2, age, value: amount,
      }))
    ));
    entries[entries.length - 1].value += days % cases;
    return entries;
  });
}
