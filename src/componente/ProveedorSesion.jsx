import { useCallback, useEffect, useMemo, useState } from "react";
import { SesionContext } from "../datos/sesionContext";
import { login, cerrarSesion, getToken, guardarToken, usuarioActual } from "../datos/api";
import { decodificarToken, tokenVencido, normalizarUsuario } from "../datos/sesion";

// Guarda quien inicio sesion y lo restaura al recargar la pagina a partir del token de localStorage
export default function ProveedorSesion({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    const token = getToken();
    const payload = token ? decodificarToken(token) : null;

    if (!token || tokenVencido(payload)) {
      guardarToken(null);
      setCargando(false);
      return undefined;
    }

    // Valida el token con el backend. Si responde 401 api.js ya lo borro.
    // Ante un fallo de red se confia en lo que dice el token para no sacar al usuario por error.
    usuarioActual()
      .then((datos) => activo && setUsuario(normalizarUsuario(datos)))
      .catch((error) => {
        if (activo && error.status !== 401) setUsuario(normalizarUsuario(payload));
      })
      .finally(() => activo && setCargando(false));

    return () => {
      activo = false;
    };
  }, []);

  const iniciarSesion = useCallback(async (correo, clave) => {
    const datos = await login(correo, clave);
    const nuevo = normalizarUsuario(datos);
    setUsuario(nuevo);
    return nuevo;
  }, []);

  const cerrar = useCallback(() => {
    cerrarSesion();
    setUsuario(null);
  }, []);

  const valor = useMemo(
    () => ({ usuario, cargando, iniciarSesion, cerrar, expirarSesion: cerrar }),
    [usuario, cargando, iniciarSesion, cerrar]
  );

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}
