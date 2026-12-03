(() => {
  "use strict";
  const CLAVE = "carritoDulceCacao";
  const moneda = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  });
  const $ = (id) => document.getElementById(id);
  const leerCarrito = () => {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE) || "[]");
      return Array.isArray(datos)
        ? datos.filter(
            (p) =>
              p &&
              typeof p.nombre === "string" &&
              Number.isFinite(Number(p.precio)) &&
              Number(p.precio) > 0 &&
              Number.isFinite(Number(p.cantidad)) &&
              Number(p.cantidad) > 0,
          )
        : [];
    } catch {
      return [];
    }
  };
  let carrito = leerCarrito();
  const panel = $("carrito-panel"),
    fondo = $("carrito-fondo"),
    contador = $("contador-carrito");
  const lista = $("carrito-productos"),
    total = $("carrito-total"),
    abrirBoton = $("abrir-carrito");
  const guardar = () => {
    localStorage.setItem(CLAVE, JSON.stringify(carrito));
    renderizar();
  };
  function renderizar() {
    if (contador)
      contador.textContent = carrito.reduce(
        (s, p) => s + Number(p.cantidad),
        0,
      );
    if (total)
      total.textContent = moneda.format(
        carrito.reduce((s, p) => s + Number(p.precio) * Number(p.cantidad), 0),
      );
    if (!lista) return;
    lista.replaceChildren();
    if (!carrito.length) {
      const vacio = document.createElement("p");
      vacio.className = "carrito-vacio";
      vacio.textContent = "Tu carrito está vacío.";
      lista.append(vacio);
      return;
    }
    carrito.forEach((p) => {
      const item = document.createElement("article");
      item.className = "carrito-item";
      const datos = document.createElement("div");
      const nombre = document.createElement("h3");
      nombre.textContent = p.nombre;
      const precio = document.createElement("p");
      precio.textContent = moneda.format(Number(p.precio)) + " c/u";
      const controles = document.createElement("div");
      controles.className = "carrito-cantidad";
      const menos = document.createElement("button");
      menos.type = "button";
      menos.textContent = "−";
      menos.setAttribute("aria-label", "Restar " + p.nombre);
      const cantidad = document.createElement("span");
      cantidad.textContent = p.cantidad;
      const mas = document.createElement("button");
      mas.type = "button";
      mas.textContent = "+";
      mas.setAttribute("aria-label", "Agregar otra unidad de " + p.nombre);
      menos.addEventListener("click", () => cambiarCantidad(p.id, -1));
      mas.addEventListener("click", () => cambiarCantidad(p.id, 1));
      controles.append(menos, cantidad, mas);
      datos.append(nombre, precio, controles);
      const eliminar = document.createElement("button");
      eliminar.type = "button";
      eliminar.className = "carrito-eliminar";
      eliminar.textContent = "Eliminar";
      eliminar.addEventListener("click", () => {
        carrito = carrito.filter((x) => x.id !== p.id);
        guardar();
      });
      item.append(datos, eliminar);
      lista.append(item);
    });
  }
  function cambiarCantidad(id, delta) {
    const producto = carrito.find((p) => p.id === id);
    if (!producto) return;
    producto.cantidad = Number(producto.cantidad) + delta;
    if (producto.cantidad <= 0) carrito = carrito.filter((p) => p.id !== id);
    guardar();
  }
  function agregar(tarjeta, boton) {
    const nombre = tarjeta.querySelector("h3")?.textContent.trim();
    const precioTexto =
      tarjeta.querySelector(".producto-precio")?.textContent || "";
    const precio = Number(
      precioTexto.replace(/[^\d.,]/g, "").replace(",", "."),
    );
    if (!nombre || !Number.isFinite(precio) || precio <= 0) return;
    const id = nombre
      .toLocaleLowerCase("es")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-");
    const existente = carrito.find((p) => p.id === id);
    if (existente) existente.cantidad = Number(existente.cantidad) + 1;
    else carrito.push({ id, nombre, precio, cantidad: 1 });
    guardar();
    if (boton) {
      const original = boton.textContent;
      boton.textContent = "✓ Agregado";
      boton.classList.add("agregado");
      boton.disabled = true;
      window.setTimeout(() => {
        boton.textContent = original;
        boton.classList.remove("agregado");
        boton.disabled = false;
      }, 900);
    }
    if (abrirBoton) {
      abrirBoton.classList.remove("rebote");
      void abrirBoton.offsetWidth;
      abrirBoton.classList.add("rebote");
      if (window.anime?.animate)
        window.anime.animate(abrirBoton, {
          scale: [1, 1.22, 1],
          duration: 260,
          ease: "outElastic(1, .55)",
        });
    }
    abrir();
  }
  function abrir() {
    if (!panel || !fondo) return;
    panel.classList.add("abierto");
    fondo.classList.add("visible");
    document.body.classList.add("carrito-abierto");
    panel.setAttribute("aria-hidden", "false");
    abrirBoton?.setAttribute("aria-expanded", "true");
    $("cerrar-carrito")?.focus();
  }
  function cerrar() {
    if (!panel || !fondo) return;
    panel.classList.remove("abierto");
    fondo.classList.remove("visible");
    document.body.classList.remove("carrito-abierto");
    panel.setAttribute("aria-hidden", "true");
    abrirBoton?.setAttribute("aria-expanded", "false");
    abrirBoton?.focus({ preventScroll: true });
  }
  document.querySelectorAll(".producto").forEach((t) => {
    const boton = t.querySelector(".producto-boton");
    boton?.addEventListener("click", () => agregar(t, boton));
  });
  // El carrito puede prepararse, pero el acceso a finalizar compra requiere sesión.
  document.querySelectorAll("a.carrito-comprar").forEach((enlace) => {
    enlace.addEventListener("click", async (evento) => {
      evento.preventDefault();
      try {
        const respuesta = await fetch(
          `http://${window.location.hostname || "localhost"}:8081/api/auth/me`,
          {
            credentials: "include",
            headers: { Accept: "application/json" },
          },
        );
        if (respuesta.ok) {
          window.location.href = enlace.href;
          return;
        }
      } catch {
        /* Si no hay conexión o sesión, se solicita iniciar sesión. */
      }
      window.location.href = `usuario.html?motivo=cuenta&returnUrl=${encodeURIComponent("compra.html")}`;
    });
  });
  abrirBoton?.addEventListener("click", (e) => {
    if (panel) {
      e.preventDefault();
      abrir();
    }
  });
  $("cerrar-carrito")?.addEventListener("click", cerrar);
  $("seguir-comprando")?.addEventListener("click", cerrar);
  fondo?.addEventListener("click", cerrar);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel?.classList.contains("abierto")) cerrar();
  });
  window.addEventListener("storage", (e) => {
    if (e.key === CLAVE) {
      carrito = leerCarrito();
      renderizar();
    }
  });
  renderizar();
})();
