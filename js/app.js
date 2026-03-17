/**
 * `app.js`
 * Versión más sencilla (para explicar a principiantes):
 * - Funciones pequeñas con nombres claros.
 * - Se crea el HTML con `createElement` y `textContent` (más seguro y fácil de seguir).
 */

// 1) Referencias a elementos del DOM
var form = document.getElementById("searchForm");
var input = document.getElementById("query");
var searchBtn = document.getElementById("searchBtn");
var grid = document.getElementById("grid");
var statusBox = document.getElementById("status");
var resultsMeta = document.getElementById("resultsMeta");

// 2) Configuración básica
var MIN_RESULTS = 10;

function setLoading(isLoading) {
  searchBtn.disabled = isLoading;
  input.disabled = isLoading;
  searchBtn.textContent = isLoading ? "Buscando..." : "Buscar";
}

function setMeta(text) {
  resultsMeta.textContent = text || "";
}

function clearStatus() {
  statusBox.innerHTML = "";
}

function showMessage(type, title, text) {
  var cls = type === "danger" ? "alert--danger" : "alert--warning";

  var box = document.createElement("div");
  box.className = "alert " + cls;

  var t = document.createElement("p");
  t.className = "alert__title";
  t.textContent = title;

  var p = document.createElement("p");
  p.className = "alert__text";
  p.textContent = text;

  box.appendChild(t);
  box.appendChild(p);

  statusBox.innerHTML = "";
  statusBox.appendChild(box);
}

function showLoadingPlaceholders(count) {
  grid.innerHTML = "";

  for (var i = 0; i < count; i += 1) {
    var card = document.createElement("article");
    card.className = "card skeleton";
    card.setAttribute("aria-label", "Cargando resultado " + (i + 1));

    // Imagen falsa
    var fakeImg = document.createElement("div");
    fakeImg.style.width = "88px";
    fakeImg.style.height = "88px";
    fakeImg.style.borderRadius = "14px";
    fakeImg.style.background = "rgba(255,255,255,0.06)";
    fakeImg.style.border = "1px solid rgba(255,255,255,0.12)";

    // Texto falso
    var fakeText = document.createElement("div");
    fakeText.innerHTML =
      '<div style="height:16px;width:70%;border-radius:10px;background:rgba(255,255,255,0.06)"></div>' +
      '<div style="margin-top:10px;height:12px;width:92%;border-radius:10px;background:rgba(255,255,255,0.05)"></div>' +
      '<div style="margin-top:8px;height:12px;width:60%;border-radius:10px;background:rgba(255,255,255,0.05)"></div>';

    card.appendChild(fakeImg);
    card.appendChild(fakeText);
    grid.appendChild(card);
  }
}

function getStatusTagInfo(status) {
  var s = (status || "").toLowerCase();
  if (s === "alive") return { text: "Vivo", cls: "tag--accent2" };
  if (s === "dead") return { text: "Muerto", cls: "tag--danger" };
  return { text: "Desconocido", cls: "tag--accent" };
}

async function getFirstSeenEpisodeName(character) {
  // Cada personaje trae una lista `episode` con URLs. Tomamos el primer episodio.
  if (!character || !character.episode || !character.episode.length) return "—";

  try {
    var episodeUrl = character.episode[0];
    var episode = await RMApi.getEpisode(episodeUrl);
    return (episode && episode.name) || "—";
  } catch (e) {
    return "—";
  }
}

