import { Form } from "react-bootstrap";

// Las categorias llegan por props (el Catalogo las pide al backend)
export default function FiltroCategoria({ valor, alCambiar, categorias = [] }) {
  return (
    <Form.Group className="mb-4">
      <Form.Label htmlFor="filtroCategoria">Filtrar por categoria</Form.Label>
      <Form.Select
        id="filtroCategoria"
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
      >
        <option value="">Todas las categorias</option>
        {categorias.map((cat) => (
          <option key={cat.codigo} value={cat.codigo}>
            {cat.nombre}
          </option>
        ))}
      </Form.Select>
    </Form.Group>
  );
}
