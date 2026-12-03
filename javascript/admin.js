(() => {
  "use strict";
  const API = `http://${window.location.hostname || "localhost"}:8081/api`;
  const moneda = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  });
  const fechaFmt = new Intl.DateTimeFormat("es-MX", {
    dateStyle: "short",
    timeStyle: "short",
  });
  const ESTADOS = ["PENDIENTE", "PAGADO", "ENVIADO", "CANCELADO"];
  const $ = (id) => document.getElementById(id);
  const aviso = $("admin-estado"),
    contenido = $("admin-contenido");
  let pedidos = [];

  // Todo el texto que viene de la base de datos se inserta con textContent (nunca innerHTML).
  function el(tag, texto, clase) {
    const e = document.createElement(tag);
    if (texto !== undefined && texto !== null) e.textContent = texto;
    if (clase) e.className = clase;
    return e;
  }
  const fecha = (v) => (v ? fechaFmt.format(new Date(v)) : "—");
  const folio = (id) => `DC-${String(id).padStart(6, "0")}`;

  function mostrarError(texto) {
    aviso.textContent = texto;
    aviso.className = "admin-aviso error";
    aviso.hidden = false;
  }

  async function api(ruta, opciones = {}) {
    let r;
    try {
      r = await fetch(`${API}${ruta}`, {
        credentials: "include",
        ...opciones,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...(opciones.headers || {}),
        },
      });
    } catch {
      throw new Error(
        "No se pudo conectar con el servidor (¿Spring Boot en el puerto 8081?).",
      );
    }
    const datos = await r.json().catch(() => ({}));
    if (r.status === 401 || r.status === 403) {
      const e = new Error(datos.mensaje || "Sin permiso.");
      e.codigo = r.status;
      throw e;
    }
    if (!r.ok)
      throw new Error(
        datos.mensaje || `Error del servidor (HTTP ${r.status}).`,
      );
    return datos;
  }

  function filaVacia(cuerpo, columnas, texto) {
    const tr = el("tr"),
      td = el("td", texto, "admin-vacio");
    td.colSpan = columnas;
    tr.append(td);
    cuerpo.append(tr);
  }

  // ---------- Pedidos ----------
  function renderPedidos() {
    const cuerpo = $("cuerpo-pedidos");
    cuerpo.replaceChildren();
    const q = $("filtro-pedidos").value.trim().toLowerCase();
    const est = $("filtro-estado").value;
    const lista = pedidos.filter(
      (p) =>
        (!est || p.estado === est) &&
        (!q ||
          folio(p.id).toLowerCase().includes(q) ||
          String(p.id) === q ||
          p.cliente.toLowerCase().includes(q) ||
          p.correo.toLowerCase().includes(q)),
    );
    if (!lista.length)
      return filaVacia(cuerpo, 7, "No hay pedidos que coincidan.");

    lista.forEach((p) => {
      const tr = el("tr");
      tr.append(el("td", folio(p.id)), el("td", fecha(p.fecha)));
      const cli = el("td");
      cli.append(el("strong", p.cliente), el("br"), el("small", p.correo));
      tr.append(cli);
      tr.append(
        el("td", p.telefono || "—"),
        el("td", moneda.format(Number(p.total))),
      );

      const tdEstado = el("td");
      const sel = el("select", null, "admin-estado-select");
      sel.setAttribute("aria-label", `Estado del pedido ${folio(p.id)}`);
      ESTADOS.forEach((s) => {
        const o = el("option", s);
        o.value = s;
        o.selected = s === p.estado;
        sel.append(o);
      });
      sel.addEventListener("change", async () => {
        const anterior = p.estado;
        sel.disabled = true;
        try {
          const actualizado = await api(`/admin/pedidos/${p.id}/estado`, {
            method: "PUT",
            body: JSON.stringify({ estado: sel.value }),
          });
          p.estado = actualizado.estado;
          renderPedidos();
          renderResumen();
        } catch (err) {
          sel.value = anterior;
          sel.disabled = false;
          alert(err.message);
        }
      });
      tdEstado.append(sel);
      tr.append(tdEstado);

      const tdAcc = el("td");
      const btn = el("button", "Ver detalle", "admin-detalle-boton");
      btn.type = "button";
      tdAcc.append(btn);
      tr.append(tdAcc);
      cuerpo.append(tr);

      let abierto = null;
      btn.addEventListener("click", () => {
        if (abierto) {
          abierto.remove();
          abierto = null;
          btn.textContent = "Ver detalle";
          return;
        }
        const f = el("tr", null, "admin-fila-detalle"),
          td = el("td");
        td.colSpan = 7;
        const box = el("div", null, "admin-detalle");
        box.append(el("span", `Dirección de entrega: ${p.direccion || "—"}`));
        const ul = el("ul");
        p.productos.forEach((l) =>
          ul.append(
            el(
              "li",
              `${l.cantidad} × ${l.producto} — ${moneda.format(Number(l.precioUnitario))} c/u = ${moneda.format(Number(l.subtotal))}`,
            ),
          ),
        );
        box.append(ul);
        td.append(box);
        f.append(td);
        tr.after(f);
        abierto = f;
        btn.textContent = "Ocultar detalle";
      });
    });
  }

  // ---------- Usuarios ----------
  function renderUsuarios(lista) {
    const cuerpo = $("cuerpo-usuarios");
    cuerpo.replaceChildren();
    if (!lista.length) return filaVacia(cuerpo, 8, "Sin usuarios.");
    lista.forEach((u) => {
      const tr = el("tr");
      tr.append(
        el("td", u.id),
        el("td", u.nombre),
        el("td", u.correo),
        el("td", u.rol),
        el("td", u.activo ? "Sí" : "No"),
        el("td", fecha(u.fechaRegistro)),
        el("td", u.pedidos),
      );
      const acciones = el("td");
      if (u.rol !== "ADMIN") {
        const boton = el("button", "Restablecer", "admin-detalle-boton");
        boton.type = "button";
        boton.addEventListener("click", async () => {
          if (!confirm(`¿Generar una contraseña temporal para ${u.nombre}?`))
            return;
          boton.disabled = true;
          try {
            const resultado = await api(
              `/admin/usuarios/${u.id}/restablecer-password`,
              { method: "POST" },
            );
            alert(
              `${resultado.mensaje}\n\nContraseña temporal: ${resultado.passwordTemporal}\n\nCópiala ahora; no volverá a mostrarse.`,
            );
          } catch (error) {
            alert(error.message);
          } finally {
            boton.disabled = false;
          }
        });
        acciones.append(boton);
      } else {
        acciones.textContent = "Protegida";
      }
      tr.append(acciones);
      cuerpo.append(tr);
    });
  }

  // ---------- Productos ----------
  function renderProductos(lista) {
    const cuerpo = $("cuerpo-productos");
    cuerpo.replaceChildren();
    if (!lista.length) return filaVacia(cuerpo, 5, "Sin productos.");
    lista.forEach((p) => {
      const tr = el("tr");
      tr.append(
        el("td", p.id),
        el("td", p.nombre),
        el("td", p.categoria),
        el("td", moneda.format(Number(p.precio))),
        el("td", p.disponible ? "Sí" : "No"),
      );
      cuerpo.append(tr);
    });
  }

  function renderResumen(clientes) {
    $("res-pedidos").textContent = pedidos.length;
    $("res-ventas").textContent = moneda.format(
      pedidos
        .filter((p) => p.estado !== "CANCELADO")
        .reduce((s, p) => s + Number(p.total), 0),
    );
    $("res-pendientes").textContent = pedidos.filter(
      (p) => p.estado === "PENDIENTE",
    ).length;
    if (clientes !== undefined) $("res-clientes").textContent = clientes;
  }

  function activarTabs() {
    document.querySelectorAll(".admin-tab").forEach((t) =>
      t.addEventListener("click", () => {
        document.querySelectorAll(".admin-tab").forEach((x) => {
          x.classList.toggle("activo", x === t);
          x.setAttribute("aria-selected", String(x === t));
        });
        ["pedidos", "usuarios", "productos"].forEach((n) => {
          $(`tab-${n}`).hidden = n !== t.dataset.tab;
        });
      }),
    );
    $("filtro-pedidos").addEventListener("input", renderPedidos);
    $("filtro-estado").addEventListener("change", renderPedidos);
    $("admin-salir").addEventListener("click", async () => {
      try {
        await api("/auth/logout", { method: "POST" });
      } finally {
        window.location.replace("usuario.html");
      }
    });
  }

  async function iniciar() {
    try {
      const yo = await api("/auth/me");
      if (yo.rol !== "ADMIN")
        throw Object.assign(
          new Error("Esta sección es solo para el administrador."),
          { codigo: 403 },
        );
      const [ped, usu, pro] = await Promise.all([
        api("/admin/pedidos"),
        api("/admin/usuarios"),
        api("/admin/productos"),
      ]);
      pedidos = ped;
      activarTabs();
      renderPedidos();
      renderUsuarios(usu);
      renderProductos(pro);
      renderResumen(usu.filter((u) => u.rol === "CLIENTE").length);
      aviso.hidden = true;
      contenido.hidden = false;
    } catch (err) {
      if (err.codigo === 401) {
        window.location.replace(
          `usuario.html?returnUrl=${encodeURIComponent("admin.html")}`,
        );
        return;
      }
      if (err.codigo === 403) {
        mostrarError(err.message);
        setTimeout(() => window.location.replace("index.html"), 2500);
        return;
      }
      mostrarError(err.message);
    }
  }
  iniciar();
})();
