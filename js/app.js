const gridSeries = document.getElementById("grid-series");
const tituloSeccion = document.getElementById("titulo-seccion");
const mensajeEstado = document.getElementById("mensaje-estado");
const formBusqueda = document.getElementById("form-busqueda");
const inputBusqueda = document.getElementById("input-busqueda");
const btnInicio = document.getElementById("btn-inicio");
const modalDetalle = document.getElementById("modal-detalle");
const contenidoModal = document.getElementById("contenido-modal");

const API_BASE = "https://api.tvmaze.com";

// ENDPOINT 1: Obtener catálogo general de series
async function cargarSeriesDestacadas() {
  tituloSeccion.textContent = "Series Destacadas";
  mensajeEstado.textContent = "Cargando catálogo...";
  gridSeries.innerHTML = "";

  try {
    const respuesta = await axios.get(`${API_BASE}/shows`);
    // Tomamos las primeras 20 series para mostrar una cuadrícula limpia
    const series = respuesta.data.slice(0, 20);
    mensajeEstado.textContent = "";
    renderizarSeries(series);
  } catch (error) {
    mensajeEstado.textContent = "Error al cargar las series. Intenta más tarde.";
    console.error("Error Endpoint 1:", error);
  }
}

// ENDPOINT 2: Buscar series por nombre
async function buscarSeries(termino) {
  tituloSeccion.textContent = `Resultados para: "${termino}"`;
  mensajeEstado.textContent = "Buscando...";
  gridSeries.innerHTML = "";

  try {
    const respuesta = await axios.get(`${API_BASE}/search/shows?q=${encodeURIComponent(termino)}`);
    // Este endpoint devuelve objetos { score, show }, extraemos solo 'show'
    const series = respuesta.data.map(item => item.show);

    if (series.length === 0) {
      mensajeEstado.textContent = "No se encontraron series con ese nombre.";
      return;
    }

    mensajeEstado.textContent = "";
    renderizarSeries(series);
  } catch (error) {
    mensajeEstado.textContent = "Hubo un problema al realizar la búsqueda.";
    console.error("Error Endpoint 2:", error);
  }
}

// ENDPOINT 3: Obtener detalle y elenco (cast) de una serie específica por ID
async function verDetalleSerie(id) {
  try {
    const respuesta = await axios.get(`${API_BASE}/shows/${id}?embed=cast`);
    const serie = respuesta.data;
    const elenco = serie._embedded?.cast?.slice(0, 5).map(c => c.person.name).join(", ") || "No disponible";

    contenidoModal.innerHTML = `
      <button class="modal__cerrar" id="btn-cerrar-modal">X</button>
      <h2>${serie.name}</h2>
      <p class="tarjeta__meta">Géneros: ${serie.genres.join(", ") || "Sin clasificar"} | Estado: ${serie.status}</p>
      <div class="modal__resumen">${serie.summary || "Sin sinopsis disponible."}</div>
      <p><strong>Elenco principal:</strong> ${elenco}</p>
    `;

    modalDetalle.showModal();
    document.getElementById("btn-cerrar-modal").addEventListener("click", () => modalDetalle.close());
  } catch (error) {
    alert("No se pudo cargar el detalle de la serie.");
    console.error("Error Endpoint 3:", error);
  }
}

// Función para pintar las tarjetas en el DOM
function renderizarSeries(listaSeries) {
  gridSeries.innerHTML = "";

  listaSeries.forEach(serie => {
    const imagen = serie.image?.medium || "https://via.placeholder.com/210x295?text=Sin+Imagen";
    const rating = serie.rating?.average || "N/A";

    const articulo = document.createElement("article");
    articulo.classList.add("tarjeta");
    articulo.innerHTML = `
      <img src="${imagen}" alt="${serie.name}" class="tarjeta__img">
      <div class="tarjeta__info">
        <h3 class="tarjeta__titulo">${serie.name}</h3>
        <p class="tarjeta__meta">⭐ ${rating} | ${serie.language || "EN"}</p>
        <button class="tarjeta__btn" data-id="${serie.id}">Ver detalles</button>
      </div>
    `;

    // Evento al botón de cada tarjeta para abrir el modal
    articulo.querySelector(".tarjeta__btn").addEventListener("click", () => {
      verDetalleSerie(serie.id);
    });

    gridSeries.appendChild(articulo);
  });
}

// Eventos de navegación y búsqueda
formBusqueda.addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = inputBusqueda.value.trim();
  if (texto) buscarSeries(texto);
});

btnInicio.addEventListener("click", () => {
  inputBusqueda.value = "";
  cargarSeriesDestacadas();
});

cargarSeriesDestacadas();