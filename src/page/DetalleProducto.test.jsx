import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import DetalleProducto from "./DetalleProducto";
import { buscarProducto } from "../datos/api";
import { formatearPrecio } from "../datos/formato";

// Los datos vienen del backend: se reemplaza api.js por un mock
vi.mock("../datos/api", () => ({ buscarProducto: vi.fn() }));

const cemento = {
  codigo: "P001",
  nombre: "Cemento Portland 25 kg",
  categoria: "CAT001",
  nombreCategoria: "Materiales de construccion",
  precio: 6490,
  stock: 120,
  rut: "761234560",
  nombreProveedor: "Maderas del Sur",
  imagen: "/img/prod-cemento.jpg"
};

const error404 = () => Object.assign(new Error("El producto solicitado no existe."), { status: 404 });

// La vista lee el codigo desde la URL, por eso se monta dentro de un router con la ruta real
function montar(codigo, alAgregar = vi.fn()) {
  return render(
    <MemoryRouter initialEntries={["/producto/" + codigo]}>
      <Routes>
        <Route path="/producto/:codigo" element={<DetalleProducto alAgregar={alAgregar} />} />
        <Route path="/login" element={<p>pagina de login</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("DetalleProducto", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    buscarProducto.mockResolvedValue(cemento);
  });

  it("pide el producto al backend con el codigo de la URL y muestra sus datos", async () => {
    montar("P001");

    expect(await screen.findByRole("heading", { name: "Cemento Portland 25 kg" })).toBeInTheDocument();
    expect(buscarProducto).toHaveBeenCalledWith("P001");
    expect(screen.getByText("Materiales de construccion")).toBeInTheDocument();
    expect(screen.getByText("Maderas del Sur")).toBeInTheDocument();
    expect(screen.getByText(formatearPrecio(6490))).toBeInTheDocument();
    expect(screen.getByText(/120 unidades/)).toBeInTheDocument();
    expect(screen.getByAltText("Cemento Portland 25 kg")).toBeInTheDocument();
  });

  it("llama a alAgregar con el codigo y muestra el aviso con enlace al carrito", async () => {
    const user = userEvent.setup();
    const alAgregar = vi.fn().mockResolvedValue();

    montar("P001", alAgregar);
    await user.click(await screen.findByRole("button", { name: /agregar al carrito/i }));

    expect(alAgregar).toHaveBeenCalledWith("P001");
    expect(await screen.findByText("Producto agregado al carrito")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ir al carrito/i })).toHaveAttribute("href", "/carrito");
  });

  it("no muestra el aviso antes de agregar", async () => {
    montar("P001");
    await screen.findByRole("heading", { name: "Cemento Portland 25 kg" });

    expect(screen.queryByText("Producto agregado al carrito")).not.toBeInTheDocument();
  });

  it("ofrece volver al catalogo", async () => {
    montar("P001");

    expect(await screen.findByRole("link", { name: /volver al catalogo/i })).toHaveAttribute("href", "/");
  });

  it("avisa cuando el producto no existe", async () => {
    buscarProducto.mockRejectedValue(error404());

    montar("NOEXISTE");

    expect(await screen.findByText("El producto solicitado no existe.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /agregar al carrito/i })).not.toBeInTheDocument();
  });

  it("muestra el mensaje del servidor cuando falla la conexion", async () => {
    buscarProducto.mockRejectedValue(Object.assign(new Error("Error al comunicarse con el servidor."), { status: 500 }));

    montar("P001");

    expect(await screen.findByText("Error al comunicarse con el servidor.")).toBeInTheDocument();
  });

  it("deshabilita el boton cuando el producto no tiene stock", async () => {
    buscarProducto.mockResolvedValue({ ...cemento, codigo: "P010", stock: 0 });

    montar("P010");

    expect(await screen.findByText("Sin stock disponible")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /agregar al carrito/i })).toBeDisabled();
  });

  it("lleva al login si agregar responde 401 (sin sesion)", async () => {
    const user = userEvent.setup();
    const alAgregar = vi.fn().mockRejectedValue(Object.assign(new Error("Inicie sesion"), { status: 401 }));

    montar("P001", alAgregar);
    await user.click(await screen.findByRole("button", { name: /agregar al carrito/i }));

    expect(await screen.findByText("pagina de login")).toBeInTheDocument();
  });

  it("muestra el error cuando no se puede agregar (por ejemplo, sin stock suficiente)", async () => {
    const user = userEvent.setup();
    const alAgregar = vi.fn().mockRejectedValue(Object.assign(new Error("No hay stock suficiente."), { status: 409 }));

    montar("P001", alAgregar);
    await user.click(await screen.findByRole("button", { name: /agregar al carrito/i }));

    expect(await screen.findByText("No hay stock suficiente.")).toBeInTheDocument();
    expect(screen.queryByText("Producto agregado al carrito")).not.toBeInTheDocument();
  });
});
