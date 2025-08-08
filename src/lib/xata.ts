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

// Función para obtener o crear usuario desde datos de Clerk
export const getOrCreateUser = async (userId: string) => {
  try {
    // Verificar si el usuario ya existe en la tabla Usuarios
    const usuarioExistente = await XataDb.Usuarios.filter({
      userid: userId,
    }).getFirst();

    if (usuarioExistente) {
      console.log('Usuario ya existe:', usuarioExistente);
      return usuarioExistente;
    }

    // Si no existe, obtener datos de Clerk
    const response = await fetch(`https://api.clerk.com/v1/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${import.meta.env.CLERK_SECRET_KEY}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Error al obtener datos de Clerk: ${response.status}`);
    }

    const data = await response.json();
    const { first_name, last_name, email_addresses, phone_numbers } = data;
    const email = email_addresses?.[0]?.email_address || '';
    const phone = phone_numbers?.[0]?.phone_number || '';

    // Crear nuevo usuario en la base de datos
    const nuevoUsuario = await XataDb.Usuarios.create({
      userid: userId,
      first_name: first_name || '',
      last_name: last_name || '',
      email,
      phone,
    });

    console.log('Nuevo usuario creado:', nuevoUsuario);
    return nuevoUsuario;
  } catch (error) {
    console.error('Error al obtener o crear usuario:', error);
    throw error;
  }
};

// Función para obtener todos los usuarios excepto el logueado
export const getOtrosUsuarios = async (usuarioActualId: string) => {
  return await XataDb.Usuarios.select(['userid', 'first_name', 'last_name'])
    .filter({
      $not: { userid: usuarioActualId },
    })
    .getAll();
};

// Función para obtener todos los usuarios (solo para admin)
export const getAllUsuarios = async () => {
  return await XataDb.Usuarios.select([
    'userid',
    'first_name',
    'last_name',
    'email',
    'phone',
    'xata.createdAt',
    'xata.updatedAt',
  ])
    .sort('xata.createdAt', 'desc')
    .getAll();
};

// Función para actualizar first_name y last_name de un usuario
export const updateUserName = async (
  userId: string,
  firstName?: string,
  lastName?: string
) => {
  try {
    // Verificar si el usuario existe
    const usuarioExistente = await XataDb.Usuarios.filter({
      userid: userId,
    }).getFirst();

    if (!usuarioExistente) {
      throw new Error('Usuario no encontrado');
    }

    // Preparar datos para actualizar solo los campos proporcionados
    const updateData: { first_name?: string; last_name?: string } = {};

    if (firstName !== undefined) {
      updateData.first_name = firstName;
    }

    if (lastName !== undefined) {
      updateData.last_name = lastName;
    }

    // Actualizar los datos del usuario
    const usuarioActualizado = await XataDb.Usuarios.update(
      usuarioExistente.id,
      updateData
    );

    console.log('Usuario actualizado:', usuarioActualizado);
    return usuarioActualizado;
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    throw error;
  }
};
