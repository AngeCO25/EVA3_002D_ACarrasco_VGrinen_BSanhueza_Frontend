import { Alert, Container, Spinner } from "react-bootstrap";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useSesion } from "../datos/sesionContext";
import { esAdmin } from "../datos/sesion";

// Protege una ruta: sin sesion lleva al login; con soloAdmin tambien exige ser administrador.
// Esto cubre el caso de escribir la URL a mano; el backend igual valida cada peticion.
export default function RutaProtegida({ soloAdmin = false, children }) {
  const { usuario, cargando } = useSesion();
  const ubicacion = useLocation();

  if (cargando) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando sesion...</span>
        </Spinner>
      </Container>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  }

  if (soloAdmin && !esAdmin(usuario)) {
    return (
      <Container>
        <Alert variant="danger">No tiene permiso para ver esta pagina.</Alert>
        <Link to="/" className="btn btn-warning">Volver al catalogo</Link>
      </Container>
    );
  }

  return children;
}
