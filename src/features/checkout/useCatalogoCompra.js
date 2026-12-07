import { useEffect, useState } from 'react';
const categorias = { accesorios: 'mobile-accessories', smartphones: 'smartphones', portatiles: 'laptops', tablets: 'tablets' };
const limit = 6;
export function useCatalogoCompra({ categoria, q, pagina }) {
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState(null);
  const clave = `${categoria}|${q}|${pagina}|${intento}`;
  useEffect(() => {
    const controller = new AbortController();
    async function cargar() {
      try {
        const ruta = categorias[categoria] ? `/products/category/${categorias[categoria]}` : '/products';
        const url = new URL(ruta, import.meta.env.VITE_CHECKOUT_API_URL);
        url.searchParams.set('limit', '0');
        url.searchParams.set('select', 'id,title,price,thumbnail,brand,description,category,rating,stock');
        const r = await fetch(url, { signal: controller.signal });
        if (!r.ok) throw new Error(`No se pudo cargar el catálogo (${r.status}).`);
        const data = await r.json();
        if (!Array.isArray(data.products)) throw new Error('Respuesta de catálogo inválida.');
        const termino = q.toLowerCase();
        const filtrados = data.products.filter(p => `${p.title} ${p.brand ?? ''} ${p.description ?? ''}`.toLowerCase().includes(termino));
        if (!controller.signal.aborted) setResultado({ clave, productos: filtrados.slice((pagina - 1) * limit, pagina * limit), total: filtrados.length, error: null });
      } catch (e) { if (!controller.signal.aborted) setResultado({ clave, productos: [], total: 0, error: e.message }); }
    }
    cargar(); return () => controller.abort();
  }, [categoria, q, pagina, clave]);
  const actual = resultado?.clave === clave ? resultado : null;
  return { productos: actual?.productos ?? [], total: actual?.total ?? 0, cargando: !actual, error: actual?.error ?? null, limit, reintentar: () => setIntento(i => i + 1) };
}