function createCard(character, firstSeenName) {
  var card = document.createElement("article");
  card.className = "card";

  var img = document.createElement("img");
  img.className = "card__img";
  img.src = character.image;
  img.alt = "Imagen de " + character.name;
  img.loading = "lazy";

  var content = document.createElement("div");

  var title = document.createElement("h3");
  title.className = "card__title";
  title.textContent = character.name;

  var subtitle = document.createElement("p");
  subtitle.className = "card__subtitle";
  subtitle.innerHTML = ""; // lo dejamos vacío y agregamos nodos para que sea claro

  var species = character.species || "N/A";
  var gender = character.gender || "N/A";
  var origin = (character.origin && character.origin.name) || "N/A";

  // Texto principal
  subtitle.appendChild(document.createTextNode("Especie: "));
  var speciesStrong = document.createElement("strong");
  speciesStrong.textContent = species;
  subtitle.appendChild(speciesStrong);

  subtitle.appendChild(document.createTextNode(" · Género: "));
  var genderStrong = document.createElement("strong");
  genderStrong.textContent = gender;
  subtitle.appendChild(genderStrong);

  subtitle.appendChild(document.createElement("br"));
  subtitle.appendChild(document.createTextNode("Origen: "));
  var originStrong = document.createElement("strong");
  originStrong.textContent = origin;
  subtitle.appendChild(originStrong);

  subtitle.appendChild(document.createElement("br"));
  subtitle.appendChild(document.createTextNode("First seen in: "));
  var firstStrong = document.createElement("strong");
  firstStrong.textContent = firstSeenName;
  subtitle.appendChild(firstStrong);

  // Tags
  var tags = document.createElement("div");
  tags.className = "tags";
  tags.setAttribute("aria-label", "Etiquetas");

  var info = getStatusTagInfo(character.status);
  var tag1 = document.createElement("span");
  tag1.className = "tag " + info.cls;
  tag1.textContent = "Estado: " + info.text;

  tags.appendChild(tag1);

  content.appendChild(title);
  content.appendChild(subtitle);
  content.appendChild(tags);

  card.appendChild(img);
  card.appendChild(content);
  return card;
}

function renderCharacters(characters, firstSeenNames) {
  grid.innerHTML = "";

  for (var i = 0; i < characters.length; i += 1) {
    var c = characters[i];
    var firstSeen = firstSeenNames[i] || "—";
    grid.appendChild(createCard(c, firstSeen));
  }
}

async function getAtLeastTenCharacters(query) {
  var page = 1;
  var all = [];
  var total = 0;
  var totalPages = 1;

  // Vamos trayendo páginas hasta tener mínimo 10 o hasta que se acaben.
  while (all.length < MIN_RESULTS && page <= totalPages) {
    var data = await RMApi.searchCharacters(query, page);
    total = (data && data.info && data.info.count) || total;
    totalPages = (data && data.info && data.info.pages) || totalPages;

    if (data && data.results && data.results.length) {
      all = all.concat(data.results);
    }
    page += 1;
  }

  return { items: all.slice(0, MIN_RESULTS), total: total || all.length };
}

async function runSearch(query) {
  clearStatus();
  setMeta("");
  setLoading(true);
  showLoadingPlaceholders(12);

  try {
    if (!query || !query.trim()) {
      grid.innerHTML = "";
      showMessage("warning", "Escribe algo para buscar", "Ingresa un nombre de personaje.");
      return;
    }

    var result = await getAtLeastTenCharacters(query.trim());

    if (!result.items.length) {
      grid.innerHTML = "";
      setMeta("0 resultados");
      showMessage(
        "warning",
        "Sin resultados",
        "No se encontraron personajes con ese nombre. Prueba con otra búsqueda."
      );
      return;
    }

    // Para "First seen in", pedimos el primer episodio de cada personaje.
    // Esto se hace en paralelo con Promise.all (más rápido y fácil de entender).
    var firstSeenNames = await Promise.all(
      result.items.map(function (c) {
        return getFirstSeenEpisodeName(c);
      })
    );

    renderCharacters(result.items, firstSeenNames);
    setMeta("Mostrando " + result.items.length + " de " + (result.total || result.items.length) + " resultados");
  } catch (error) {
    grid.innerHTML = "";
    showMessage("danger", "No se pudo completar la búsqueda", error.message || "Ocurrió un error.");
  } finally {
    setLoading(false);
  }
}

// 3) Eventos
form.addEventListener("submit", function (e) {
  e.preventDefault();
  runSearch(input.value);
});

// 4) Carga inicial
window.addEventListener("DOMContentLoaded", function () {
  input.value = DEFAULT_QUERY;
  runSearch(DEFAULT_QUERY);
});
