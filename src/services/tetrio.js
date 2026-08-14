const BASE_URL = 'https://ch.tetr.io/api';
const HEADERS = {
  'User-Agent': 'TCOL-Colombia-Community/1.0 (https://tcol.com)',
  'Accept': 'application/json'
};

/**
 * Realiza peticiones a TETR.IO API.
 * En el servidor Node utiliza la URL directa con cabecera User-Agent.
 * En el navegador cliente utiliza el proxy público allorigins.win para evitar bloqueo de CORS por parte de TETR.IO.
 */
async function fetchTetrio(endpoint) {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const isBrowser = typeof window !== 'undefined';
  const targetUrl = `${BASE_URL}${cleanEndpoint}`;

  if (isBrowser) {
    try {
      const corsUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`;
      const res = await fetch(corsUrl);
      if (res.ok) {
        const json = await res.json();
        if (json && json.success !== false) {
          return json;
        }
      }
    } catch (_) {}
  }

  const res = await fetch(targetUrl, isBrowser ? {} : { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
  return res.json();
}

/**
 * Obtener leaderboard filtrada por tipo, país y límite
 * @param {string} leaderboard 'league' | 'xp' | 'ar'
 * @param {string} country Código ISO (ej. 'CO')
 * @param {number} limit Número de resultados (1-100)
 */
export async function getLeaderboardByCountry(leaderboard = 'league', country = 'CO', limit = 10) {
  try {
    const json = await fetchTetrio(`/users/by/${leaderboard}?country=${country}&limit=${limit}`);
    return json.success && json.data ? json.data.entries : [];
  } catch (error) {
    console.error('Error fetching leaderboard by country:', error);
    return [];
  }
}

/**
 * Obtener el Top 10 de jugadores de Colombia en TETRA LEAGUE
 */
export async function getColombiaTop10() {
  return getLeaderboardByCountry('league', 'CO', 10);
}
