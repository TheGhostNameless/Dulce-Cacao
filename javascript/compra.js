(() => {
  "use strict";
  const API = `http://${window.location.hostname || "localhost"}:8081/api`;
  const CLAVE = "carritoDulceCacao";
  const moneda = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  });
  const $ = (id) => document.getElementById(id);
  const resumen = $("resumen-compra"),
    subtotal = $("subtotal-compra"),
    total = $("total-compra");
  const formulario = $("formulario-compra"),
    boton = $("confirmar-compra"),
    mensaje = $("mensaje-compra");
  const leer = () => {
    try {
      const d = JSON.parse(localStorage.getItem(CLAVE) || "[]");
      return Array.isArray(d)
        ? d.filter(
            (p) =>
              p &&
              typeof p.nombre === "string" &&
              Number.isInteger(Number(p.cantidad)) &&
              Number(p.cantidad) > 0,
          )
        : [];
    } catch {
      return [];
    }
  };
  let carrito = leer(),
    cuentaValidada = false,
    enviando = false;
  const importe = () =>
    carrito.reduce((s, p) => s + Number(p.precio || 0) * Number(p.cantidad), 0);
  function avisar(t, ok = false) {
    mensaje.textContent = t;
    mensaje.className = ok ? "compra-mensaje exito" : "compra-mensaje error";
    mensaje.hidden = false;
  }
  async function validarSesion() {
    const r = await fetch(`${API}/auth/me`, {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!r.ok) throw new Error("SIN_SESION");
    return await r.json();
  }
  (async () => {
    try {
      const u = await validarSesion();
      cuentaValidada = true;
      document.documentElement.classList.remove("auth-pendiente");
      const n = $("nombre-compra"),
        c = $("correo-compra");
      if (n) n.value = u.nombre || "";
      if (c) c.value = u.correo || "";
      boton.disabled = !carrito.length;
    } catch {
      window.location.replace(
        `usuario.html?motivo=cuenta&returnUrl=${encodeURIComponent("compra.html")}`,
      );
    }
  })();
  function render() {
    resumen.replaceChildren();
    if (!carrito.length) {
      const v = document.createElement("p");
      v.className = "compra-vacio";
      v.textContent =
        "Tu carrito está vacío. Agrega algún chocolate para continuar.";
      resumen.append(v);
      boton.disabled = true;
      formulario
        .querySelectorAll("input,textarea")
        .forEach((x) => (x.disabled = true));
    } else {
      formulario
        .querySelectorAll("input,textarea")
        .forEach((x) => (x.disabled = false));
      boton.disabled = !cuentaValidada || enviando;
      carrito.forEach((p) => {
        const row = document.createElement("article");
        row.className = "compra-item";
        const d = document.createElement("div"),
          h = document.createElement("h4");
        h.textContent = p.nombre;
        const pr = document.createElement("p");
        pr.textContent = moneda.format(Number(p.precio || 0)) + " por unidad";
        const ctr = document.createElement("div");
        ctr.className = "compra-item-controles";
        const menos = document.createElement("button");
        menos.type = "button";
        menos.textContent = "−";
        const q = document.createElement("span");
        q.textContent = p.cantidad;
        const mas = document.createElement("button");
        mas.type = "button";
        mas.textContent = "+";
        const quitar = document.createElement("button");
        quitar.type = "button";
        quitar.className = "compra-quitar";
        quitar.textContent = "Quitar";
        menos.onclick = () => cambiar(p.id, -1);
        mas.onclick = () => cambiar(p.id, 1);
        quitar.onclick = () => {
          carrito = carrito.filter((x) => x.id !== p.id);
          guardar();
        };
        ctr.append(menos, q, mas, quitar);
        d.append(h, pr, ctr);
        const val = document.createElement("strong");
        val.className = "compra-item-precio";
        val.textContent = moneda.format(
          Number(p.precio || 0) * Number(p.cantidad),
        );
        row.append(d, val);
        resumen.append(row);
      });
    }
    subtotal.textContent = moneda.format(importe());
    total.textContent = moneda.format(importe());
  }
  function guardar() {
    localStorage.setItem(CLAVE, JSON.stringify(carrito));
    render();
  }
  function cambiar(id, delta) {
    const p = carrito.find((x) => x.id === id);
    if (!p) return;
    p.cantidad = Number(p.cantidad) + delta;
    if (p.cantidad <= 0) carrito = carrito.filter((x) => x.id !== id);
    guardar();
  }
  formulario.addEventListener("submit", async (e) => {
    e.preventDefault();
    mensaje.hidden = true;
    if (enviando) return;
    try {
      const u = await validarSesion();
      cuentaValidada = true;
      if (!carrito.length)
        throw new Error("Agrega productos antes de registrar la compra.");
      if (!formulario.reportValidity()) return;
      enviando = true;
      boton.disabled = true;
      boton.textContent = "Registrando pedido...";
      const body = {
        telefono: $("telefono-compra").value.trim(),
        direccion: $("direccion-compra").value.trim(),
        productos: carrito.map((p) => ({
          nombre: p.nombre,
          cantidad: Number(p.cantidad),
        })),
      };
      const r = await fetch(`${API}/pedidos`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(body),
      });
      const data = await r.json().catch(() => ({}));
      if (r.status === 401) {
        window.location.replace(
          `usuario.html?motivo=cuenta&returnUrl=${encodeURIComponent("compra.html")}`,
        );
        return;
      }
      if (!r.ok)
        throw new Error(data.mensaje || "No se pudo registrar el pedido.");
      localStorage.removeItem(CLAVE);
      carrito = [];
      render();
      formulario.reset();
      $("nombre-compra").value = u.nombre || "";
      $("correo-compra").value = u.correo || "";
      avisar(
        `¡Pedido registrado! Folio DC-${String(data.id).padStart(6, "0")}. Total: ${moneda.format(Number(data.total))}. Estado: ${data.estado}.`,
        true,
      );
    } catch (err) {
      if (err.message === "SIN_SESION") {
        window.location.replace(
          `usuario.html?motivo=cuenta&returnUrl=${encodeURIComponent("compra.html")}`,
        );
        return;
      }
      avisar(err.message || "Ocurrió un error al registrar el pedido.");
    } finally {
      enviando = false;
      boton.disabled = !cuentaValidada || !carrito.length;
      boton.textContent = "Preparar pedido";
    }
  });
  window.addEventListener("storage", (e) => {
    if (e.key === CLAVE) {
      carrito = leer();
      render();
    }
  });
  render();
})();
