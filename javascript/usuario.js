(() => {
  "use strict";

  // API del backend Spring Boot.
  // Usa el mismo host con el que se abrió la tienda (localhost o 127.0.0.1);
  // si no, la cookie de sesión se trata como de otro sitio y nunca se guarda.
  const HOST = window.location.hostname || "localhost";
  const API_BASE = `http://${HOST}:8081/api/auth`;
  const $ = (id) => document.getElementById(id);

  const login = $("form-login");
  const registro = $("form-registro");
  const recuperacion = $("form-recuperacion");
  const perfil = $("usuario-perfil");
  const tabLogin = $("tab-login");
  const tabRegistro = $("tab-registro");

  if (
    !login ||
    !registro ||
    !perfil ||
    !tabLogin ||
    !tabRegistro ||
    !recuperacion
  )
    return;

  const titulo = $("titulo-cuenta");
  const mensajeLogin = $("mensaje-login");
  const mensajeRegistro = $("mensaje-registro");
  const botonLogin = login.querySelector('button[type="submit"]');
  const botonRegistro = registro.querySelector('button[type="submit"]');
  const botonLogout = $("cerrar-sesion");

  function mostrarMensaje(elemento, texto, tipo = "error") {
    elemento.textContent = texto;
    elemento.className = `usuario-mensaje ${tipo}`;
    elemento.hidden = false;
  }

  function limpiarMensajes() {
    [mensajeLogin, mensajeRegistro].forEach((elemento) => {
      elemento.textContent = "";
      elemento.hidden = true;
      elemento.className = "usuario-mensaje";
    });
  }

  function cambiarFormulario(modo) {
    const esLogin = modo === "login";

    login.hidden = !esLogin;
    registro.hidden = esLogin;
    recuperacion.hidden = true;
    perfil.hidden = true;

    tabLogin.hidden = false;
    tabRegistro.hidden = false;
    tabLogin.classList.toggle("activo", esLogin);
    tabRegistro.classList.toggle("activo", !esLogin);
    tabLogin.setAttribute("aria-selected", String(esLogin));
    tabRegistro.setAttribute("aria-selected", String(!esLogin));

    if (titulo)
      titulo.textContent = esLogin ? "Tu rincón dulce" : "Crear cuenta";
    limpiarMensajes();
  }

  function mostrarPerfil(usuario) {
    login.hidden = true;
    registro.hidden = true;
    tabLogin.hidden = true;
    tabRegistro.hidden = true;
    perfil.hidden = false;
    const formPassword = $("form-cambiar-password");
    if (formPassword) formPassword.hidden = true;
    const botonPassword = $("mostrar-cambiar-password");
    if (botonPassword) botonPassword.hidden = false;

    $("perfil-nombre").textContent = usuario.nombre || "Cliente";
    $("perfil-correo").textContent = usuario.correo || "";
    const rol = perfil.querySelector(".usuario-rol");
    if (rol)
      rol.textContent = usuario.rol === "ADMIN" ? "Administrador" : "Cliente";
    if (titulo) titulo.textContent = "Mi cuenta";
    const enlaceAdmin = $("enlace-admin");
    if (enlaceAdmin) enlaceAdmin.hidden = usuario.rol !== "ADMIN";

    const descripcion = perfil.querySelector("p");
    const debeCambiar = Boolean(usuario.debeCambiarPassword);
    if (descripcion)
      descripcion.textContent = debeCambiar
        ? "Has iniciado sesión con una contraseña temporal. Debes cambiarla para continuar."
        : "Has iniciado sesión correctamente.";
    const botonCambiar = $("mostrar-cambiar-password");
    const formularioPassword = $("form-cambiar-password");
    if (botonCambiar) botonCambiar.hidden = debeCambiar;
    if (formularioPassword) formularioPassword.hidden = !debeCambiar;
    if (debeCambiar) {
      const actual = $("password-actual");
      if (actual) actual.focus();
    }
    limpiarMensajes();
  }

  async function solicitar(ruta, opciones = {}) {
    let respuesta;

    try {
      respuesta = await fetch(`${API_BASE}${ruta}`, {
        ...opciones,
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...(opciones.headers || {}),
        },
      });
    } catch {
      throw new Error(
        "No se pudo conectar con el servidor. Comprueba que Spring Boot esté ejecutándose en el puerto 8081 y abre la tienda con Live Server.",
      );
    }

    const texto = await respuesta.text();
    let datos = {};

    try {
      datos = texto ? JSON.parse(texto) : {};
    } catch {
      datos = {
        mensaje: texto || "El servidor devolvió una respuesta no válida.",
      };
    }

    if (!respuesta.ok) {
      throw new Error(
        datos.mensaje || `Error del servidor (HTTP ${respuesta.status}).`,
      );
    }

    return datos;
  }

  const parametrosIniciales = new URLSearchParams(window.location.search);
  const requiereCuenta = parametrosIniciales.get("motivo") === "cuenta";
  const modoInicial = parametrosIniciales.get("modo");

  tabLogin.addEventListener("click", () => cambiarFormulario("login"));
  $("mostrar-recuperacion").addEventListener("click", () => {
    login.hidden = true;
    registro.hidden = true;
    perfil.hidden = true;
    recuperacion.hidden = false;
    tabLogin.hidden = true;
    tabRegistro.hidden = true;
    if (titulo) titulo.textContent = "Recuperar contraseña";
    const correo = $("login-correo").value.trim();
    if (correo.includes("@")) $("recuperar-correo").value = correo;
  });
  $("volver-login").addEventListener("click", () => cambiarFormulario("login"));

  recuperacion.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const correo = $("recuperar-correo").value.trim().toLowerCase();
    const boton = $("generar-temporal");
    const mensaje = $("mensaje-recuperacion");
    const resultado = $("resultado-temporal");
    resultado.hidden = true;
    mensaje.hidden = true;
    boton.disabled = true;
    boton.textContent = "Generando...";
    try {
      const datos = await solicitar("/recuperar-password", {
        method: "POST",
        body: JSON.stringify({ correo }),
      });
      $("password-temporal").textContent = datos.passwordTemporal;
      resultado.hidden = false;
      if (window.__temporizadorPasswordTemporal)
        clearTimeout(window.__temporizadorPasswordTemporal);
      window.__temporizadorPasswordTemporal = setTimeout(() => {
        resultado.hidden = true;
        $("password-temporal").textContent = "";
      }, 60000);
    } catch (error) {
      mostrarMensaje(mensaje, error.message);
    } finally {
      boton.disabled = false;
      boton.textContent = "Generar contraseña temporal";
    }
  });
  tabRegistro.addEventListener("click", () => cambiarFormulario("registro"));
  $("mostrar-registro").addEventListener("click", () =>
    cambiarFormulario("registro"),
  );
  $("mostrar-login").addEventListener("click", () =>
    cambiarFormulario("login"),
  );

  registro.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarMensajes();

    if (!registro.reportValidity()) return;

    const nombre = $("registro-nombre").value.trim();
    const correo = $("registro-correo").value.trim().toLowerCase();
    const password = $("registro-password").value;
    const confirmar = $("registro-confirmar").value;

    if (nombre.length < 2) {
      mostrarMensaje(mensajeRegistro, "Escribe un nombre válido.");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      mostrarMensaje(
        mensajeRegistro,
        "La contraseña debe tener entre 8 y 72 caracteres.",
      );
      return;
    }

    if (password !== confirmar) {
      mostrarMensaje(mensajeRegistro, "Las contraseñas no coinciden.");
      return;
    }

    botonRegistro.disabled = true;
    botonRegistro.textContent = "Creando cuenta...";

    try {
      const datos = await solicitar("/registro", {
        method: "POST",
        body: JSON.stringify({ nombre, correo, password }),
      });

      registro.reset();
      cambiarFormulario("login");
      $("login-correo").value = correo;
      mostrarMensaje(
        mensajeLogin,
        datos.mensaje || "Cuenta creada. Ahora puedes iniciar sesión.",
        "exito",
      );
      $("login-password").focus();
    } catch (error) {
      mostrarMensaje(mensajeRegistro, error.message);
    } finally {
      botonRegistro.disabled = false;
      botonRegistro.textContent = "Crear cuenta";
    }
  });

  login.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarMensajes();

    if (!login.reportValidity()) return;

    const correo = $("login-correo").value.trim().toLowerCase();
    const password = $("login-password").value;

    botonLogin.disabled = true;
    botonLogin.textContent = "Iniciando sesión...";

    try {
      const datos = await solicitar("/login", {
        method: "POST",
        body: JSON.stringify({ correo, password }),
      });

      if (!datos.usuario) {
        throw new Error("El servidor no devolvió los datos de la cuenta.");
      }

      login.reset();
      mostrarPerfil({
        ...datos.usuario,
        debeCambiarPassword: datos.debeCambiarPassword,
      });
      const destino = new URLSearchParams(window.location.search).get(
        "returnUrl",
      );
      if (datos.debeCambiarPassword) return;
      if (destino === "admin.html" && datos.usuario.rol === "ADMIN") {
        window.location.replace("admin.html");
        return;
      }
      if (destino === "compra.html") {
        window.location.replace("compra.html");
        return;
      }
    } catch (error) {
      mostrarMensaje(mensajeLogin, error.message);
    } finally {
      botonLogin.disabled = false;
      botonLogin.textContent = "Iniciar sesión";
    }
  });

  const formPassword = $("form-cambiar-password");
  const mensajePassword = $("mensaje-password");
  const botonMostrarPassword = $("mostrar-cambiar-password");
  const botonCancelarPassword = $("cancelar-cambiar-password");

  if (botonMostrarPassword && formPassword) {
    botonMostrarPassword.addEventListener("click", () => {
      formPassword.hidden = false;
      botonMostrarPassword.hidden = true;
      mensajePassword.hidden = true;
      $("password-actual").focus();
    });
  }
  if (botonCancelarPassword && formPassword) {
    botonCancelarPassword.addEventListener("click", () => {
      formPassword.reset();
      formPassword.hidden = true;
      botonMostrarPassword.hidden = false;
      mensajePassword.hidden = true;
    });
  }
  if (formPassword) {
    formPassword.addEventListener("submit", async (evento) => {
      evento.preventDefault();
      if (!formPassword.reportValidity()) return;
      const actual = $("password-actual").value;
      const nueva = $("password-nueva").value;
      const confirmar = $("password-confirmar").value;
      if (nueva.length < 8 || new TextEncoder().encode(nueva).length > 72) {
        mostrarMensaje(
          mensajePassword,
          "La nueva contraseña debe tener al menos 8 caracteres y no superar 72 bytes.",
        );
        return;
      }
      if (nueva !== confirmar) {
        mostrarMensaje(mensajePassword, "Las nuevas contraseñas no coinciden.");
        return;
      }
      const boton = $("guardar-password");
      boton.disabled = true;
      boton.textContent = "Guardando...";
      try {
        const datos = await solicitar("/cambiar-password", {
          method: "POST",
          body: JSON.stringify({
            passwordActual: actual,
            passwordNueva: nueva,
          }),
        });
        formPassword.reset();
        formPassword.hidden = true;
        botonMostrarPassword.hidden = false;
        const descripcion = perfil.querySelector("p");
        if (descripcion)
          descripcion.textContent =
            datos.mensaje || "Tu contraseña se actualizó correctamente.";
      } catch (error) {
        mostrarMensaje(mensajePassword, error.message);
      } finally {
        boton.disabled = false;
        boton.textContent = "Guardar contraseña";
      }
    });
  }

  botonLogout.addEventListener("click", async () => {
    botonLogout.disabled = true;
    botonLogout.textContent = "Cerrando sesión...";

    try {
      const datos = await solicitar("/logout", { method: "POST" });
      cambiarFormulario("login");
      mostrarMensaje(
        mensajeLogin,
        datos.mensaje || "Sesión cerrada correctamente.",
        "exito",
      );
    } catch (error) {
      mostrarMensaje(mensajeLogin, error.message);
    } finally {
      botonLogout.disabled = false;
      botonLogout.textContent = "Cerrar sesión";
    }
  });

  // Por defecto se muestra "Iniciar sesión". El registro solo se abre si se pide explícitamente.
  if (modoInicial === "registro") {
    cambiarFormulario("registro");
  } else {
    cambiarFormulario("login");
    if (requiereCuenta) {
      mostrarMensaje(
        mensajeLogin,
        "Para realizar una compra inicia sesión. Si aún no tienes cuenta, puedes crear una.",
        "info",
      );
    }
  }

  // Comprueba la sesión del servidor al entrar o recargar la página.
  (async function comprobarSesion() {
    try {
      const usuario = await solicitar("/me", { method: "GET" });
      mostrarPerfil(usuario);
      if (
        !usuario.debeCambiarPassword &&
        new URLSearchParams(window.location.search).get("returnUrl") ===
          "compra.html"
      ) {
        window.location.replace("compra.html");
      }
    } catch {
      /* Sin sesión: se queda el formulario que ya se mostró. */
    }
  })();
})();
