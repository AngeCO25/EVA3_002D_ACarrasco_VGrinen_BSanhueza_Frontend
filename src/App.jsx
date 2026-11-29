import "bootstrap/dist/css/bootstrap.min.css";
import { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./componente/Header";
import ProveedorSesion from "./componente/ProveedorSesion";
import RutaProtegida from "./componente/RutaProtegida";
import Catalogo from "./page/Catalogo";
import DetalleProducto from "./page/DetalleProducto";
import Carrito from "./page/Carrito";
import Registro from "./page/Registro";
import Login from "./page/Login";
import Administracion from "./page/Administracion";
import { agregarAlCarrito, leerCarrito } from "./datos/api";
import { useSesion } from "./datos/sesionContext";

function Aplicacion() {
  const { usuario, expirarSesion } = useSesion();
  const [total, setTotal] = useState(0);

  // El contador del Header sale de la cantidadTotal del carrito del backend (solo con sesion)
  useEffect(() => {
    if (!usuario) {
      setTotal(0);
      return undefined;
    }
    let activo = true;
    leerCarrito()
      .then((carrito) => activo && setTotal(carrito.cantidadTotal))
      .catch(() => activo && setTotal(0));
    return () => {
      activo = false;
    };
  }, [usuario]);

  // Las paginas atrapan el error: con status 401 llevan al login
  const agregar = useCallback(
    async (codigo) => {
      if (!usuario) {
        const sinSesion = new Error("Inicie sesion para agregar productos al carrito.");
        sinSesion.status = 401;
        throw sinSesion;
      }
      try {
        const carrito = await agregarAlCarrito(codigo);
        setTotal(carrito.cantidadTotal);
      } catch (e) {
        if (e.status === 401) expirarSesion();
        throw e;
      }
    },
    [usuario, expirarSesion]
  );

  return (
    <>
      <Header totalCarrito={total} />
      <Routes>
        <Route path="/" element={<Catalogo alAgregar={agregar} />} />
        <Route path="/producto/:codigo" element={<DetalleProducto alAgregar={agregar} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route
          path="/carrito"
          element={
            <RutaProtegida>
              <Carrito alCambiar={setTotal} />
            </RutaProtegida>
          }
        />
        <Route
          path="/administracion"
          element={
            <RutaProtegida soloAdmin>
              <Administracion />
            </RutaProtegida>
          }
        />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ProveedorSesion>
        <Aplicacion />
      </ProveedorSesion>
    </BrowserRouter>
  );
}
