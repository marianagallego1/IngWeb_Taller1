/**
 * API client (Rick and Morty)
 * - Encapsula el acceso a red para mantener `app.js` enfocado en UI/estado.
 * - Maneja errores comunes (HTTP != 200, timeouts, etc.).
 */

(() => {
  const BASE_URL = "https://rickandmortyapi.com/api";
  const episodeCache = new Map();

  /**
   * Hace un fetch con timeout. Útil para evitar UI "colgada".
   * @param {string} url
   * @param {{ timeoutMs?: number }} [options]
   */
  async function fetchJson(url, options = {}) {
    const { timeoutMs = 12000 } = options;
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        // Si falla el parseo, dejamos `data` como null para dar error informativo.
      }

      if (!res.ok) {
        const message =
          (data && (data.error || data.message)) ||
          `Error HTTP ${res.status} al consultar la API.`;
        const err = new Error(message);
        err.status = res.status;
        err.data = data;
        throw err;
      }

      return data;
    } catch (err) {
      // Normalizamos un mensaje más amigable para la UI.
      if (err && err.name === "AbortError") {
        throw new Error("La solicitud tardó demasiado. Intenta nuevamente.");
      }
      if (err instanceof TypeError) {
        // Navegador suele lanzar TypeError en errores de red/CORS.
        throw new Error("No se pudo conectar. Revisa tu conexión a internet.");
      }
      throw err;
    } finally {
      clearTimeout(t);
    }
  }

  /**
   * Busca personajes por nombre.
   * API: GET /character/?name=...
   * @param {{ name?: string, page?: number }} params
   */
  async function searchCharacters({ name = "", page = 1 } = {}) {
    const qs = new URLSearchParams();
    if (name.trim()) qs.set("name", name.trim());
    if (page) qs.set("page", String(page));

    const url = `${BASE_URL}/character/?${qs.toString()}`;
    return fetchJson(url);
  }

  /**
   * Obtiene un episodio desde su URL y lo cachea en memoria.
   * Nota: Los personajes traen `episode` como arreglo de URLs (ej: https://.../episode/1).
   * @param {string} episodeUrl
   */
  async function getEpisodeByUrl(episodeUrl) {
    if (!episodeUrl) throw new Error("URL de episodio inválida.");
    if (episodeCache.has(episodeUrl)) return episodeCache.get(episodeUrl);

    const data = await fetchJson(episodeUrl);
    episodeCache.set(episodeUrl, data);
    return data;
  }

  window.RMApi = {
    searchCharacters,
    getEpisodeByUrl,
  };
})();
