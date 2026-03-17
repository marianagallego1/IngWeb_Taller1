/**
 * `api.js`
 * Funciones sencillas para consumir la API de Rick and Morty.
 * La idea es que `app.js` se enfoque en la interfaz y el flujo.
 */

var RMApi = (function () {
  var BASE_URL = "https://rickandmortyapi.com/api";

  /**
   * Trae JSON y maneja errores HTTP de forma simple.
   * @param {string} url
   * @returns {Promise<any>}
   */
  async function getJson(url) {
    try {
      var response = await fetch(url, {
        headers: { Accept: "application/json" },
      });

      var data = await response.json();

      if (!response.ok) {
        // La API a veces devuelve `{ error: "..." }` cuando no hay resultados.
        var apiMessage = (data && (data.error || data.message)) || "Error consultando la API.";
        throw new Error(apiMessage);
      }

      return data;
    } catch (error) {
      // Errores típicos: sin internet o bloqueo de red.
      if (error instanceof TypeError) {
        throw new Error("No se pudo conectar. Revisa tu conexión a internet.");
      }
      throw error;
    }
  }

  /**
   * Busca personajes por nombre (paginado).
   * @param {string} name
   * @param {number} page
   */
  async function searchCharacters(name, page) {
    var params = new URLSearchParams();
    if (name && name.trim()) params.set("name", name.trim());
    params.set("page", String(page || 1));

    var url = BASE_URL + "/character/?" + params.toString();
    return getJson(url);
  }

  /**
   * Obtiene un episodio a partir de su URL.
   * @param {string} episodeUrl
   */
  async function getEpisode(episodeUrl) {
    return getJson(episodeUrl);
  }

  return {
    searchCharacters: searchCharacters,
    getEpisode: getEpisode,
  };
})();
