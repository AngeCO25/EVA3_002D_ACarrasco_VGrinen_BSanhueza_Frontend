import { describe, it, expect } from "vitest";
import { normalizarRol, normalizarUsuario, esAdmin } from "./sesion";

describe("sesion", () => {
  it("normaliza el rol venga como ADMIN o como administrador", () => {
    expect(normalizarRol("ADMIN")).toBe("admin");
    expect(normalizarRol("administrador")).toBe("admin");
    expect(normalizarRol("PROVEEDOR")).toBe("proveedor");
    expect(normalizarRol("CLIENTE")).toBe("cliente");
    expect(normalizarRol(undefined)).toBe("");
  });

  it("arma el usuario desde la respuesta del backend", () => {
    expect(normalizarUsuario({ id: 3, correo: "a@b.cl", rol: "PROVEEDOR" })).toMatchObject({
      id: 3,
      correo: "a@b.cl",
      rol: "proveedor"
    });
    expect(normalizarUsuario({ correo: "x@y.cl", perfil: "administrador" })).toMatchObject({
      correo: "x@y.cl",
      rol: "admin"
    });
    expect(normalizarUsuario(null)).toBeNull();
  });

  it("solo el administrador es admin", () => {
    expect(esAdmin({ rol: "admin" })).toBe(true);
    expect(esAdmin({ rol: "proveedor" })).toBe(false);
    expect(esAdmin({ rol: "cliente" })).toBe(false);
    expect(esAdmin(null)).toBe(false);
  });
});
