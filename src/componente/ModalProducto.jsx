import { useState } from "react";
import { Modal, Form, Button, Alert } from "react-bootstrap";
import { validarRut } from "../datos/validaciones";

const vacio = { nombre: "", categoria: "", precio: "", stock: "", imagen: "", rut: "" };

// Mismas reglas que el backend (ProductoRequest). El backend las repite igual.
function validar(v) {
  const errores = {};
  const nombre = v.nombre.trim();
  if (nombre === "") errores.nombre = "Ingrese el nombre.";
  else if (nombre.length < 2 || nombre.length > 150) errores.nombre = "Debe tener entre 2 y 150 caracteres.";

  if (v.categoria === "") errores.categoria = "Seleccione una categoria.";

  const precio = Number(v.precio);
  if (v.precio === "") errores.precio = "Ingrese el precio.";
  else if (!Number.isInteger(precio) || precio < 1) errores.precio = "El precio debe ser un entero mayor a 0.";
  else if (precio > 100000000) errores.precio = "El precio es demasiado alto.";

  const stock = Number(v.stock);
  if (v.stock === "") errores.stock = "Ingrese el stock.";
  else if (!Number.isInteger(stock) || stock < 0) errores.stock = "El stock no puede ser negativo.";
  else if (stock > 10000000) errores.stock = "El stock es demasiado alto.";

  if (v.imagen.length > 255) errores.imagen = "No puede superar los 255 caracteres.";

  const errorRut = validarRut(v.rut);
  if (errorRut) errores.rut = errorRut;

  return errores;
}

// producto = null crea uno nuevo; con producto edita ese. alGuardar(datos) debe devolver una promesa.
export default function ModalProducto({ producto, categorias, proveedores = [], alGuardar, alCerrar }) {
  const [valores, setValores] = useState(
    producto
      ? {
          nombre: producto.nombre,
          categoria: producto.categoria,
          precio: String(producto.precio),
          stock: String(producto.stock),
          imagen: producto.imagen ?? "",
          rut: producto.rut
        }
      : vacio
  );
  const [errorServidor, setErrorServidor] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [guardando, setGuardando] = useState(false);

  const errores = validar(valores);
  const hayErrores = Object.keys(errores).length > 0;
  const errorDe = (campo) => errorServidor[campo] ?? (valores[campo] !== vacio[campo] || producto ? errores[campo] : undefined);

  const cambiar = (e) => {
    const { name, value } = e.target;
    setValores((previos) => ({ ...previos, [name]: value }));
    setErrorServidor((previos) => ({ ...previos, [name]: undefined }));
  };

  const control = (campo) => ({
    name: campo,
    value: valores[campo],
    onChange: cambiar,
    isInvalid: Boolean(errorDe(campo))
  });

  const enviar = async (e) => {
    e.preventDefault();
    setErrorGeneral("");
    setGuardando(true);
    try {
      await alGuardar({
        nombre: valores.nombre.trim(),
        categoria: valores.categoria,
        precio: Number(valores.precio),
        stock: Number(valores.stock),
        imagen: valores.imagen.trim(),
        rut: valores.rut.trim().toUpperCase()
      });
    } catch (err) {
      // 400 con { errores: { campo: "texto" } }: cada mensaje va bajo su campo
      if (err.errores) setErrorServidor(err.errores);
      setErrorGeneral(err.message);
      setGuardando(false);
    }
  };

  return (
    <Modal show onHide={alCerrar} backdrop="static">
      <Form noValidate onSubmit={enviar}>
        <Modal.Header closeButton>
          <Modal.Title as="h2" className="h5">
            {producto ? "Editar producto " + producto.codigo : "Nuevo producto"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="text-start">
          {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

          <Form.Group className="mb-3" controlId="producto-nombre">
            <Form.Label>Nombre</Form.Label>
            <Form.Control type="text" maxLength={150} {...control("nombre")} />
            <Form.Control.Feedback type="invalid">{errorDe("nombre")}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="producto-categoria">
            <Form.Label>Categoria</Form.Label>
            <Form.Select {...control("categoria")}>
              <option value="">Seleccione una categoria</option>
              {categorias.map((cat) => (
                <option key={cat.codigo} value={cat.codigo}>{cat.nombre}</option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">{errorDe("categoria")}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="producto-precio">
            <Form.Label>Precio</Form.Label>
            <Form.Control type="number" min={1} {...control("precio")} />
            <Form.Control.Feedback type="invalid">{errorDe("precio")}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="producto-stock">
            <Form.Label>Stock</Form.Label>
            <Form.Control type="number" min={0} {...control("stock")} />
            <Form.Control.Feedback type="invalid">{errorDe("stock")}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="producto-rut">
            <Form.Label>RUT del proveedor</Form.Label>
            <Form.Control type="text" maxLength={9} autoComplete="off" list="lista-proveedores" {...control("rut")} />
            <datalist id="lista-proveedores">
              {proveedores.map((p) => (
                <option key={p.rut} value={p.rut}>{p.nombre}</option>
              ))}
            </datalist>
            <Form.Text muted className="d-block">Sin puntos ni guion. Ejemplo: 761234560</Form.Text>
            <Form.Control.Feedback type="invalid">{errorDe("rut")}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-1" controlId="producto-imagen">
            <Form.Label>Imagen (opcional)</Form.Label>
            <Form.Control type="text" maxLength={255} {...control("imagen")} />
            <Form.Text muted className="d-block">Ruta de la imagen. Ejemplo: /img/prod-cemento.jpg</Form.Text>
            <Form.Control.Feedback type="invalid">{errorDe("imagen")}</Form.Control.Feedback>
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={alCerrar} disabled={guardando}>
            Cancelar
          </Button>
          <Button type="submit" variant="warning" disabled={hayErrores || guardando}>
            {guardando ? "Guardando..." : "Guardar"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
