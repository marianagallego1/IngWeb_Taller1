/**
 * App UI / estado
 * Requisitos:
 * - Input para buscar/filtrar
 * - Botón para ejecutar búsqueda
 * - Listado dinámico con >= 10 elementos (si existen) mostrando imagen, nombre y atributo extra
 * - Manejo adecuado de errores
 */

(() => {
  const $ = (sel) => document.querySelector(sel);

  const form = $("#searchForm");
  const input = $("#query");
  const searchBtn = $("#searchBtn");
  const grid = $("#grid");
  const status = $("#status");
  const resultsMeta = $("#resultsMeta");

  const DEFAULT_QUERY = "rick";
  const MIN_CARDS = 10;

  const state = {
    query: DEFAULT_QUERY,
    loading: false,
  };

  function escapeHtml(text) {
    return String(text)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function setLoading(isLoading) {
    state.loading = isLoading;
    searchBtn.disabled = isLoading;
    input.disabled = isLoading;
    searchBtn.textContent = isLoading ? "Buscando..." : "Buscar";
  }

  function setMeta(text) {
    resultsMeta.textContent = text || "";
  }

  function clearStatus() {
    status.innerHTML = "";
  }

  /**
   * Muestra mensajes al usuario.
   * @param {"danger"|"warning"} tone
   * @param {string} title
   * @param {string} text
   */
  function showAlert(tone, title, text) {
    const cls = tone === "danger" ? "alert--danger" : "alert--warning";
    status.innerHTML = `
      <div class="alert ${cls}">
        <p class="alert__title">${escapeHtml(title)}</p>
        <p class="alert__text">${escapeHtml(text)}</p>
      </div>
    `;
  }

  function renderSkeleton(count = 10) {
    const items = Array.from({ length: count }, (_, i) => {
      return `
        <article class="card skeleton" aria-label="Cargando resultado ${i + 1}">
          <div style="width:88px;height:88px;border-radius:14px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12)"></div>
          <div>
            <div style="height:16px;width:70%;border-radius:10px;background:rgba(255,255,255,0.06)"></div>
            <div style="margin-top:10px;height:12px;width:92%;border-radius:10px;background:rgba(255,255,255,0.05)"></div>
            <div style="margin-top:8px;height:12px;width:60%;border-radius:10px;background:rgba(255,255,255,0.05)"></div>
          </div>
        </article>
      `;
    }).join("");

    grid.innerHTML = items;
  }

  function statusTagFor(character) {
    const s = (character.status || "").toLowerCase();
    if (s === "alive") return { text: "Vivo", cls: "tag--accent2" };
    if (s === "dead") return { text: "Muerto", cls: "tag--danger" };
    return { text: "Desconocido", cls: "tag--accent" };
  }

  function renderCharacters(list, firstSeenById) {
    grid.innerHTML = list
      .map((c) => {
        const statusTag = statusTagFor(c);
        const species = c.species || "N/A";
        const gender = c.gender || "N/A";
        const origin = (c.origin && c.origin.name) || "N/A";
        const firstSeen = (firstSeenById && firstSeenById.get(c.id)) || "—";

        // Atributo adicional requerido: usaremos "especie" y también status como tag.
        return `
          <article class="card">
            <img class="card__img" src="${escapeHtml(c.image)}" alt="Imagen de ${escapeHtml(
          c.name
        )}" loading="lazy" />
            <div>
              <h3 class="card__title">${escapeHtml(c.name)}</h3>
              <p class="card__subtitle">
                Especie: <strong>${escapeHtml(species)}</strong> · Género: <strong>${escapeHtml(
          gender
        )}</strong><br />
                Origen: <strong>${escapeHtml(origin)}</strong><br />
                First seen in: <strong>${escapeHtml(firstSeen)}</strong>
              </p>
              <div class="tags" aria-label="Etiquetas">
                <span class="tag ${statusTag.cls}">Estado: ${escapeHtml(statusTag.text)}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /**
   * La API pagina resultados. Para asegurar al menos 10 elementos, si la primera página
   * trae menos, intentamos cargar más páginas hasta llegar a MIN_CARDS o quedarnos sin.
   */
  async function fetchAtLeastTen(query) {
    const collected = [];
    let page = 1;
    let pages = 1;
    let total = 0;

    while (collected.length < MIN_CARDS && page <= pages) {
      const data = await window.RMApi.searchCharacters({ name: query, page });
      total = data.info?.count ?? total;
      pages = data.info?.pages ?? pages;

      if (Array.isArray(data.results)) collected.push(...data.results);
      page += 1;
    }

    return { items: collected.slice(0, Math.max(MIN_CARDS, 10)), total };
  }

  async function runSearch(query) {
    clearStatus();
    setMeta("");
    setLoading(true);
    renderSkeleton(12);

    try {
      const q = query.trim();
      if (!q) {
        showAlert("warning", "Escribe algo para buscar", "Ingresa un nombre de personaje.");
        grid.innerHTML = "";
        return;
      }

      const { items, total } = await fetchAtLeastTen(q);

      if (!items.length) {
        showAlert(
          "warning",
          "Sin resultados",
          "No se encontraron personajes con ese nombre. Prueba con otra búsqueda."
        );
        grid.innerHTML = "";
        setMeta("0 resultados");
        return;
      }

      // Resolvemos el "First seen in" (primer episodio) por personaje.
      // Se hace en paralelo y con caché en `api.js`.
      const firstSeenById = new Map();
      await Promise.all(
        items.map(async (c) => {
          const firstEpisodeUrl = Array.isArray(c.episode) ? c.episode[0] : null;
          if (!firstEpisodeUrl) {
            firstSeenById.set(c.id, "—");
            return;
          }
          try {
            const ep = await window.RMApi.getEpisodeByUrl(firstEpisodeUrl);
            firstSeenById.set(c.id, ep?.name || "—");
          } catch {
            firstSeenById.set(c.id, "—");
          }
        })
      );

      renderCharacters(items, firstSeenById);
      setMeta(`Mostrando ${items.length} de ${total || items.length} resultados`);
    } catch (err) {
      const message = err && err.message ? err.message : "Ocurrió un error inesperado.";
      showAlert("danger", "No se pudo completar la búsqueda", message);
      grid.innerHTML = "";
      setMeta("");
    } finally {
      setLoading(false);
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    state.query = input.value;
    runSearch(state.query);
  });

  // Carga inicial para que la app no se vea vacía.
  window.addEventListener("DOMContentLoaded", () => {
    input.value = state.query;
    runSearch(state.query);
  });
})();
