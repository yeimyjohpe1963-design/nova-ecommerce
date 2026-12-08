import { useComparador } from './useComparador';

export default function BarraComparador({
  vistaActiva = false,
  onAbrirComparador,
  children= null
}) {
  const { cantidad, limite, avisoLimite } = useComparador();

  return (
    <>
      <section className="comparador-barra" aria-label="Acceso al comparador">
        <div className="comparador-barra__interior">
          <button
            type="button"
            className={`comparador-barra__enlace ${
              vistaActiva ? 'comparador-barra__enlace--activo' : ''
            }`}
            onClick={onAbrirComparador}
            aria-current={vistaActiva ? 'page' : undefined}
          >
            Comparador ({cantidad}/{limite})
          </button>
          {children}
        </div>
      </section>

      {avisoLimite && (
        <div className="comparador-aviso" role="status">
          <p>{avisoLimite}</p>
        </div>
      )}
    </>
  );
}
