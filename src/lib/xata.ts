import { XataClient } from '@/xata';

const xata = new XataClient({
  apiKey: import.meta.env.XATA_API_KEY,
  branch: import.meta.env.XATA_BRANCH,
});

export const XataDb = xata.db;

// Tabla Libros
export const getLibro = async (userId: string | undefined) => {
  if (!userId) return [];

  // Obtener el usuarioid (xata_id) del usuario
  const usuarioid = await getUsuarioIdByUserId(userId);
  if (!usuarioid) return [];

  return await XataDb.Libros.select([
    'userid',
    'usuarioid',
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
    .filter({ usuarioid })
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
  // Obtener el usuarioid (xata_id) del usuario
  const usuarioid = await getUsuarioIdByUserId(data.userid);
  if (!usuarioid) {
    throw new Error('Usuario no encontrado');
  }

  // Convertir quien_firma de userid (Clerk) a xata_id si está presente
  let quienFirmaXataId = data.quien_firma;
  if (data.quien_firma) {
    const firmanteXataId = await getUsuarioIdByUserId(data.quien_firma);
    if (firmanteXataId) {
      quienFirmaXataId = firmanteXataId;
    }
  }

  return await XataDb.Libros.create({
    ...data,
    usuarioid, // Agregar el usuarioid al crear el registro
    quien_firma: quienFirmaXataId, // Usar el xata_id del firmante
  });
};

// Función para obtener una inmersión específica por ID y usuario
export const getInmersionById = async (inmersionId: string, userId: string) => {
  // Obtener el usuarioid (xata_id) del usuario
  const usuarioid = await getUsuarioIdByUserId(userId);
  if (!usuarioid) return null;

  return await XataDb.Libros.filter({
    id: inmersionId,
    usuarioid: usuarioid,
  }).getFirst();
};

// Función para verificar si existe una inmersión con el mismo número (excluyendo una específica)
export const verificarNumeroInmersionDuplicado = async (
  numero: number,
  userId: string,
  excluirId?: string
) => {
  // Obtener el usuarioid (xata_id) del usuario
  const usuarioid = await getUsuarioIdByUserId(userId);
  if (!usuarioid) return null;

  const filtros: any = {
    numero,
    usuarioid: usuarioid,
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
  // Obtener el usuarioid (xata_id) del usuario
  const usuarioid = await getUsuarioIdByUserId(data.userid);
  if (!usuarioid) {
    throw new Error('Usuario no encontrado');
  }

  // Convertir quien_firma de userid (Clerk) a xata_id si está presente
  let quienFirmaXataId = data.quien_firma;
  if (data.quien_firma) {
    const firmanteXataId = await getUsuarioIdByUserId(data.quien_firma);
    if (firmanteXataId) {
      quienFirmaXataId = firmanteXataId;
    }
  }

  return await XataDb.Libros.update(inmersionId, {
    ...data,
    usuarioid, // Actualizar también el usuarioid
    quien_firma: quienFirmaXataId, // Usar el xata_id del firmante
  });
};

// Función para obtener una inmersión por número de inmersión y usuario
export const getInmersionByNumero = async (numero: number, userId: string) => {
  // Obtener el usuarioid (xata_id) del usuario
  const usuarioid = await getUsuarioIdByUserId(userId);
  if (!usuarioid) return null;

  const inmersion = await XataDb.Libros.select([
    'userid',
    'usuarioid',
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
      usuarioid: usuarioid,
    })
    .getFirst();

  console.log('getInmersionByNumero:', inmersion);
  return inmersion;
};

// Función para eliminar una inmersión
export const deleteInmersion = async (inmersionId: string, userId: string) => {
  // Obtener el usuarioid (xata_id) del usuario
  const usuarioid = await getUsuarioIdByUserId(userId);
  if (!usuarioid) {
    throw new Error('Usuario no encontrado');
  }

  // Primero verificar que la inmersión existe y pertenece al usuario
  const inmersion = await XataDb.Libros.filter({
    id: inmersionId,
    usuarioid: usuarioid,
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
    // Primero obtener datos de Clerk para tener el email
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

    if (!email) {
      throw new Error('No se pudo obtener el email del usuario desde Clerk');
    }

    // Buscar usuario existente por email
    const usuarioExistentePorEmail = await XataDb.Usuarios.filter({
      email: email,
    }).getFirst();

    if (usuarioExistentePorEmail) {
      console.log(
        'Usuario encontrado por email:',
        usuarioExistentePorEmail.email
      );

      // Si el userid es diferente, actualizarlo
      if (usuarioExistentePorEmail.userid !== userId) {
        console.log(
          `Actualizando userid de ${usuarioExistentePorEmail.userid} a ${userId}`
        );

        const usuarioActualizado = await XataDb.Usuarios.update(
          usuarioExistentePorEmail.id,
          {
            userid: userId,
            first_name: first_name || usuarioExistentePorEmail.first_name,
            last_name: last_name || usuarioExistentePorEmail.last_name,
            phone: phone || usuarioExistentePorEmail.phone,
          }
        );

        console.log('Usuario actualizado:', usuarioActualizado);
        return usuarioActualizado;
      }

      // Si el userid ya es correcto, solo actualizar otros datos si han cambiado
      const usuarioActualizado = await XataDb.Usuarios.update(
        usuarioExistentePorEmail.id,
        {
          first_name: first_name || usuarioExistentePorEmail.first_name,
          last_name: last_name || usuarioExistentePorEmail.last_name,
          phone: phone || usuarioExistentePorEmail.phone,
        }
      );

      console.log(
        'Usuario actualizado (sin cambio de userid):',
        usuarioActualizado
      );
      return usuarioActualizado;
    }

    // Si no existe por email, verificar si existe por userid (por compatibilidad)
    const usuarioExistentePorUserId = await XataDb.Usuarios.filter({
      userid: userId,
    }).getFirst();

    if (usuarioExistentePorUserId) {
      // Actualizar el email y otros datos
      const usuarioActualizado = await XataDb.Usuarios.update(
        usuarioExistentePorUserId.id,
        {
          email: email,
          first_name: first_name || usuarioExistentePorUserId.first_name,
          last_name: last_name || usuarioExistentePorUserId.last_name,
          phone: phone || usuarioExistentePorUserId.phone,
        }
      );

      console.log(
        'Usuario encontrado por userid, email actualizado:',
        usuarioActualizado
      );
      return usuarioActualizado;
    }

    // Si no existe ni por email ni por userid, crear nuevo usuario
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

// Función auxiliar para obtener el nombre completo de un usuario por su ID
export const getUserFullName = async (userId: string): Promise<string> => {
  try {
    if (!userId) return '';

    const usuario = await XataDb.Usuarios.filter({ userid: userId }).getFirst();

    if (!usuario) return userId; // Si no se encuentra, devolver el ID original

    const firstName = usuario.first_name || '';
    const lastName = usuario.last_name || '';

    if (firstName || lastName) {
      return `${firstName} ${lastName}`.trim();
    }

    return userId; // Si no hay nombre, devolver el ID
  } catch (error) {
    console.error('Error al obtener nombre de usuario:', error);
    return userId; // En caso de error, devolver el ID original
  }
};

// Función para obtener nombre completo por xata_id
export const getUserFullNameById = async (xataId: string): Promise<string> => {
  try {
    if (!xataId) return '';

    const usuario = await XataDb.Usuarios.read(xataId);

    if (!usuario) return xataId; // Si no se encuentra, devolver el ID original

    const firstName = usuario.first_name || '';
    const lastName = usuario.last_name || '';

    if (firstName || lastName) {
      return `${firstName} ${lastName}`.trim();
    }

    return `Usuario ${usuario.userid}`; // Si no hay nombre, mostrar el userid
  } catch (error) {
    console.error('Error al obtener nombre de usuario por xata_id:', error);
    return xataId; // En caso de error, devolver el ID original
  }
};

// Función para exportar inmersiones del usuario a CSV
export const exportInmersionesToCSV = async (userId: string) => {
  try {
    // Obtener el usuarioid (xata_id) del usuario
    const usuarioid = await getUsuarioIdByUserId(userId);
    if (!usuarioid) {
      return {
        success: false,
        error: 'Usuario no encontrado',
        data: null,
        filename: null,
        count: 0,
      };
    }

    // Obtener todas las inmersiones del usuario
    const inmersiones = await XataDb.Libros.select([
      'numero',
      'titulo',
      'fecha',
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
      .filter({ usuarioid: usuarioid })
      .sort('numero', 'asc')
      .getAll();

    console.log('Número de inmersiones encontradas:', inmersiones.length);
    console.log('Inmersiones:', inmersiones);

    // Cabeceras del CSV
    const headers = [
      'Numero',
      'Titulo',
      'Fecha',
      'Hora_Inicio',
      'Profundidad_m',
      'Duracion_min',
      'Lugar',
      'Municipio',
      'Provincia',
      'Pais',
      'Companeros',
      'Tipo',
      'Tipo mezcla',
      'Desde',
      'Visibilidad',
      'Corriente',
      'Temperatura',
      'Primera_Parada_Metros',
      'Primera_Parada_Minutos',
      'Segunda_Parada_Metros',
      'Segunda_Parada_Minutos',
      'Tercera_Parada_Metros',
      'Tercera_Parada_Minutos',
      'Quien_Firma',
      'Titulo_Firma',
      'Observaciones',
    ];

    // Función para escapar valores CSV
    const escapeCSV = (value: any): string => {
      if (value === null || value === undefined) {
        return '';
      }

      const str = String(value);

      // Si contiene comas, comillas o saltos de línea, envolver en comillas
      if (
        str.includes(',') ||
        str.includes('"') ||
        str.includes('\n') ||
        str.includes('\r')
      ) {
        // Escapar comillas dobles duplicándolas
        return `"${str.replace(/"/g, '""')}"`;
      }

      return str;
    };

    // Formatear fecha para CSV
    const formatFecha = (fecha: any): string => {
      if (!fecha) return '';

      try {
        const date = new Date(fecha);
        return date.toLocaleDateString('es-ES');
      } catch {
        return String(fecha);
      }
    };

    // Convertir inmersiones a filas CSV (usando async para resolver nombres)
    const csvRows = await Promise.all(
      inmersiones.map(async (inmersion) => {
        // Resolver el nombre del usuario que firma (quien_firma contiene xata_id)
        const nombreQuienFirma = inmersion.quien_firma
          ? await getUserFullNameById(inmersion.quien_firma)
          : '';

        console.log(
          `Inmersión ${inmersion.numero}: quien_firma xata_id: ${inmersion.quien_firma} -> Nombre: ${nombreQuienFirma}`
        );

        return [
          escapeCSV(inmersion.numero),
          escapeCSV(inmersion.titulo),
          escapeCSV(formatFecha(inmersion.fecha)),
          escapeCSV(inmersion.hora_inicio),
          escapeCSV(inmersion.profundidad),
          escapeCSV(inmersion.duracion),
          escapeCSV(inmersion.lugar),
          escapeCSV(inmersion.municipio),
          escapeCSV(inmersion.provincia),
          escapeCSV(inmersion.pais),
          escapeCSV(inmersion.companeros),
          escapeCSV(inmersion.tipo),
          escapeCSV(inmersion.nitrox),
          escapeCSV(inmersion.desde),
          escapeCSV(inmersion.visibilidad),
          escapeCSV(inmersion.corriente),
          escapeCSV(inmersion.temperatura),
          escapeCSV(inmersion.primera_parada_metros),
          escapeCSV(inmersion.primera_parada_minutos),
          escapeCSV(inmersion.segunda_parada_metros),
          escapeCSV(inmersion.segunda_parada_minutos),
          escapeCSV(inmersion.tercera_parada_metros),
          escapeCSV(inmersion.tercera_parada_minutos),
          escapeCSV(nombreQuienFirma), // Usar el nombre resuelto en lugar del ID
          escapeCSV(inmersion.titulo_firma),
          escapeCSV(inmersion.notas),
        ].join(',');
      })
    );

    // Construir CSV completo
    const csvContent = [headers.join(','), ...csvRows].join('\n');

    console.log('CSV generado. Longitud:', csvContent.length);
    console.log(
      'Primeras 200 caracteres del CSV:',
      csvContent.substring(0, 200)
    );

    return {
      success: true,
      data: csvContent,
      filename: `inmersiones_${userId}_${
        new Date().toISOString().split('T')[0]
      }.csv`,
      count: inmersiones.length,
    };
  } catch (error) {
    console.error('Error al exportar inmersiones a CSV:', error);
    return {
      success: false,
      error: 'Error al generar el archivo CSV',
      data: null,
      filename: null,
      count: 0,
    };
  }
};

// Función para obtener el conteo de inmersiones por usuario
export const getInmersionesCountByUser = async (userId: string) => {
  try {
    // Obtener el usuarioid (xata_id) del usuario
    const usuarioid = await getUsuarioIdByUserId(userId);
    if (!usuarioid) return 0;

    const inmersiones = await XataDb.Libros.filter({
      usuarioid: usuarioid,
    }).getAll();
    return inmersiones.length;
  } catch (error) {
    console.error('Error obteniendo conteo de inmersiones:', error);
    return 0;
  }
};

// Función para obtener todas las inmersiones de un usuario (para admin)
export const getInmersionesByUserId = async (userId: string) => {
  try {
    // Obtener el usuarioid (xata_id) del usuario
    const usuarioid = await getUsuarioIdByUserId(userId);
    if (!usuarioid) return [];

    return await XataDb.Libros.select([
      'userid',
      'usuarioid',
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
      .filter({ usuarioid: usuarioid })
      .sort('numero', 'desc')
      .getAll();
  } catch (error) {
    console.error('Error obteniendo inmersiones del usuario:', error);
    return [];
  }
};

// Función para obtener un usuario por ID
export const getUsuarioById = async (userId: string) => {
  try {
    return await XataDb.Usuarios.filter({ userid: userId }).getFirst();
  } catch (error) {
    console.error('Error obteniendo usuario:', error);
    return null;
  }
};

// Función auxiliar para obtener el usuarioid (xata_id) de un usuario por su userid
export const getUsuarioIdByUserId = async (
  userId: string
): Promise<string | null> => {
  try {
    const usuario = await XataDb.Usuarios.filter({ userid: userId }).getFirst();
    return usuario?.id || null;
  } catch (error) {
    console.error('Error obteniendo usuarioid:', error);
    return null;
  }
};

// Función para obtener un usuario por su xata_id
export const getUsuarioByXataId = async (xataId: string) => {
  try {
    return await XataDb.Usuarios.read(xataId);
  } catch (error) {
    console.error('Error obteniendo usuario por xata_id:', error);
    return null;
  }
};
