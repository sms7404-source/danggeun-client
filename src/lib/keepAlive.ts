const API_URL = import.meta.env.VITE_API_URL || '';
const HEALTH_URL = API_URL + '/health';
const PING_INTERVAL = 10 * 60 * 1000; // 10분

let intervalId: ReturnType<typeof setInterval> | null = null;

function ping() {
  fetch(HEALTH_URL, { method: 'GET' }).catch(() => {});
}

export function startKeepAlive() {
  if (intervalId) return;

  ping();
  intervalId = setInterval(ping, PING_INTERVAL);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    } else {
      ping();
      intervalId = setInterval(ping, PING_INTERVAL);
    }
  });
}
