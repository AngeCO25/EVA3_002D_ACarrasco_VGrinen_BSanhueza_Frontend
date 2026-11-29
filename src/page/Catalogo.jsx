import { useEffect, useState } from "react";
import { Container, Row, Col, Alert, Spinner } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";
import FiltroCategoria from "../componente/FiltroCategoria";
import TarjetaProducto from "../componente/TarjetaProducto";
import { listarCategorias, listarProductos } from "../datos/api";

export default function Catalogo({ alAgregar }) {
  const [categoria, setCategoria] = useState("");
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const navegar = useNavigate();
  const ubicacion = useLocation();

  // Las categorias se piden una sola vez
  useEffect(() => {
    listarCategorias().then(setCategorias).catch(() => setCategorias([]));
  }, []);

  // Los productos se vuelven a pedir cada vez que cambia el filtro
  useEffect(() => {
    let activo = true;
    setCargando(true);
    listarProductos(categoria)
      .then((lista) => {
        if (!activo) return;
        setProductos(lista);
        setError("");
      })
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [categoria]);

  const agregar = async (codigo) => {
    try {
      await alAgregar(codigo);
      setError("");
      setAviso("Producto agregado al carrito");
    } catch (e) {
      // Sin sesion (o sesion invalida) se lleva al login y luego se vuelve aqui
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
      <h1 className="h3 mb-3">Catalogo de productos</h1>

      <FiltroCategoria valor={categoria} alCambiar={setCategoria} categorias={categorias} />

      {aviso && <Alert variant="success">{aviso}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {cargando ? (
        <div className="text-center py-4">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando productos...</span>
          </Spinner>
        </div>
      ) : (
        <>
          <p className="text-muted">{productos.length} productos disponibles</p>

          <Row>
            {productos.map((producto) => (
              <Col xs={12} md={6} lg={3} key={producto.codigo} className="mb-4">
                <TarjetaProducto producto={producto} alAgregar={agregar} />
              </Col>
            ))}
          </Row>
        </>
      )}
    </Container>
  );
}
