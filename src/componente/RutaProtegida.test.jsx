import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect } from "vitest";
import RutaProtegida from "./RutaProtegida";
import { SesionContext } from "../datos/sesionContext";

const admin = { correo: "admin@comprasegura.cl", rol: "admin" };
const proveedor = { correo: "contacto@empresa.cl", rol: "proveedor" };

// Monta la ruta /privada con una sesion simulada
function montar(sesion, soloAdmin = false) {
  return render(
    <SesionContext.Provider value={sesion}>
      <MemoryRouter initialEntries={["/privada"]}>
        <Routes>
          <Route path="/login" element={<p>pagina de login</p>} />
          <Route
            path="/privada"
            element={
              <RutaProtegida soloAdmin={soloAdmin}>
                <p>contenido privado</p>
              </RutaProtegida>
            }
          />
        </Routes>
      </MemoryRouter>
    </SesionContext.Provider>
  );
}

describe("RutaProtegida", () => {
  it("no muestra nada ni redirige mientras se restaura la sesion", () => {
    montar({ usuario: null, cargando: true });

    expect(screen.queryByText("contenido privado")).not.toBeInTheDocument();
    expect(screen.queryByText("pagina de login")).not.toBeInTheDocument();
  });

  it("lleva al login cuando no hay sesion", () => {
    montar({ usuario: null, cargando: false });

    expect(screen.getByText("pagina de login")).toBeInTheDocument();
    expect(screen.queryByText("contenido privado")).not.toBeInTheDocument();
  });

  it("deja pasar a cualquier usuario con sesion", () => {
    montar({ usuario: proveedor, cargando: false });

    expect(screen.getByText("contenido privado")).toBeInTheDocument();
  });

  it("bloquea a un proveedor en una ruta solo para administrador", () => {
    montar({ usuario: proveedor, cargando: false }, true);

    expect(screen.queryByText("contenido privado")).not.toBeInTheDocument();
    expect(screen.getByText("No tiene permiso para ver esta pagina.")).toBeInTheDocument();
  });

  it("bloquea a un analista en una ruta solo para administrador", () => {
    montar({ usuario: { correo: "a@b.cl", rol: "analista" }, cargando: false }, true);

    expect(screen.queryByText("contenido privado")).not.toBeInTheDocument();
  });

  it("deja pasar al administrador en una ruta solo para administrador", () => {
    montar({ usuario: admin, cargando: false }, true);

    expect(screen.getByText("contenido privado")).toBeInTheDocument();
  });
});
