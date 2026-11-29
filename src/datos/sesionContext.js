import { createContext, useContext } from "react";

// Valor: { usuario, cargando, iniciarSesion, cerrar, expirarSesion }
export const SesionContext = createContext({
  usuario: null,
  cargando: false,
  iniciarSesion: async () => null,
  cerrar: () => {},
  expirarSesion: () => {}
});

export const useSesion = () => useContext(SesionContext);
