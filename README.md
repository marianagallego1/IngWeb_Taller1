# Rick and Morty — Mini App (HTML, CSS y JavaScript)

Mini aplicación web construida **solo con HTML, CSS y JavaScript** para consumir una **API pública** y aplicar de forma práctica los conocimientos adquiridos.

La app usa la API de Rick and Morty para **buscar personajes** y mostrar un listado dinámico con información relevante.

## Propósito

- Practicar **consumo de APIs públicas** con `fetch`.
- Reforzar manipulación del DOM con **JavaScript** (eventos, renderizado dinámico).
- Aplicar **CSS** para una interfaz clara, agradable y **responsive**.
- Implementar **manejo de errores** (sin resultados, errores de red, etc.).

## Funcionalidades principales

- **Input** para escribir un nombre (filtro por nombre).
- **Botón “Buscar”** para ejecutar la consulta (también funciona con Enter).
- **Listado dinámico** (mínimo **10** resultados si existen) con:
  - Imagen del personaje
  - Nombre
  - Atributos adicionales: especie, género, origen y **First seen in** (primer episodio en el que aparece)
- **Mensajes de estado**:
  - Cargando (placeholders)
  - Sin resultados
  - Error de conexión / error de la API

## Cómo ejecutar el proyecto

Este proyecto es estático, no necesita backend.

### Opción A: abrir el archivo

1. Ve a la carpeta del proyecto.
2. Abre `index.html` en tu navegador (doble clic).

### Opción B (recomendada): Live Server (Cursor / VS Code)

1. Abre la carpeta del proyecto en Cursor/VS Code.
2. Instala la extensión **Live Server**.
3. Clic derecho en `index.html` → **Open with Live Server**.

> Si tienes problemas al abrirlo con doble clic, usa Live Server.

## Cómo usar la app

1. Escribe un nombre en el input (por ejemplo: `Rick`, `Morty`, `Summer`).
2. Presiona **Buscar** (o Enter).
3. Observa el listado con las tarjetas de personajes.

## Estructura del proyecto

```text
Taller_Evaluativo_1/
├─ index.html
├─ README.md
├─ css/
│  └─ styles.css
├─ js/
│  ├─ api.js      # Funciones para consultar la API
│  └─ app.js      # Lógica de UI, eventos y renderizado
└─ assets/        # (opcional) recursos estáticos
```

## API utilizada

- **Rick and Morty API**: `https://rickandmortyapi.com/`
- Endpoint usado en búsquedas:
  - `GET /api/character/?name=<texto>&page=<n>`
- Para **First seen in** se consulta el primer episodio del arreglo `episode` del personaje.

## Notas técnicas (importantes)

- La API devuelve error cuando no hay resultados (por ejemplo, `{ "error": "There is nothing here" }`), por eso se muestra un mensaje de **“Sin resultados”**.
- Se cargan **múltiples páginas** si es necesario para alcanzar mínimo 10 personajes (cuando existan).
- El proyecto está pensado para aprendizaje: código organizado y fácil de explicar.

