// Turns a "YYYY-MM" string into a [start, end) Date range covering that
// calendar month. Returns null for falsy/"all" input, meaning "no filter".
function getMonthRange(monthStr) {
  if (!monthStr || monthStr === "all") return null;
  const match = /^(\d{4})-(\d{2})$/.exec(monthStr);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1; // JS Date months are 0-indexed
  const start = new Date(Date.UTC(year, month, 1));
  const end = new Date(Date.UTC(year, month + 1, 1));
  return { start, end };
}

module.exports = { getMonthRange };
