import { useEffect, useState } from "react";
import { Container, Table, Button, Form, Alert, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import { leerCarrito, cambiarCantidad, quitarDelCarrito, pagar } from "../datos/api";
import { formatearPrecio } from "../datos/formato";
import { useSesion } from "../datos/sesionContext";

const vacio = { items: [], cantidadTotal: 0, total: 0 };

// alCambiar recibe la cantidad total de unidades para actualizar el contador del Header
export default function Carrito({ alCambiar }) {
  const [carrito, setCarrito] = useState(vacio);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const { expirarSesion } = useSesion();

  const mostrar = (datos) => {
    setCarrito(datos);
    alCambiar(datos.cantidadTotal);
  };

  // Si la sesion deja de ser valida, la ruta protegida lleva sola al login al borrar la sesion
  const fallo = (e) => {
    if (e.status === 401) {
      expirarSesion();
      return;
    }
    setAviso("");
    setError(e.message);
  };

  useEffect(() => {
    let activo = true;
    leerCarrito()
      .then((datos) => activo && setCarrito(datos))
      .catch((e) => activo && fallo(e))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const modificar = async (item, valor) => {
    // La cantidad nunca baja de 1 ni supera el stock disponible
    const cantidad = Math.min(Math.max(Number(valor) || 1, 1), item.stock);
    try {
      setError("");
      mostrar(await cambiarCantidad(item.codigo, cantidad));
    } catch (e) {
      fallo(e);
    }
  };

  const quitar = async (codigo) => {
    try {
      setError("");
      mostrar(await quitarDelCarrito(codigo));
    } catch (e) {
      fallo(e);
    }
  };

  const confirmarPago = async () => {
    try {
      setError("");
      // El backend crea el pedido, descuenta el stock y vacia el carrito
      await pagar();
      mostrar(vacio);
      setAviso("Compra realizada. Su solicitud fue enviada a los proveedores.");
    } catch (e) {
      fallo(e);
    }
  };

  if (cargando) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando carrito...</span>
        </Spinner>
      </Container>
    );
  }

  if (carrito.items.length === 0) {
    return (
      <Container>
        <h1 className="h3 mb-3">Carrito de compras</h1>
        {aviso && <Alert variant="success">{aviso}</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}
        <p>No hay productos en el carrito.</p>
        <Link to="/" className="btn btn-warning">Ir al catalogo</Link>
      </Container>
    );
  }

  return (
    <Container>
      <h1 className="h3 mb-3">Carrito de compras</h1>

      {error && <Alert variant="danger">{error}</Alert>}

      <Table responsive bordered>
        <thead>
          <tr>
            <th>Producto</th>
            <th>Precio</th>
            <th>Cantidad</th>
            <th>Subtotal</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {carrito.items.map((item) => (
            <tr key={item.codigo}>
              <td>{item.nombre}</td>
              <td>{formatearPrecio(item.precio)}</td>
              <td>
                <Form.Control
                  type="number"
                  aria-label={"Cantidad de " + item.nombre}
                  value={item.cantidad}
                  min={1}
                  max={item.stock}
                  style={{ width: "90px" }}
                  onChange={(e) => modificar(item, e.target.value)}
                />
              </td>
              <td>{formatearPrecio(item.subtotal)}</td>
              <td>
                <Button
                  variant="outline-danger"
                  size="sm"
                  onClick={() => quitar(item.codigo)}
                >
                  Quitar
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <div className="d-flex justify-content-between align-items-center">
        <h2 className="h5">Total: {formatearPrecio(carrito.total)}</h2>
        <Button variant="warning" onClick={confirmarPago}>Pagar</Button>
      </div>
    </Container>
  );
}
