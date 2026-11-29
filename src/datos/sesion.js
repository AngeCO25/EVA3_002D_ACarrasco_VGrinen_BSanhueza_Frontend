// Utilidades de sesion: normalizar al usuario y su rol.
// La sesion es el usuario que devolvio /api/auth/login (se guarda en localStorage en api.js);
// su "id" viaja en la cabecera X-Usuario-Id y el backend valida cada peticion.

export const ROL_ADMIN = "admin";

// "ADMIN" (API) y "administrador" quedan como "admin";
// el resto (PROVEEDOR, CLIENTE...) se compara en minusculas.
export function normalizarRol(rol) {
  const texto = String(rol ?? "").trim().toLowerCase();
  return texto === "administrador" ? ROL_ADMIN : texto;
}

// Deja al usuario con la forma { id, correo, nombre, rol, ... } venga de login o de /auth/me
export function normalizarUsuario(datos) {
  if (!datos) return null;
  return {
    ...datos,
    rol: normalizarRol(datos.rol ?? datos.perfil)
  };
}

export const esAdmin = (usuario) => usuario?.rol === ROL_ADMIN;
