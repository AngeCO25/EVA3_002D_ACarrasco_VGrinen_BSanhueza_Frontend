import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  getUsuario,
  login,
  cerrarSesion,
  usuarioActual,
  listarProductos,
  buscarProducto,
  agregarAlCarrito,
  cambiarCantidad,
  crearProducto,
  eliminarProducto,
  registrarProveedor
} from "./api";

const fetchMock = vi.fn();

// Imita la respuesta de fetch: solo lo que usa api.js
const respuesta = (estado, cuerpo) => ({
  ok: estado >= 200 && estado < 300,
  status: estado,
  json: async () => {
    if (cuerpo === undefined) throw new Error("sin cuerpo");
    return cuerpo;
  }
});

describe("api", () => {
  beforeEach(() => {
    localStorage.clear();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("login guarda el token y el usuario y devuelve el usuario", async () => {
    const usuario = { id: 1, correo: "admin@comprasegura.cl", rol: "ADMIN" };
    fetchMock.mockResolvedValue(respuesta(200, { token: "abc", tipo: "Bearer", expiraEn: 7200, usuario }));

    const resultado = await login("admin@comprasegura.cl", "clave");

    expect(resultado).toEqual(usuario);
    expect(getUsuario()).toEqual(usuario);
    expect(localStorage.getItem("token")).toBe("abc");
    const [url, opciones] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/auth/login");
    expect(opciones.method).toBe("POST");
    expect(JSON.parse(opciones.body)).toEqual({ correo: "admin@comprasegura.cl", clave: "clave" });
  });

  it("cerrarSesion borra al usuario guardado", () => {
    localStorage.setItem("usuario", JSON.stringify({ id: 1 }));
    cerrarSesion();

    expect(getUsuario()).toBeNull();
  });

  it("envia el token en la cabecera Authorization", async () => {
    localStorage.setItem("token", "abc123");
    localStorage.setItem("usuario", JSON.stringify({ id: 7, correo: "a@b.cl" }));
    fetchMock.mockResolvedValue(respuesta(200, { correo: "a@b.cl" }));

    await usuarioActual();

    const [url, opciones] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/auth/me");
    expect(opciones.headers.Authorization).toBe("Bearer abc123");
    expect(opciones.headers["X-Usuario-Id"]).toBeUndefined();
  });

  it("no envia Authorization si no hay sesion", async () => {
    fetchMock.mockResolvedValue(respuesta(200, []));

    await listarProductos();

    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("registra un proveedor con POST", async () => {
    fetchMock.mockResolvedValue(respuesta(201, { mensaje: "ok" }));

    await registrarProveedor({ rut: "1000005K" });

    const [url, opciones] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/auth/registro-proveedor");
    expect(opciones.method).toBe("POST");
    expect(JSON.parse(opciones.body)).toEqual({ rut: "1000005K" });
  });

  it("filtra los productos por categoria en la URL", async () => {
    fetchMock.mockResolvedValue(respuesta(200, []));

    await listarProductos("CAT001");

    expect(fetchMock.mock.calls[0][0]).toBe("/api/productos?categoria=CAT001");
  });

  it("pide un producto por su codigo", async () => {
    fetchMock.mockResolvedValue(respuesta(200, { codigo: "P001" }));

    expect(await buscarProducto("P001")).toEqual({ codigo: "P001" });
    expect(fetchMock.mock.calls[0][0]).toBe("/api/productos/P001");
  });

  it("agrega al carrito y cambia cantidades con el cuerpo esperado", async () => {
    fetchMock.mockResolvedValue(respuesta(200, { items: [], cantidadTotal: 0, total: 0 }));

    await agregarAlCarrito("P001");
    await cambiarCantidad("P001", "3");

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ codigo: "P001" });
    expect(fetchMock.mock.calls[1][1].method).toBe("PUT");
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ cantidad: 3 });
  });

  it("crea un producto con POST", async () => {
    fetchMock.mockResolvedValue(respuesta(201, { codigo: "P011" }));

    await crearProducto({ nombre: "Nuevo" });

    const [url, opciones] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/productos");
    expect(opciones.method).toBe("POST");
    expect(opciones.headers["Content-Type"]).toBe("application/json");
  });

  it("devuelve null cuando la respuesta es 204 (eliminar)", async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 204 });

    expect(await eliminarProducto("P001")).toBeNull();
    expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");
  });

  it("lanza un error con status, mensaje y errores por campo en un 400", async () => {
    fetchMock.mockResolvedValue(
      respuesta(400, { mensaje: "Hay campos con datos invalidos.", errores: { precio: "El precio debe ser mayor a 0." } })
    );

    await expect(crearProducto({})).rejects.toMatchObject({
      status: 400,
      message: "Hay campos con datos invalidos.",
      errores: { precio: "El precio debe ser mayor a 0." }
    });
  });

  it("descarta al usuario guardado cuando el backend responde 401", async () => {
    localStorage.setItem("usuario", JSON.stringify({ id: 9 }));
    fetchMock.mockResolvedValue(respuesta(401, { mensaje: "Debe iniciar sesion." }));

    await expect(usuarioActual()).rejects.toMatchObject({ status: 401 });
    expect(getUsuario()).toBeNull();
  });

  it("un 401 en el login (clave mala) no toca la sesion guardada", async () => {
    localStorage.setItem("usuario", JSON.stringify({ id: 9 }));
    fetchMock.mockResolvedValue(respuesta(401, { mensaje: "Correo o contrasena incorrectos." }));

    await expect(login("a@b.cl", "mala")).rejects.toMatchObject({
      status: 401,
      message: "Correo o contrasena incorrectos."
    });
    expect(getUsuario()).toEqual({ id: 9 });
  });

  it("getUsuario devuelve null si lo guardado no es JSON valido", () => {
    localStorage.setItem("usuario", "{roto");

    expect(getUsuario()).toBeNull();
  });

  it("usa un mensaje por defecto si el error no trae cuerpo", async () => {
    fetchMock.mockResolvedValue(respuesta(500));

    await expect(listarProductos()).rejects.toMatchObject({
      status: 500,
      message: "Error al comunicarse con el servidor."
    });
  });
});