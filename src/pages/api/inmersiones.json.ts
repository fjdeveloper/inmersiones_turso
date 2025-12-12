// post api endpoint to handle inmersiones with Astro DB

import { actions } from 'astro:actions';
import type { APIRoute } from 'astro';
import { z } from 'astro:content';

// Esquema de validación como función reutilizable
const createRegistroSchema = () => {
  return z.object({
    userid: z.string().min(10, 'El usuario no está logueado'),
    titulo: z.string().min(1, 'El título es obligatorio'),
    fecha: z.date().refine((date) => !isNaN(date.getTime()), {
      message: 'Fecha inválida',
    }),
    numero: z.coerce
      .number()
      .min(1, 'El número de inmersión debe ser un número positivo'),
    hora_inicio: z.string().min(1, 'La hora de inicio es obligatoria'),
    profundidad: z.coerce
      .number()
      .min(0, 'La profundidad debe ser un número positivo')
      .optional(),
    duracion: z.coerce
      .number()
      .min(0, 'La duración debe ser un número positivo')
      .optional(),
    lugar: z.string().optional(),
    municipio: z.string().optional(),
    provincia: z.string().optional(),
    pais: z.string().optional(),
    companeros: z.string().optional(),
    tipo: z.string().optional(),
    nitrox: z.string().optional(),
    desde: z.string().optional(),
    visibilidad: z.string().optional(),
    corriente: z.string().optional(),
    temperatura: z.coerce.number().optional(),
    primera_parada_metros: z.coerce.number().optional(),
    primera_parada_minutos: z.coerce.number().optional(),
    segunda_parada_metros: z.coerce.number().optional(),
    segunda_parada_minutos: z.coerce.number().optional(),
    tercera_parada_metros: z.coerce.number().optional(),
    tercera_parada_minutos: z.coerce.number().optional(),
    quien_firma: z.string().optional(),
    titulo_firma: z.string().optional(),
    notas: z.string().optional(),
  });
};

export const POST: APIRoute = async (context) => {
  const { request } = context;
  if (request.headers.get('Content-Type') === 'application/json') {
    const body = await request.json();

    // pasa string fecha a Date
    if (body.fecha) {
      body.fecha = new Date(body.fecha);
    }

    console.log('inmersion data:', body);

    // check required fields with Zod
    const Registro = createRegistroSchema();

    const parsedData = Registro.safeParse(body);
    if (!parsedData.success) {
      console.error('Error de validación:', parsedData.error.message);
      return new Response(
        JSON.stringify({
          message: 'Datos inválidos',
          errors: parsedData.error.errors,
        }),
        {
          status: 400,
        }
      );
    }

    try {
      // Verificar si ya existe una inmersión con el mismo número para este usuario
      const numeroExisteResult = await context.callAction(
        actions.verificarNumeroInmersionDuplicado,
        {
          numero: parsedData.data.numero,
          userId: parsedData.data.userid,
        }
      );
      const numeroExiste = numeroExisteResult.data;

      if (numeroExiste) {
        return new Response(
          JSON.stringify({
            message: `Ya existe una inmersión con el número ${parsedData.data.numero}`,
            error: 'NUMERO_DUPLICADO',
          }),
          {
            status: 409, // Conflict
          }
        );
      }

      const libroResult = await context.callAction(actions.insertInmersion, {
        ...parsedData.data,
      });
      const libro = libroResult.data;

      console.log('Inmersión insertada:', libro);

      return new Response(
        JSON.stringify({
          message: 'Inmersión creada con éxito',
        }),
        {
          status: 200,
        }
      );
    } catch (error) {
      console.error('Error al insertar la inmersión:', error);

      return new Response(
        JSON.stringify({
          message: 'Error al insertar la inmersión',
        }),
        {
          status: 500,
        }
      );
    }
  }

  return new Response(null, { status: 400 });
};

