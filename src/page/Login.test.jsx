import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import Login from "./Login";
import { SesionContext } from "../datos/sesionContext";

function montar({ usuario = null, iniciarSesion = vi.fn(), desde } = {}) {
  const entrada = desde ? { pathname: "/login", state: { desde } } : "/login";
  return render(
    <SesionContext.Provider value={{ usuario, cargando: false, iniciarSesion }}>
      <MemoryRouter initialEntries={[entrada]}>
        <Routes>
          <Route path="/" element={<p>pagina de inicio</p>} />
          <Route path="/carrito" element={<p>pagina del carrito</p>} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </MemoryRouter>
    </SesionContext.Provider>
  );
}

const boton = () => screen.getByRole("button", { name: /ingresar/i });

async function llenar(user, correo = "admin@comprasegura.cl", clave = "Admin2026duoc") {
  await user.type(screen.getByLabelText(/correo/i), correo);
  await user.type(screen.getByLabelText(/contrasena/i), clave);
}

describe("Login", () => {
  it("parte con el boton deshabilitado", () => {
    montar();

    expect(boton()).toBeDisabled();
  });

  it("inicia sesion con el correo y la clave escritos y va al catalogo", async () => {
    const user = userEvent.setup();
    const iniciarSesion = vi.fn().mockResolvedValue({ rol: "admin" });

    montar({ iniciarSesion });
    await llenar(user);
    await user.click(boton());

    expect(iniciarSesion).toHaveBeenCalledWith("admin@comprasegura.cl", "Admin2026duoc");
    expect(await screen.findByText("pagina de inicio")).toBeInTheDocument();
  });

  it("vuelve a la pagina que se queria ver antes de pasar por el login", async () => {
    const user = userEvent.setup();
    const iniciarSesion = vi.fn().mockResolvedValue({ rol: "proveedor" });

    montar({ iniciarSesion, desde: "/carrito" });
    await llenar(user, "contacto@empresa.cl", "Clave1234");
    await user.click(boton());

    expect(await screen.findByText("pagina del carrito")).toBeInTheDocument();
  });

  it("muestra el mensaje del backend cuando las credenciales son incorrectas", async () => {
    const user = userEvent.setup();
    const iniciarSesion = vi.fn().mockRejectedValue(new Error("Correo o contrasena incorrectos."));

    montar({ iniciarSesion });
    await llenar(user, "admin@comprasegura.cl", "mala");
    await user.click(boton());

    expect(await screen.findByText("Correo o contrasena incorrectos.")).toBeInTheDocument();
    expect(screen.queryByText("pagina de inicio")).not.toBeInTheDocument();
  });

  it("si ya hay sesion redirige sin mostrar el formulario", () => {
    montar({ usuario: { correo: "a@b.cl", rol: "proveedor" } });

    expect(screen.getByText("pagina de inicio")).toBeInTheDocument();
  });
});
