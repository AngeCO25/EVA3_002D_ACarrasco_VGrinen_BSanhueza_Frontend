import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Catalogo from "./Catalogo";
import { listarCategorias, listarProductos } from "../datos/api";

vi.mock("../datos/api", () => ({ listarCategorias: vi.fn(), listarProductos: vi.fn() }));

const categorias = [
  { codigo: "CAT001", nombre: "Materiales de construccion" },
  { codigo: "CAT002", nombre: "Herramientas" }
];

const producto = (codigo, nombre, categoria) => ({
  codigo,
  nombre,
  categoria,
  nombreCategoria: "Categoria",
  precio: 1000,
  stock: 10,
  rut: "761234560",
  nombreProveedor: "Proveedor",
  imagen: "/img/x.jpg"
});

const todos = [
  producto("P001", "Cemento Portland 25 kg", "CAT001"),
  producto("P003", "Taladro percutor 750W", "CAT002")
];

function montar(alAgregar = vi.fn()) {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<Catalogo alAgregar={alAgregar} />} />
        <Route path="/login" element={<p>pagina de login</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Catalogo", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    listarCategorias.mockResolvedValue(categorias);
    listarProductos.mockResolvedValue(todos);
  });

  it("pide los productos al backend y los muestra", async () => {
    montar();

    expect(await screen.findByText("Cemento Portland 25 kg")).toBeInTheDocument();
    expect(screen.getByText("Taladro percutor 750W")).toBeInTheDocument();
    expect(screen.getByText("2 productos disponibles")).toBeInTheDocument();
    expect(listarProductos).toHaveBeenCalledWith("");
  });

  it("carga las categorias del backend en el filtro", async () => {
    montar();

    expect(await screen.findByRole("option", { name: "Herramientas" })).toBeInTheDocument();
  });

  it("vuelve a pedir los productos con la categoria elegida", async () => {
    const user = userEvent.setup();
    listarProductos.mockImplementation((cat) =>
      Promise.resolve(cat ? todos.filter((p) => p.categoria === cat) : todos)
    );

    montar();
    await screen.findByText("Cemento Portland 25 kg");
    await screen.findByRole("option", { name: "Herramientas" });
    await user.selectOptions(screen.getByLabelText(/filtrar por categoria/i), "CAT002");

    expect(await screen.findByText("1 productos disponibles")).toBeInTheDocument();
    expect(listarProductos).toHaveBeenLastCalledWith("CAT002");
    expect(screen.queryByText("Cemento Portland 25 kg")).not.toBeInTheDocument();
  });

  it("muestra el error si el backend no responde", async () => {
    listarProductos.mockRejectedValue(new Error("Error al comunicarse con el servidor."));

    montar();

    expect(await screen.findByText("Error al comunicarse con el servidor.")).toBeInTheDocument();
  });

  it("agrega un producto al carrito y avisa", async () => {
    const user = userEvent.setup();
    const alAgregar = vi.fn().mockResolvedValue();

    montar(alAgregar);
    const botones = await screen.findAllByRole("button", { name: /agregar al carrito/i });
    await user.click(botones[0]);

    expect(alAgregar).toHaveBeenCalledWith("P001");
    expect(await screen.findByText("Producto agregado al carrito")).toBeInTheDocument();
  });

  it("lleva al login si no hay sesion al agregar", async () => {
    const user = userEvent.setup();
    const alAgregar = vi.fn().mockRejectedValue(Object.assign(new Error("Inicie sesion"), { status: 401 }));

    montar(alAgregar);
    const botones = await screen.findAllByRole("button", { name: /agregar al carrito/i });
    await user.click(botones[0]);

    expect(await screen.findByText("pagina de login")).toBeInTheDocument();
  });

  it("muestra el error cuando el backend rechaza agregar", async () => {
    const user = userEvent.setup();
    const alAgregar = vi.fn().mockRejectedValue(Object.assign(new Error("No hay stock suficiente."), { status: 409 }));

    montar(alAgregar);
    const botones = await screen.findAllByRole("button", { name: /agregar al carrito/i });
    await user.click(botones[0]);

    expect(await screen.findByText("No hay stock suficiente.")).toBeInTheDocument();
  });
});
