// Utilidades de sesion: leer el token JWT y normalizar el rol del usuario.

export const ROL_ADMIN = "admin";

// Decodifica la parte central (payload) del JWT. No valida la firma: eso lo hace el backend.
// Sirve solo para conocer rol y vencimiento sin esperar a la red.
export function decodificarToken(token) {
  try {
    const parte = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const binario = atob(parte.padEnd(Math.ceil(parte.length / 4) * 4, "="));
    const texto = decodeURIComponent(
      Array.from(binario, (c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0")).join("")
    );
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

export function tokenVencido(payload) {
  return !payload || (payload.exp !== undefined && payload.exp * 1000 <= Date.now());
}

// "ADMIN" (API) y "administrador" (perfil del gateway) quedan como "admin";
// el resto (PROVEEDOR, CLIENTE, analista...) se compara en minusculas.
export function normalizarRol(rol) {
  const texto = String(rol ?? "").trim().toLowerCase();
  return texto === "administrador" ? ROL_ADMIN : texto;
}

// Deja al usuario con la forma { correo, nombre, rol, ... } venga de login, /auth/me o del token
export function normalizarUsuario(datos) {
  if (!datos) return null;
  return {
    ...datos,
    correo: datos.correo ?? datos.sub,
    rol: normalizarRol(datos.rol ?? datos.perfil)
  };
}

export const esAdmin = (usuario) => usuario?.rol === ROL_ADMIN;
