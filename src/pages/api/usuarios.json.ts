// API endpoint para manejar usuarios

import { actions } from 'astro:actions';
import type { APIRoute } from 'astro';
import { z } from 'astro:content';

// Esquema de validación para actualizar usuario
const updateUserSchema = z
  .object({
    userid: z.string().min(1, 'El ID de usuario es obligatorio'),
    first_name: z.string().min(1, 'El nombre es obligatorio').optional(),
    last_name: z.string().min(1, 'El apellido es obligatorio').optional(),
  })
  .refine(
    (data) => data.first_name !== undefined || data.last_name !== undefined,
    {
      message:
        'Debe proporcionar al menos first_name o last_name para actualizar',
    }
  );

export const PUT: APIRoute = async (context) => {
  const { request } = context;
  if (request.headers.get('Content-Type') === 'application/json') {
    const body = await request.json();

    console.log('Datos de actualización de usuario:', body);

    // Validar datos con Zod
    const parsedData = updateUserSchema.safeParse(body);
    if (!parsedData.success) {
      console.error('Error de validación:', parsedData.error.message);
      return new Response(
        JSON.stringify({
          message: 'Datos inválidos',
          errors: parsedData.error.errors,
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    try {
      const { userid, first_name, last_name } = parsedData.data;

      // Preparar datos para actualizar
      const updateData: { first_name?: string; last_name?: string } = {};
      if (first_name !== undefined) updateData.first_name = first_name;
      if (last_name !== undefined) updateData.last_name = last_name;

      // Actualizar el usuario con los datos proporcionados
      const usuarioActualizadoResult = await context.callAction(
        actions.updateUserInfo,
        {
          userId: userid,
          ...updateData,
        }
      );
      const usuarioActualizado = usuarioActualizadoResult.data;

      // Verificar que el usuario fue actualizado correctamente
      if (!usuarioActualizado) {
        throw new Error('Error al actualizar usuario');
      }

      console.log('Usuario actualizado:', usuarioActualizado);

      return new Response(
        JSON.stringify({
          message: 'Usuario actualizado con éxito',
          data: {
            userid: usuarioActualizado.userid,
            first_name: usuarioActualizado.first_name,
            last_name: usuarioActualizado.last_name,
          },
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    } catch (error) {
      console.error('Error al actualizar usuario:', error);

      // Manejar diferentes tipos de errores
      if (error instanceof Error && error.message === 'Usuario no encontrado') {
        return new Response(
          JSON.stringify({
            message: 'Usuario no encontrado',
          }),
          {
            status: 404,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      return new Response(
        JSON.stringify({
          message: 'Error interno del servidor al actualizar usuario',
        }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  }

  return new Response(
    JSON.stringify({
      message: 'Content-Type debe ser application/json',
    }),
    {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    }
  );
};
