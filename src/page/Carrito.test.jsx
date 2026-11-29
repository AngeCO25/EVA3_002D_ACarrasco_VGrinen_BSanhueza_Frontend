import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Carrito from "./Carrito";
import { SesionContext } from "../datos/sesionContext";
import { leerCarrito, cambiarCantidad, quitarDelCarrito, pagar } from "../datos/api";
import { formatearPrecio } from "../datos/formato";

vi.mock("../datos/api", () => ({
  leerCarrito: vi.fn(),
  cambiarCantidad: vi.fn(),
  quitarDelCarrito: vi.fn(),
  pagar: vi.fn()
}));

const item = {
  codigo: "P001",
  nombre: "Cemento Portland 25 kg",
  imagen: "/img/prod-cemento.jpg",
  precio: 6490,
  cantidad: 2,
  stock: 120,
  subtotal: 12980
};
const conItem = { items: [item], cantidadTotal: 2, total: 12980 };
const vacio = { items: [], cantidadTotal: 0, total: 0 };

function montar(alCambiar = vi.fn(), expirarSesion = vi.fn()) {
  render(
    <SesionContext.Provider value={{ usuario: { rol: "proveedor" }, cargando: false, expirarSesion }}>
      <MemoryRouter>
        <Carrito alCambiar={alCambiar} />
      </MemoryRouter>
    </SesionContext.Provider>
  );
  return { alCambiar, expirarSesion };
}

describe("Carrito", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    leerCarrito.mockResolvedValue(conItem);
  });

  it("muestra los productos y el total que entrega el backend", async () => {
    montar();

    expect(await screen.findByText("Cemento Portland 25 kg")).toBeInTheDocument();
    expect(screen.getByText(formatearPrecio(6490))).toBeInTheDocument();
    expect(screen.getByLabelText("Cantidad de Cemento Portland 25 kg")).toHaveValue(2);
    expect(screen.getByRole("heading", { name: "Total: " + formatearPrecio(12980) })).toBeInTheDocument();
  });

  it("avisa cuando el carrito esta vacio", async () => {
    leerCarrito.mockResolvedValue(vacio);

    montar();

    expect(await screen.findByText("No hay productos en el carrito.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ir al catalogo/i })).toHaveAttribute("href", "/");
  });

  it("cambia la cantidad en el backend y actualiza el contador", async () => {
    cambiarCantidad.mockResolvedValue({
      items: [{ ...item, cantidad: 3, subtotal: 19470 }],
      cantidadTotal: 3,
      total: 19470
    });

    const { alCambiar } = montar();
    fireEvent.change(await screen.findByLabelText("Cantidad de Cemento Portland 25 kg"), {
      target: { value: "3" }
    });

    expect(cambiarCantidad).toHaveBeenCalledWith("P001", 3);
    expect(await screen.findByRole("heading", { name: "Total: " + formatearPrecio(19470) })).toBeInTheDocument();
    expect(alCambiar).toHaveBeenCalledWith(3);
  });

  it("no permite pedir mas que el stock ni menos de uno", async () => {
    cambiarCantidad.mockResolvedValue(conItem);

    montar();
    const campo = await screen.findByLabelText("Cantidad de Cemento Portland 25 kg");
    fireEvent.change(campo, { target: { value: "999" } });
    fireEvent.change(campo, { target: { value: "0" } });

    expect(cambiarCantidad).toHaveBeenNthCalledWith(1, "P001", 120);
    expect(cambiarCantidad).toHaveBeenNthCalledWith(2, "P001", 1);
  });

  it("quita un producto", async () => {
    const user = userEvent.setup();
    quitarDelCarrito.mockResolvedValue(vacio);

    const { alCambiar } = montar();
    await user.click(await screen.findByRole("button", { name: /quitar/i }));

    expect(quitarDelCarrito).toHaveBeenCalledWith("P001");
    expect(await screen.findByText("No hay productos en el carrito.")).toBeInTheDocument();
    expect(alCambiar).toHaveBeenCalledWith(0);
  });

  it("paga: llama al backend, vacia el carrito y avisa", async () => {
    const user = userEvent.setup();
    pagar.mockResolvedValue({ id: 1, total: 12980, items: [] });

    const { alCambiar } = montar();
    await user.click(await screen.findByRole("button", { name: /pagar/i }));

    expect(pagar).toHaveBeenCalledTimes(1);
    expect(
      await screen.findByText("Compra realizada. Su solicitud fue enviada a los proveedores.")
    ).toBeInTheDocument();
    expect(alCambiar).toHaveBeenCalledWith(0);
  });

  it("muestra el error si el backend rechaza el pago (por ejemplo, stock insuficiente)", async () => {
    const user = userEvent.setup();
    pagar.mockRejectedValue(Object.assign(new Error("No hay stock suficiente."), { status: 409 }));

    montar();
    await user.click(await screen.findByRole("button", { name: /pagar/i }));

    expect(await screen.findByText("No hay stock suficiente.")).toBeInTheDocument();
    expect(screen.getByText("Cemento Portland 25 kg")).toBeInTheDocument();
  });

  it("cierra la sesion si el token vencio (401)", async () => {
    leerCarrito.mockRejectedValue(Object.assign(new Error("Sesion vencida."), { status: 401 }));

    const { expirarSesion } = montar();

    await screen.findByText("No hay productos en el carrito.");
    expect(expirarSesion).toHaveBeenCalledTimes(1);
  });
});
