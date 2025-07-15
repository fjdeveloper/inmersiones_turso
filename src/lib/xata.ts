import { XataClient } from '@/xata';

const xata = new XataClient({
  apiKey: import.meta.env.XATA_API_KEY,
  branch: import.meta.env.XATA_BRANCH,
});

export const XataDb = xata.db;

// Tabla Pedidos
export const getLibro = async (userId: string | undefined) => {
  return await XataDb.Libros.select(['xata_id', 'titulo']).getAll();
};
