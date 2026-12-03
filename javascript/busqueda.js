(() => {
  "use strict";
  const API = `http://${window.location.hostname || "localhost"}:8081/api/productos`;
  const abrir = document.getElementById("abrir-busqueda");
  const cerrar = document.getElementById("cerrar-busqueda");
  const contenedor = document.getElementById("busqueda-contenedor");
  const entrada = document.getElementById("busqueda-input");
  const mensaje = document.getElementById("busqueda-mensaje");
  const tarjetas = [...document.querySelectorAll("#productos .producto")];
  const titulo = document.querySelector(".productos-titulo h2");
  const tituloOriginal =
    titulo?.textContent || "Chocolates hechos para disfrutar";
  const normalizar = (texto) =>
    String(texto || "")
      .toLocaleLowerCase("es-MX")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  const normalizarNombre = (texto) =>
    normalizar(texto)
      .replace(/\bcon\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  let temporizador;
  let peticion = 0;

  function aplicarCoincidencias(nombres, consulta) {
    let visibles = 0;
    tarjetas.forEach((tarjeta) => {
      const nombre = normalizarNombre(tarjeta.querySelector("h3")?.textContent);
      const coincide =
        !consulta ||
        [...nombres].some(
          (n) => n === nombre || n.includes(nombre) || nombre.includes(n),
        );
      tarjeta.classList.toggle("busqueda-oculto", !coincide);
      if (coincide) visibles++;
    });
    if (mensaje)
      mensaje.textContent = consulta
        ? visibles
          ? `${visibles} producto(s) encontrado(s).`
          : "No encontramos productos con ese nombre."
        : "";
    if (titulo)
      titulo.textContent = consulta ? "Resultados de búsqueda" : tituloOriginal;
  }

  function filtrarLocal(consulta) {
    const nombres = new Set(
      tarjetas
        .filter((t) => normalizar(t.textContent).includes(consulta))
        .map((t) => normalizar(t.querySelector("h3")?.textContent)),
    );
    aplicarCoincidencias(nombres, consulta);
  }

  async function buscar(valor) {
    const consulta = normalizar(valor);
    const idPeticion = ++peticion;
    if (!consulta) {
      aplicarCoincidencias(new Set(), "");
      return;
    }
    if (mensaje) mensaje.textContent = "Buscando productos...";
    try {
      const respuesta = await fetch(
        `${API}?q=${encodeURIComponent(valor.trim())}`,
        {
          method: "GET",
          headers: { Accept: "application/json" },
        },
      );
      if (!respuesta.ok) throw new Error("No se pudo consultar el catálogo.");
      const productos = await respuesta.json();
      if (idPeticion !== peticion) return;
      if (!productos.length) {
        filtrarLocal(consulta);
        return;
      }
      const nombres = new Set(productos.map((p) => normalizarNombre(p.nombre)));
      aplicarCoincidencias(nombres, consulta);
    } catch {
      if (idPeticion !== peticion) return;
      // Permite seguir buscando en las tarjetas visibles si el backend está apagado.
      filtrarLocal(consulta);
    }
  }

  function mostrarBuscador() {
    contenedor?.classList.add("activo");
    abrir?.setAttribute("aria-expanded", "true");
    entrada?.focus();
  }
  function ocultarBuscador() {
    contenedor?.classList.remove("activo");
    abrir?.setAttribute("aria-expanded", "false");
    if (entrada) entrada.value = "";
    clearTimeout(temporizador);
    aplicarCoincidencias(new Set(), "");
  }

  abrir?.addEventListener("click", mostrarBuscador);
  cerrar?.addEventListener("click", ocultarBuscador);
  entrada?.addEventListener("input", () => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => buscar(entrada.value), 250);
  });
  entrada?.addEventListener("keydown", (e) => {
    if (e.key === "Escape") ocultarBuscador();
    if (e.key === "Enter")
      document
        .getElementById("productos")
        ?.scrollIntoView({ behavior: "smooth" });
  });

  const formulario = document.getElementById("busqueda-footer");
  const entradaFooter = document.getElementById("busqueda-footer-input");
  formulario?.addEventListener("submit", (e) => {
    e.preventDefault();
    mostrarBuscador();
    if (entrada) entrada.value = entradaFooter?.value || "";
    buscar(entrada?.value || "");
    document
      .getElementById("productos")
      ?.scrollIntoView({ behavior: "smooth" });
  });
})();
