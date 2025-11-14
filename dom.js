// === RELOJ EN VIVO ===
function actualizarReloj() {
  const ahora = new Date();
  const hora = ahora.toLocaleTimeString("es-ES", { hour12: false });
  document.getElementById("reloj").textContent = `HORA UTC +2 ${hora}`;
}
setInterval(actualizarReloj, 1000);
actualizarReloj();

// === CONTADOR DE VISITAS ===
function contadorVisitas() {
  let visitas = localStorage.getItem("visitas");
  visitas = visitas ? parseInt(visitas) + 1 : 1;
  localStorage.setItem("visitas", visitas);
  document.getElementById("contador").textContent = ` Visitas reales: ${visitas}`;
}
contadorVisitas();

// === BOT DE VISITAS SIMULADO ===
const contadorElemento = document.getElementById("contador");
let visitas = parseInt(localStorage.getItem("visitas")) || 0;
const intervaloBot = 5000; // cada 5 segundos simula una visita
let botActivo = true;

function actualizarContadorTexto() {
  contadorElemento.textContent = ` Visitas cocinadas: ${visitas}`;
}

function botVisitas() {
  if (!botActivo) return;
  visitas++;
  localStorage.setItem("visitas", visitas);
  actualizarContadorTexto();

  // Parpadeo verde Matrix
  contadorElemento.style.color = "#00ff88";
  setTimeout(() => (contadorElemento.style.color = "#66bb6a"), 400);

  console.log(` Nueva visita simulada #${visitas}`);
}

setInterval(botVisitas, intervaloBot);
actualizarContadorTexto();

contadorElemento.style.cursor = "pointer";
contadorElemento.title = "Haz clic para pausar o reanudar el bot";
contadorElemento.addEventListener("click", () => {
  botActivo = !botActivo;
  contadorElemento.textContent = botActivo
    ? `ON Bot activo — cocinando visitas: ${visitas}`
    : `OFF Bot pausado — Visitas actuales: ${visitas}`;
});

// === AGENDA PERSONAL ===

// ----- Elementos del DOM -----
const botonCrear = document.getElementById("btn-crear");
const botonActualizar = document.getElementById("btn-actualizar");
const listaEventos = document.getElementById("lista-eventos");

const inputNombre = document.getElementById("nombre-evento");
const inputFecha = document.getElementById("fecha-evento");
const inputHora = document.getElementById("hora-evento");
const inputDescripcion = document.getElementById("descripcion-evento");

// Consulta
const buscarTexto = document.getElementById("buscar-texto");
const buscarFecha = document.getElementById("buscar-fecha");
const botonBuscar = document.getElementById("btn-buscar");
const botonResetBusqueda = document.getElementById("btn-reset-busqueda");
const listaResultados = document.getElementById("lista-resultados");

// Eliminación individual o múltiple
const botonEliminarSeleccionados = document.getElementById("btn-eliminar-seleccionados");
const botonEliminarTodos = document.getElementById("btn-eliminar-todos");

// Control de edición
let eventoEditando = null;

// === FUNCIONES AUXILIARES ===
function limpiarFormulario() {
  inputNombre.value = "";
  inputFecha.value = "";
  inputHora.value = "";
  inputDescripcion.value = "";
}

