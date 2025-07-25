// post api endpoint to handle inmersiones with xata

import { insertLibro } from '@lib/xata';
import type { APIRoute } from 'astro';
import { z } from 'astro:content';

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
      profundidad: z.coerce
        .number()
        .min(1, 'La profundidad debe ser un número positivo'),
      duracion: z.coerce
        .number()
        .min(1, 'La duración debe ser un número positivo'),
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

    const libro = await insertLibro({ ...parsedData.data });

    if (!libro) {
      return new Response(
        JSON.stringify({
          message: 'Error al grabar la inmersión',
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
