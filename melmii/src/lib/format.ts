const moneyFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });

/** 12 500 000 ₮ (thin spaces as thousand separators). */
export function formatMoney(amount: number): string {
  return `${moneyFormatter.format(amount).replace(/ /g, ' ')} ₮`;
}

const pad = (value: number) => String(value).padStart(2, '0');

/** 2026.12.11 · 14:05 */
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} · ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "2 хоног 04:12:33" or "04:12:33". */
export function formatCountdown(milliseconds: number): string {
  const total = Math.max(0, Math.floor(milliseconds / 1000));
  const days = Math.floor(total / 86_400);
  const clock = `${pad(Math.floor((total % 86_400) / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
  return days > 0 ? `${days} хоног ${clock}` : clock;
}

export function formatLotNumber(lotNumber: number): string {
  return `Лот ${pad(lotNumber)}`;
}
