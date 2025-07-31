// post api endpoint to handle inmersiones with xata

import { insertLibro } from '@lib/xata';
import type { APIRoute } from 'astro';
import { z } from 'astro:content';
import { unknown } from 'astro:schema';

export const POST: APIRoute = async ({ request }) => {
  if (request.headers.get('Content-Type') === 'application/json') {
    const body = await request.json();

    // pasa string fecha a Date
    if (body.fecha) {
      body.fecha = new Date(body.fecha);
    }

    console.log('inmersion data:', body);

    // check required fields with Zod

    const Registro = z.object({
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

    const parsedData = Registro.safeParse(body);
    if (!parsedData.success) {
      console.error('Error de validación:', parsedData.error.message);
      return new Response(
        JSON.stringify({
          message: 'Datos inválidos',
        }),
        {
          status: 400,
        }
      );
    }

    try {
      const libro = await insertLibro({ ...parsedData.data });

      console.log('Inmersión insertada:', libro);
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

    return new Response(
      JSON.stringify({
        message: 'Inmersión creada con éxito',
      }),
      {
        status: 200,
      }
    );
  }

  return new Response(null, { status: 400 });
};
