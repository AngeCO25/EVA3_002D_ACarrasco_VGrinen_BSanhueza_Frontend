import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import FiltroCategoria from "./FiltroCategoria";

// Ahora las categorias llegan por props (las entrega el backend)
const categorias = [
  { codigo: "CAT001", nombre: "Materiales de construccion" },
  { codigo: "CAT002", nombre: "Herramientas" },
  { codigo: "CAT003", nombre: "Pinturas" },
  { codigo: "CAT004", nombre: "Materiales electricos" },
  { codigo: "CAT005", nombre: "Ferreteria" }
];

describe("FiltroCategoria", () => {
  it("muestra las cinco categorias mas la opcion de todas", () => {
    render(<FiltroCategoria valor="" alCambiar={vi.fn()} categorias={categorias} />);

    expect(screen.getAllByRole("option")).toHaveLength(6);
  });

  it("muestra solo la opcion de todas mientras no llegan las categorias", () => {
    render(<FiltroCategoria valor="" alCambiar={vi.fn()} />);

    expect(screen.getAllByRole("option")).toHaveLength(1);
  });

  it("llama a alCambiar con la categoria elegida", async () => {
    const user = userEvent.setup();
    const alCambiar = vi.fn();

    render(<FiltroCategoria valor="" alCambiar={alCambiar} categorias={categorias} />);
    await user.selectOptions(screen.getByLabelText(/filtrar por categoria/i), "CAT002");

    expect(alCambiar).toHaveBeenCalledWith("CAT002");
  });
});
