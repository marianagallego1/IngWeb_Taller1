# Ingeniería web - Taller evaluativo 1

Esta aplicación web fue construida **con HTML, CSS y JavaScript** para consumir una **API pública** y aplicar de forma práctica los conocimientos adquiridos en clase.

La aplicación usa la API de Rick and Morty para **buscar personajes** y mostrar un listado con información de cada uno.

## Propósito

- Practicar **consumo de APIs**.
- Aplicar **CSS** para una interfaz clara, agradable y **responsive**.
- Implementar **manejo de errores**.

## Funcionalidades principales

- **Input** para escribir un nombre (filtro por nombre).
- **Botón “Buscar”** para ejecutar la consulta (también funciona con Enter).
- **Listado dinámico** (mínimo **10** resultados si existen) con:
  - Imagen del personaje
  - Nombre
  - Atributos adicionales
- **Mensajes de estado**:
  - Cargando (placeholders)
  - Sin resultados
  - Error de conexión / error de la API

## Cómo ejecutar el proyecto


1. Ir a la carpeta del proyecto.
2. Abrir `index.html` en el navegador.
3. En caso de contar con la extensión Live server en Visual Studio Code, basta con utilizarla.

## Cómo usar la app

1. Escribir un nombre en el input.
2. Presionar **Buscar** o Enter.
3. Observar el listado con la información de los personajes.


## API utilizada

- **Rick and Morty API**: `https://rickandmortyapi.com/`
- Endpoint usado en búsquedas:
  - `GET /api/character/?name=<texto>&page=<n>`

