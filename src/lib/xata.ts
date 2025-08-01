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
export const insertInmersion = async (data: {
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

// Función para obtener una inmersión específica por ID y usuario
export const getInmersionById = async (inmersionId: string, userId: string) => {
  return await XataDb.Libros.filter({
    id: inmersionId,
    userid: userId,
  }).getFirst();
};

// Función para verificar si existe una inmersión con el mismo número (excluyendo una específica)
export const verificarNumeroInmersionDuplicado = async (
  numero: number,
  userId: string,
  excluirId?: string
) => {
  const filtros: any = {
    numero,
    userid: userId,
    $not: excluirId ? { xata_id: excluirId } : undefined,
  };

  return await XataDb.Libros.filter(filtros).getFirst();
};

// Función para actualizar una inmersión
export const updateInmersion = async (
  inmersionId: string,
  data: {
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
  }
) => {
  return await XataDb.Libros.update(inmersionId, data);
};

// Función para obtener una inmersión por número de inmersión y usuario
export const getInmersionByNumero = async (numero: number, userId: string) => {
  const inmersion = await XataDb.Libros.select([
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
    .filter({
      numero: numero,
      userid: userId,
    })
    .getFirst();

  console.log('getInmersionByNumero:', inmersion);
  return inmersion;
};

// Función para eliminar una inmersión
export const deleteInmersion = async (inmersionId: string, userId: string) => {
  // Primero verificar que la inmersión existe y pertenece al usuario
  const inmersion = await XataDb.Libros.filter({
    id: inmersionId,
    userid: userId,
  }).getFirst();

  if (!inmersion) {
    throw new Error(
      'Inmersión no encontrada o no tienes permisos para eliminarla'
    );
  }

  // Eliminar la inmersión
  return await XataDb.Libros.delete(inmersionId);
};
