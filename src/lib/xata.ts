import { XataClient } from '@/xata';

const xata = new XataClient({
  apiKey: import.meta.env.XATA_API_KEY,
  branch: import.meta.env.XATA_BRANCH,
});

export const XataDb = xata.db;

// Tabla Pedidos
export const getLibro = async (userId: string | undefined) => {
  return await XataDb.Libros.select([
    'xata_id',
    'titulo',
    'fecha',
    'profundidad',
    'duracion',
    'notas',
  ])
    .sort('fecha', 'desc')
    .getAll();
};

// inssert inmersion
export const insertLibro = async (data: {
  titulo: string;
  fecha: Date;
  profundidad: number;
  duracion: number;
  notas?: string | undefined;
}) => {
  return await XataDb.Libros.create({
    xata_id: crypto.randomUUID(),
    ...data,
  });
};
