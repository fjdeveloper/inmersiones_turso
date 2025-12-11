import type { APIRoute } from 'astro';
import { actions } from 'astro:actions';

export const GET: APIRoute = async (context) => {
  const { request, locals } = context;
  try {
    // Verificar autenticación
    const user = locals.auth();
    const userId = user?.userId;

    if (!userId) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }

    // Obtener o crear el usuario para tener información completa
    const usuarioResult = await context.callAction(actions.getOrCreateUser, {
      userId,
    });
    const usuario = usuarioResult.data as any;

    // Exportar inmersiones a CSV
    const resultAction = await context.callAction(
      actions.exportInmersionesToCSV,
      { userId }
    );
    const result = resultAction.data;

    console.log('Resultado de exportación:', result);

    if (!result || !result.success) {
      return new Response(
        JSON.stringify({
          error: 'Error al generar CSV',
        }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }

    // Crear nombre de archivo personalizado con nombre del usuario
    const nombreUsuario =
      usuario?.first_name && usuario?.last_name
        ? `${usuario.first_name}_${usuario.last_name}`.replace(/\s+/g, '_')
        : userId;

    const filename = `inmersiones_${nombreUsuario}_${
      new Date().toISOString().split('T')[0]
    }.csv`;

    // Devolver el archivo CSV
    const csvWithBOM = '\uFEFF' + result.data; // Añadir BOM para UTF-8
    return new Response(csvWithBOM, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      },
    });
  } catch (error) {
    console.error('Error en API export-csv:', error);
    return new Response(
      JSON.stringify({
        error: 'Error interno del servidor',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
};
