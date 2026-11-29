import { describe, it, expect } from "vitest";
import {
  decodificarToken,
  tokenVencido,
  normalizarRol,
  normalizarUsuario,
  esAdmin
} from "./sesion";

// Arma un JWT de mentira (la firma no se valida en el frontend)
const crearToken = (payload) => "cabecera." + btoa(JSON.stringify(payload)) + ".firma";
const enUnaHora = () => Math.floor(Date.now() / 1000) + 3600;

describe("sesion", () => {
  it("decodifica el contenido del token", () => {
    const payload = { sub: "1", rol: "ADMIN", correo: "admin@comprasegura.cl" };

    expect(decodificarToken(crearToken(payload))).toEqual(payload);
  });

  it("devuelve null si el token no es valido", () => {
    expect(decodificarToken("basura")).toBeNull();
    expect(decodificarToken("a.b.c")).toBeNull();
  });

  it("detecta si el token vencio", () => {
    expect(tokenVencido({ exp: enUnaHora() })).toBe(false);
    expect(tokenVencido({ exp: 1000 })).toBe(true);
    expect(tokenVencido(null)).toBe(true);
  });

  it("normaliza el rol venga como ADMIN o como administrador", () => {
    expect(normalizarRol("ADMIN")).toBe("admin");
    expect(normalizarRol("administrador")).toBe("admin");
    expect(normalizarRol("PROVEEDOR")).toBe("proveedor");
    expect(normalizarRol("analista")).toBe("analista");
    expect(normalizarRol(undefined)).toBe("");
  });

  it("arma el usuario desde la respuesta del backend o desde el token", () => {
    expect(normalizarUsuario({ correo: "a@b.cl", rol: "PROVEEDOR" })).toMatchObject({
      correo: "a@b.cl",
      rol: "proveedor"
    });
    expect(normalizarUsuario({ sub: "x@y.cl", perfil: "administrador" })).toMatchObject({
      correo: "x@y.cl",
      rol: "admin"
    });
    expect(normalizarUsuario(null)).toBeNull();
  });

  it("solo el administrador es admin", () => {
    expect(esAdmin({ rol: "admin" })).toBe(true);
    expect(esAdmin({ rol: "proveedor" })).toBe(false);
    expect(esAdmin({ rol: "analista" })).toBe(false);
    expect(esAdmin(null)).toBe(false);
  });
});
