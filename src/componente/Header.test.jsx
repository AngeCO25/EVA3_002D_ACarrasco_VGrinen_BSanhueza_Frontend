import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import Header from "./Header";
import { SesionContext } from "../datos/sesionContext";

function montar(usuario, cerrar = vi.fn(), total = 0) {
  return render(
    <SesionContext.Provider value={{ usuario, cargando: false, cerrar }}>
      <MemoryRouter>
        <Header totalCarrito={total} />
      </MemoryRouter>
    </SesionContext.Provider>
  );
}

const enlace = (nombre) => screen.queryByRole("link", { name: nombre });

describe("Header", () => {
  it("sin sesion ofrece iniciar sesion y registrarse, y no muestra Administracion", () => {
    montar(null);

    expect(enlace(/iniciar sesion/i)).toHaveAttribute("href", "/login");
    expect(enlace(/registro/i)).toBeInTheDocument();
    expect(enlace(/administracion/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /cerrar sesion/i })).not.toBeInTheDocument();
  });

  it("el administrador ve el menu de Administracion", () => {
    montar({ correo: "admin@comprasegura.cl", nombre: "Administrador", rol: "admin" });

    expect(enlace(/administracion/i)).toHaveAttribute("href", "/administracion");
    expect(screen.getByText("Administrador")).toBeInTheDocument();
  });

  it.each(["proveedor", "analista", "cliente"])("el perfil %s no ve Administracion", (rol) => {
    montar({ correo: "x@y.cl", rol });

    expect(enlace(/administracion/i)).not.toBeInTheDocument();
  });

  it("muestra la cantidad de unidades del carrito", () => {
    montar(null, vi.fn(), 5);

    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("cerrar sesion llama a cerrar", async () => {
    const user = userEvent.setup();
    const cerrar = vi.fn();

    montar({ correo: "x@y.cl", rol: "proveedor" }, cerrar);
    await user.click(screen.getByRole("button", { name: /cerrar sesion/i }));

    expect(cerrar).toHaveBeenCalledTimes(1);
  });
});
