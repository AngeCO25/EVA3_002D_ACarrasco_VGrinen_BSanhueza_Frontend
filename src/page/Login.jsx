import { useState } from "react";
import { Container, Card, Form, Button, Alert } from "react-bootstrap";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useSesion } from "../datos/sesionContext";

export default function Login() {
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const { usuario, iniciarSesion } = useSesion();
  const navegar = useNavigate();
  const ubicacion = useLocation();

  // Despues de entrar se vuelve a la pagina que se queria ver (o al catalogo)
  const destino = ubicacion.state?.desde ?? "/";

  if (usuario) return <Navigate to={destino} replace />;

  const enviar = async (e) => {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      await iniciarSesion(correo.trim(), clave);
      navegar(destino, { replace: true });
    } catch (err) {
      // El backend informa credenciales malas, cuenta pendiente o rechazada
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <Container className="text-start" style={{ maxWidth: 480 }}>
      <Card className="mb-4">
        <Card.Header as="h1" className="h5">Iniciar sesion</Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          <Form noValidate onSubmit={enviar}>
            <Form.Group className="mb-3" controlId="correo">
              <Form.Label>Correo</Form.Label>
              <Form.Control
                type="email"
                autoComplete="username"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="clave">
              <Form.Label>Contrasena</Form.Label>
              <Form.Control
                type="password"
                autoComplete="current-password"
                value={clave}
                onChange={(e) => setClave(e.target.value)}
              />
            </Form.Group>

            <Button
              type="submit"
              variant="warning"
              className="w-100"
              disabled={enviando || correo.trim() === "" || clave === ""}
            >
              {enviando ? "Ingresando..." : "Ingresar"}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}
