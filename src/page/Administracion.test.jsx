import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Administracion from "./Administracion";
import {
  listarCategorias,
  listarProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} from "../datos/api";
import { formatearPrecio } from "../datos/formato";

vi.mock("../datos/api", () => ({
  listarCategorias: vi.fn(),
  listarProductos: vi.fn(),
  crearProducto: vi.fn(),
  actualizarProducto: vi.fn(),
  eliminarProducto: vi.fn()
}));

const categorias = [
  { codigo: "CAT001", nombre: "Materiales de construccion" },
  { codigo: "CAT005", nombre: "Ferreteria" }
];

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

describe("Administracion", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    listarCategorias.mockResolvedValue(categorias);
    listarProductos.mockResolvedValue([cemento]);
  });

  it("lista los productos del backend en una tabla", async () => {
    render(<Administracion />);

    const fila = (await screen.findByText("Cemento Portland 25 kg")).closest("tr");
    expect(within(fila).getByText("P001")).toBeInTheDocument();
    expect(within(fila).getByText("Maderas del Sur")).toBeInTheDocument();
    expect(within(fila).getByText(formatearPrecio(6490))).toBeInTheDocument();
    expect(within(fila).getByText("120")).toBeInTheDocument();
  });

  it("crea un producto y recarga la tabla", async () => {
    const user = userEvent.setup();
    crearProducto.mockResolvedValue({ codigo: "P011" });

    render(<Administracion />);
    await user.click(await screen.findByRole("button", { name: /nuevo producto/i }));

    expect(screen.getByRole("button", { name: "Guardar" })).toBeDisabled();

    await user.type(screen.getByLabelText("Nombre"), "Clavos 2 pulgadas");
    await user.selectOptions(screen.getByLabelText("Categoria"), "CAT005");
    await user.type(screen.getByLabelText("Precio"), "1500");
    await user.type(screen.getByLabelText("Stock"), "10");
    await user.type(screen.getByLabelText("RUT del proveedor"), "705678901");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    expect(crearProducto).toHaveBeenCalledWith({
      nombre: "Clavos 2 pulgadas",
      categoria: "CAT005",
      precio: 1500,
      stock: 10,
      imagen: "",
      rut: "705678901"
    });
    expect(await screen.findByText("Producto creado.")).toBeInTheDocument();
    expect(listarProductos).toHaveBeenCalledTimes(2);
  });

  it("edita un producto con sus datos precargados", async () => {
    const user = userEvent.setup();
    actualizarProducto.mockResolvedValue({ ...cemento, precio: 7000 });

    render(<Administracion />);
    await user.click(await screen.findByRole("button", { name: "Editar Cemento Portland 25 kg" }));

    expect(screen.getByLabelText("Nombre")).toHaveValue("Cemento Portland 25 kg");
    expect(screen.getByLabelText("Categoria")).toHaveValue("CAT001");

    await user.clear(screen.getByLabelText("Precio"));
    await user.type(screen.getByLabelText("Precio"), "7000");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    expect(actualizarProducto).toHaveBeenCalledWith(
      "P001",
      expect.objectContaining({ precio: 7000, stock: 120, rut: "761234560" })
    );
    expect(await screen.findByText("Producto actualizado.")).toBeInTheDocument();
  });

  it("muestra bajo cada campo los errores que devuelve el backend", async () => {
    const user = userEvent.setup();
    crearProducto.mockRejectedValue(
      Object.assign(new Error("Hay campos con datos invalidos."), {
        status: 400,
        errores: { nombre: "Debe tener entre 2 y 150 caracteres." }
      })
    );

    render(<Administracion />);
    await user.click(await screen.findByRole("button", { name: /nuevo producto/i }));
    await user.type(screen.getByLabelText("Nombre"), "Clavos");
    await user.selectOptions(screen.getByLabelText("Categoria"), "CAT005");
    await user.type(screen.getByLabelText("Precio"), "1500");
    await user.type(screen.getByLabelText("Stock"), "10");
    await user.type(screen.getByLabelText("RUT del proveedor"), "705678901");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText("Hay campos con datos invalidos.")).toBeInTheDocument();
    expect(screen.getByText("Debe tener entre 2 y 150 caracteres.")).toBeInTheDocument();
  });

  it("pide confirmacion y elimina el producto", async () => {
    const user = userEvent.setup();
    eliminarProducto.mockResolvedValue(null);

    render(<Administracion />);
    await user.click(await screen.findByRole("button", { name: "Eliminar Cemento Portland 25 kg" }));

    expect(eliminarProducto).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Eliminar" }));

    expect(eliminarProducto).toHaveBeenCalledWith("P001");
    expect(await screen.findByText("Producto P001 eliminado.")).toBeInTheDocument();
    expect(listarProductos).toHaveBeenCalledTimes(2);
  });

  it("no elimina si se cancela la confirmacion", async () => {
    const user = userEvent.setup();

    render(<Administracion />);
    await user.click(await screen.findByRole("button", { name: "Eliminar Cemento Portland 25 kg" }));
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(eliminarProducto).not.toHaveBeenCalled();
  });

  it("muestra el error si el backend no deja listar los productos", async () => {
    listarProductos.mockRejectedValue(new Error("Error al comunicarse con el servidor."));

    render(<Administracion />);

    expect(await screen.findByText("Error al comunicarse con el servidor.")).toBeInTheDocument();
  });
});
