import { useCallback, useEffect, useState } from "react";
import { Container, Table, Button, Alert, Modal, Spinner } from "react-bootstrap";
import ModalProducto from "../componente/ModalProducto";
import {
  listarCategorias,
  listarProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} from "../datos/api";
import { formatearPrecio } from "../datos/formato";
import { useSesion } from "../datos/sesionContext";

// CRUD de productos contra el backend. Solo se llega aqui como administrador (ver RutaProtegida).
export default function Administracion() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  // null = modal cerrado; { producto: null } = crear; { producto } = editar
  const [edicion, setEdicion] = useState(null);
  const [porEliminar, setPorEliminar] = useState(null);
  const { expirarSesion } = useSesion();

  const fallo = useCallback(
    (e) => {
      if (e.status === 401) {
        expirarSesion();
        return;
      }
      setAviso("");
      setError(e.message);
    },
    [expirarSesion]
  );

  const cargar = useCallback(async () => {
    try {
      setProductos(await listarProductos());
      setError("");
    } catch (e) {
      fallo(e);
    } finally {
      setCargando(false);
    }
  }, [fallo]);

  useEffect(() => {
    cargar();
    listarCategorias().then(setCategorias).catch(() => setCategorias([]));
  }, [cargar]);

  // Proveedores conocidos (sirven de sugerencia al crear un producto)
  const proveedores = [
    ...new Map(productos.map((p) => [p.rut, { rut: p.rut, nombre: p.nombreProveedor }])).values()
  ];

  // Si el backend rechaza (400/403) el error vuelve al modal, que lo muestra junto al formulario
  const guardar = async (datos) => {
    const editando = edicion.producto;
    try {
      if (editando) {
        await actualizarProducto(editando.codigo, datos);
      } else {
        await crearProducto(datos);
      }
    } catch (e) {
      if (e.status === 401) fallo(e);
      throw e;
    }
    setEdicion(null);
    setAviso(editando ? "Producto actualizado." : "Producto creado.");
    await cargar();
  };

  const confirmarEliminar = async () => {
    const producto = porEliminar;
    setPorEliminar(null);
    try {
      await eliminarProducto(producto.codigo);
      setError("");
      setAviso("Producto " + producto.codigo + " eliminado.");
      await cargar();
    } catch (e) {
      fallo(e);
    }
  };

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Administracion de productos</h1>
        <Button variant="warning" onClick={() => setEdicion({ producto: null })}>
          Nuevo producto
        </Button>
      </div>

      {aviso && <Alert variant="success" dismissible onClose={() => setAviso("")}>{aviso}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {cargando ? (
        <div className="text-center py-4">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando productos...</span>
          </Spinner>
        </div>
      ) : (
        <Table responsive bordered hover>
          <thead>
            <tr>
              <th>Codigo</th>
              <th>Nombre</th>
              <th>Categoria</th>
              <th>Proveedor</th>
              <th>Precio</th>
              <th>Stock</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.codigo}>
                <td>{p.codigo}</td>
                <td>{p.nombre}</td>
                <td>{p.nombreCategoria}</td>
                <td>{p.nombreProveedor}</td>
                <td>{formatearPrecio(p.precio)}</td>
                <td>{p.stock}</td>
                <td className="text-nowrap">
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    className="me-2"
                    aria-label={"Editar " + p.nombre}
                    onClick={() => setEdicion({ producto: p })}
                  >
                    Editar
                  </Button>
                  <Button
                    variant="outline-danger"
                    size="sm"
                    aria-label={"Eliminar " + p.nombre}
                    onClick={() => setPorEliminar(p)}
                  >
                    Eliminar
                  </Button>
                </td>
              </tr>
            ))}
            {productos.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center text-muted">No hay productos.</td>
              </tr>
            )}
          </tbody>
        </Table>
      )}

      {edicion && (
        <ModalProducto
          producto={edicion.producto}
          categorias={categorias}
          proveedores={proveedores}
          alGuardar={guardar}
          alCerrar={() => setEdicion(null)}
        />
      )}

      <Modal show={Boolean(porEliminar)} onHide={() => setPorEliminar(null)}>
        <Modal.Header closeButton>
          <Modal.Title as="h2" className="h5">Eliminar producto</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Se eliminara <strong>{porEliminar?.nombre}</strong> y se quitara de los carritos que lo tengan.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setPorEliminar(null)}>Cancelar</Button>
          <Button variant="danger" onClick={confirmarEliminar}>Eliminar</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
