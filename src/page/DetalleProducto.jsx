import { useEffect, useState } from "react";
import { Container, Row, Col, Button, Alert, Spinner } from "react-bootstrap";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { buscarProducto } from "../datos/api";
import { formatearPrecio } from "../datos/formato";

export default function DetalleProducto({ alAgregar }) {
  // El codigo del producto viene en la URL: /producto/:codigo
  const { codigo } = useParams();
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const navegar = useNavigate();
  const ubicacion = useLocation();

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError("");
    buscarProducto(codigo)
      .then((dato) => activo && setProducto(dato))
      .catch((e) => {
        if (!activo) return;
        setProducto(null);
        // 404: el codigo de la URL no corresponde a ningun producto
        setError(e.status === 404 ? "El producto solicitado no existe." : e.message);
      })
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [codigo]);

  if (cargando) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando producto...</span>
        </Spinner>
      </Container>
    );
  }

  if (!producto) {
    return (
      <Container>
        <Alert variant="warning">{error || "El producto solicitado no existe."}</Alert>
        <Link to="/" className="btn btn-warning">Volver al catalogo</Link>
      </Container>
    );
  }

  const sinStock = producto.stock < 1;

  const agregar = async () => {
    try {
      await alAgregar(producto.codigo);
      setError("");
      setAviso("Producto agregado al carrito");
    } catch (e) {
      if (e.status === 401) {
        navegar("/login", { state: { desde: ubicacion.pathname } });
        return;
      }
      setAviso("");
      setError(e.message);
    }
  };

  return (
    <Container>
      <Link to="/" className="btn btn-outline-secondary btn-sm mb-3">
        &larr; Volver al catalogo
      </Link>

      <Row>
        <Col xs={12} md={5} className="mb-4">
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="img-fluid rounded border"
          />
        </Col>

        <Col xs={12} md={7} className="text-start">
          <small className="text-muted">{producto.nombreCategoria}</small>
          <h1 className="h3">{producto.nombre}</h1>

          <p className="mb-1">
            Proveedor: <strong>{producto.nombreProveedor}</strong>
          </p>
          <p className="mb-3 text-muted">Codigo: {producto.codigo}</p>

          <p className="fs-3 fw-bold">{formatearPrecio(producto.precio)}</p>

          <p>
            {sinStock
              ? "Sin stock disponible"
              : "Stock disponible: " + producto.stock + " unidades"}
          </p>

          {aviso && (
            <Alert variant="success">
              {aviso}{" "}
              <Link to="/carrito" className="alert-link">Ir al carrito</Link>
            </Alert>
          )}
          {error && <Alert variant="danger">{error}</Alert>}

          <Button variant="warning" disabled={sinStock} onClick={agregar}>
            Agregar al carrito
          </Button>
        </Col>
      </Row>
    </Container>
  );
}
