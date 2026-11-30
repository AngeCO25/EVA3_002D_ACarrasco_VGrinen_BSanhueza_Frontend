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