export const PUT: APIRoute = async (context) => {
  const { request } = context;
  if (request.headers.get('Content-Type') === 'application/json') {
    const body = await request.json();

    // Verificar que se incluya el ID de la inmersión
    if (!body.inmersion_id) {
      return new Response(
        JSON.stringify({
          message: 'ID de inmersión requerido para actualizar',
        }),
        {
          status: 400,
        }
      );
    }

    // Convertir inmersion_id a número
    const inmersion_id = parseInt(body.inmersion_id);
    if (isNaN(inmersion_id)) {
      return new Response(
        JSON.stringify({
          message: 'ID de inmersión inválido',
        }),
        {
          status: 400,
        }
      );
    }

    // pasa string fecha a Date
    if (body.fecha) {
      body.fecha = new Date(body.fecha);
    }

    console.log('datos de actualización:', body);

    // check required fields with Zod
    const Registro = createRegistroSchema();

    // Crear copia sin el campo inmersion_id para validación
    const { inmersion_id: _, ...dataToValidate } = body;

    const parsedData = Registro.safeParse(dataToValidate);
    if (!parsedData.success) {
      console.error('Error de validación:', parsedData.error.message);
      return new Response(
        JSON.stringify({
          message: 'Datos inválidos',
          errors: parsedData.error.errors,
        }),
        {
          status: 400,
        }
      );
    }

    try {
      // Verificar que la inmersión existe y pertenece al usuario
      const inmersionExistenteResult = await context.callAction(
        actions.getInmersionById,
        {
          id: inmersion_id,
          userId: parsedData.data.userid,
        }
      );
      const inmersionExistente = inmersionExistenteResult.data;

      if (!inmersionExistente) {
        return new Response(
          JSON.stringify({
            message:
              'Inmersión no encontrada o no tienes permisos para editarla',
          }),
          {
            status: 404,
          }
        );
      }

      // Verificar si el número de inmersión cambió y ya existe otro con ese número
      const numeroExistente =
        typeof inmersionExistente.numero === 'number'
          ? inmersionExistente.numero
          : parseInt(String(inmersionExistente.numero));

      if (parsedData.data.numero !== numeroExistente) {
        const inmersionConMismoNumeroResult = await context.callAction(
          actions.verificarNumeroInmersionDuplicado,
          {
            numero: parsedData.data.numero,
            userId: parsedData.data.userid,
            excluirId: inmersion_id,
          }
        );
        const inmersionConMismoNumero = inmersionConMismoNumeroResult.data;

        if (inmersionConMismoNumero) {
          return new Response(
            JSON.stringify({
              message: `Ya existe una inmersión con el número ${parsedData.data.numero}`,
            }),
            {
              status: 409,
            }
          );
        }
      }

      // Actualizar la inmersión
      const inmersionActualizadaResult = await context.callAction(
        actions.updateInmersion,
        {
          id: inmersion_id,
          ...parsedData.data,
        }
      );
      const inmersionActualizada = inmersionActualizadaResult.data;

      console.log('Inmersión actualizada:', inmersionActualizada);

      return new Response(
        JSON.stringify({
          message: 'Inmersión actualizada con éxito',
          data: inmersionActualizada,
        }),
        {
          status: 200,
        }
      );
    } catch (error) {
      console.error('Error al actualizar la inmersión:', error);

      return new Response(
        JSON.stringify({
          message: 'Error al actualizar la inmersión',
        }),
        {
          status: 500,
        }
      );
    }
  }

  return new Response(null, { status: 400 });
};

export const DELETE: APIRoute = async (context) => {
  const { request, url } = context;
  try {
    const inmersionId = url.searchParams.get('id');
    const userId = url.searchParams.get('userId');

    if (!inmersionId || !userId) {
      return new Response(
        JSON.stringify({ error: 'ID de inmersión y usuario requeridos' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    await context.callAction(actions.deleteInmersion, {
      id: parseInt(inmersionId),
      userId,
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error al eliminar inmersión:', error);
    return new Response(
      JSON.stringify({
        error:
          error instanceof Error ? error.message : 'Error interno del servidor',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
};
