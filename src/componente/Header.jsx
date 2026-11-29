import { Navbar, Nav, Container, Badge, Button } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useSesion } from "../datos/sesionContext";
import { esAdmin } from "../datos/sesion";

export default function Header({ totalCarrito }) {
  const { usuario, cerrar } = useSesion();
  const navegar = useNavigate();

  const salir = () => {
    cerrar();
    navegar("/");
  };

  return (
    <Navbar expand="lg" bg="dark" variant="dark" className="mb-4">
      <Container>
        <Navbar.Brand as={Link} to="/">CompraSegura</Navbar.Brand>
        <Navbar.Toggle aria-controls="menu-principal" />
        <Navbar.Collapse id="menu-principal">
          <Nav className="ms-auto align-items-lg-center">
            <Nav.Link as={Link} to="/">Catalogo</Nav.Link>
            {/* Solo el administrador ve el menu de Administracion */}
            {esAdmin(usuario) && (
              <Nav.Link as={Link} to="/administracion">Administracion</Nav.Link>
            )}
            {!usuario && <Nav.Link as={Link} to="/registro">Registro</Nav.Link>}
            <Nav.Link as={Link} to="/carrito">
              Carrito <Badge bg="warning" text="dark">{totalCarrito}</Badge>
            </Nav.Link>
            {usuario ? (
              <>
                <Navbar.Text className="ms-lg-3 me-2">{usuario.nombre ?? usuario.correo}</Navbar.Text>
                <Button variant="outline-light" size="sm" onClick={salir}>
                  Cerrar sesion
                </Button>
              </>
            ) : (
              <Nav.Link as={Link} to="/login">Iniciar sesion</Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
