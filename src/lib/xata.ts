import { XataClient } from '@/xata';

const xata = new XataClient({
  apiKey: import.meta.env.XATA_API_KEY,
  branch: import.meta.env.XATA_BRANCH,
});

export const XataDb = xata.db;

// Tabla Libros
export const getLibro = async (userId: string | undefined) => {
  const userid = userId;
  return await XataDb.Libros.select([
    'xata_id',
    'userid',
    'titulo',
    'fecha',
    'numero',
    'hora_inicio',
    'profundidad',
    'duracion',
    'lugar',
    'municipio',
    'provincia',
    'pais',
    'companeros',
    'tipo',
    'nitrox',
    'desde',
    'visibilidad',
    'corriente',
    'temperatura',
    'primera_parada_metros',
    'primera_parada_minutos',
    'segunda_parada_metros',
    'segunda_parada_minutos',
    'tercera_parada_metros',
    'tercera_parada_minutos',
    'quien_firma',
    'titulo_firma',
    'notas',
  ])
    .filter({ userid })
    .sort('numero', 'desc')
    .getAll();
};

// insert libro
export const insertLibro = async (data: {
  userid: string;
  titulo: string;
  fecha: Date;
  numero: number;
  hora_inicio: string;
  profundidad?: number;
  duracion?: number;
  lugar?: string;
  municipio?: string;
  provincia?: string;
  pais?: string;
  companeros?: string;
  tipo?: string;
  nitrox?: string;
  desde?: string;
  visibilidad?: string;
  corriente?: string;
  temperatura?: number;
  primera_parada_metros?: number;
  primera_parada_minutos?: number;
  segunda_parada_metros?: number;
  segunda_parada_minutos?: number;
  tercera_parada_metros?: number;
  tercera_parada_minutos?: number;
  quien_firma?: string;
  titulo_firma?: string;
  notas?: string;
}) => {
  return await XataDb.Libros.create({
    ...data,
  });
};
