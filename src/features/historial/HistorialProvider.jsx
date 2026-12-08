import { useState, useCallback } from "react";
import { HistorialContext } from "./HistorialContext";

export function HistorialProvider({ children }) {
  const [historial, setHistorial] = useState([]);

  const registrarVisita = useCallback((producto) => {
    if (!producto?.id) return;

    setHistorial((prev) => {
      const sinDuplicado = prev.filter((item) => item.id !== producto.id);
      return [producto, ...sinDuplicado].slice(0, 6);
    });
  }, []);

  const limpiarHistorial = useCallback(() => {
    setHistorial([]);
  }, []);

  return (
    <HistorialContext.Provider value={{ historial, registrarVisita, limpiarHistorial }}>
      {children}
    </HistorialContext.Provider>
  );
}