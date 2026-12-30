const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 10;

const requestsByIp = new Map<string, number[]>();

/**
 * Не больше 10 запросов за 10 минут с одного адреса: ссылка публичная,
 * а каждый запрос к модели стоит денег.
 * Счётчик живёт в памяти одного экземпляра сервера, см. ограничения в README.
 */
export function allowRequest(ip: string, now = Date.now()): boolean {
  const recent = (requestsByIp.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  const allowed = recent.length < MAX_REQUESTS;

  if (allowed) recent.push(now);
  requestsByIp.set(ip, recent);

  return allowed;
}