function escapeHtml(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

// === CREATE ===
function crearNodoEvento({ nombre, fecha, hora, descripcion }) {
  const li = document.createElement("li");
  li.classList.add("evento-item");

  // eliminamos el label fantasma y lo sustituimos por un div normal
  li.innerHTML = `
    <div class="evento-contenido" style="display:flex; align-items:center; gap:8px; flex:1;">
      <input type="checkbox" class="seleccionar-evento" />
      <div class="info-evento" style="flex:1;">
        <strong class="evt-nombre">${escapeHtml(nombre)}</strong> — 
        <span class="evt-fecha">${fecha}</span> <span class="evt-hora">${hora}</span><br>
        <em class="evt-desc">${escapeHtml(descripcion || "Sin descripción")}</em>
      </div>
    </div>
    <div class="acciones">
      <button class="editar" title="Editar">EDITAR</button>
      <button class="eliminar" title="Eliminar">ELIMINAR</button>
    </div>
  `;

  li.querySelector(".editar").addEventListener("click", () => editarEvento(li));
  li.querySelector(".eliminar").addEventListener("click", () => eliminarEvento(li));

  return li;
}

botonCrear.addEventListener("click", () => {
  const nombre = inputNombre.value.trim();
  const fecha = inputFecha.value;
  const hora = inputHora.value;
  const descripcion = inputDescripcion.value.trim();

  if (nombre === "" || fecha === "" || hora === "") {
    alert("Por favor, completa nombre, fecha y hora.");
    return;
  }

  const nuevoEvento = crearNodoEvento({ nombre, fecha, hora, descripcion });
  listaEventos.appendChild(nuevoEvento);
  limpiarFormulario();
});

// === UPDATE ===
function editarEvento(li) {
  const nombre = li.querySelector(".evt-nombre").textContent;
  const fecha = li.querySelector(".evt-fecha").textContent;
  const hora = li.querySelector(".evt-hora").textContent;
  const descripcion =
    li.querySelector(".evt-desc").textContent === "Sin descripción"
      ? ""
      : li.querySelector(".evt-desc").textContent;

  inputNombre.value = nombre;
  inputFecha.value = fecha;
  inputHora.value = hora;
  inputDescripcion.value = descripcion;

  eventoEditando = li;
  botonCrear.style.display = "none";
  botonActualizar.style.display = "inline-block";
}

botonActualizar.addEventListener("click", () => {
  if (!eventoEditando) return;

  const nombre = inputNombre.value.trim();
  const fecha = inputFecha.value;
  const hora = inputHora.value;
  const descripcion = inputDescripcion.value.trim();

  if (nombre === "" || fecha === "" || hora === "") {
    alert("Por favor, completa todos los campos obligatorios.");
    return;
  }

  eventoEditando.querySelector(".evt-nombre").textContent = nombre;
  eventoEditando.querySelector(".evt-fecha").textContent = fecha;
  eventoEditando.querySelector(".evt-hora").textContent = hora;
  eventoEditando.querySelector(".evt-desc").textContent =
    descripcion || "Sin descripción";

  eventoEditando = null;
  botonActualizar.style.display = "none";
  botonCrear.style.display = "inline-block";
  limpiarFormulario();
});

// === DELETE ===
function eliminarEvento(li) {
  const nombre = li.querySelector(".evt-nombre").textContent;
  if (confirm(`¿Seguro que deseas eliminar "${nombre}"?`)) {
    li.remove();
  }
}

// Eliminar seleccionados
botonEliminarSeleccionados.addEventListener("click", () => {
  const seleccionados = listaEventos.querySelectorAll(".seleccionar-evento:checked");
  if (seleccionados.length === 0) {
    alert("No hay eventos seleccionados para eliminar.");
    return;
  }
  if (confirm(`¿Eliminar ${seleccionados.length} evento(s) seleccionados?`)) {
    seleccionados.forEach((cb) => cb.closest("li").remove());
  }
});

// Eliminar todos
botonEliminarTodos.addEventListener("click", () => {
  if (listaEventos.children.length === 0) {
    alert("No hay eventos para eliminar.");
    return;
  }
  if (confirm("¿Seguro que quieres eliminar todos los eventos?")) {
    listaEventos.innerHTML = "";
  }
});

// === READ / CONSULTA ===
botonBuscar.addEventListener("click", () => {
  const texto = buscarTexto.value.trim().toLowerCase();
  const fecha = buscarFecha.value;
  listaResultados.innerHTML = "";

  const eventos = listaEventos.querySelectorAll("li");
  const resultados = [];

  eventos.forEach((ev) => {
    const nombre = ev.querySelector(".evt-nombre").textContent.toLowerCase();
    const desc = ev.querySelector(".evt-desc").textContent.toLowerCase();
    const fechaEv = ev.querySelector(".evt-fecha").textContent;

    const coincideTexto = !texto || nombre.includes(texto) || desc.includes(texto);
    const coincideFecha = !fecha || fechaEv === fecha;

    if (coincideTexto && coincideFecha) resultados.push(ev.cloneNode(true));
  });

  if (resultados.length === 0) {
    listaResultados.innerHTML = "<li>No se han encontrado eventos.</li>";
  } else {
    resultados.forEach((r) => listaResultados.appendChild(r));
  }
});

botonResetBusqueda.addEventListener("click", () => {
  buscarTexto.value = "";
  buscarFecha.value = "";
  listaResultados.innerHTML = "";
});
