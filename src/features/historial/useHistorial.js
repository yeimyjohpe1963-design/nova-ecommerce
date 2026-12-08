import { useContext } from "react";
import { HistorialContext } from "./HistorialContext";

export function useHistorial() {
  const contexto = useContext(HistorialContext);
  if (!contexto) {
    throw new Error("useHistorial debe usarse dentro de HistorialProvider");
  }
  return contexto;
}