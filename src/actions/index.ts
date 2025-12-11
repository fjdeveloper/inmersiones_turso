import { defineAction } from 'astro:actions';
import { db, sql } from 'astro:db';
import { z } from 'astro:schema';

export const server = {
  // ========== Usuarios ==========

  getOrCreateUser: defineAction({
    input: z.object({ userId: z.string() }),
    handler: async ({ userId }) => {
      const result = await db.run(
        sql`SELECT * FROM Usuarios WHERE userid = ${userId}`
      );
      if (result.rows[0]) return result.rows[0];

      await db.run(sql`INSERT INTO Usuarios (userid) VALUES (${userId})`);
      const newUser = await db.run(
        sql`SELECT * FROM Usuarios WHERE userid = ${userId}`
      );
      return newUser.rows[0];
    },
  }),

  updateUserInfo: defineAction({
    input: z.object({
      userId: z.string(),
      email: z.string().optional(),
      first_name: z.string().optional(),
      last_name: z.string().optional(),
      phone: z.string().optional(),
    }),
    handler: async ({ userId, email, first_name, last_name, phone }) => {
      const sets: string[] = [];
      if (email !== undefined)
        sets.push(`email = '${email.replace(/'/g, "''")}'`);
      if (first_name !== undefined)
        sets.push(`first_name = '${first_name.replace(/'/g, "''")}'`);
      if (last_name !== undefined)
        sets.push(`last_name = '${last_name.replace(/'/g, "''")}'`);
      if (phone !== undefined)
        sets.push(`phone = '${phone.replace(/'/g, "''")}'`);

      if (sets.length > 0) {
        const query = sql.raw(
          `UPDATE Usuarios SET ${sets.join(
            ', '
          )} WHERE userid = '${userId.replace(/'/g, "''")}'`
        );
        await db.run(query);
      }

      const result = await db.run(
        sql`SELECT * FROM Usuarios WHERE userid = ${userId}`
      );
      return result.rows[0];
    },
  }),

  getOtrosUsuarios: defineAction({
    input: z.object({ userId: z.string() }),
    handler: async ({ userId }) => {
      const result = await db.run(
        sql`SELECT * FROM Usuarios WHERE userid != ${userId}`
      );
      return result.rows;
    },
  }),

  getUsuarioByUserId: defineAction({
    input: z.object({ userId: z.string() }),
    handler: async ({ userId }) => {
      const result = await db.run(
        sql`SELECT * FROM Usuarios WHERE userid = ${userId}`
      );
      return result.rows[0];
    },
  }),

  getUserFullName: defineAction({
    input: z.object({ userId: z.string() }),
    handler: async ({ userId }) => {
      if (!userId) return '';
      const result = await db.run(
        sql`SELECT * FROM Usuarios WHERE userid = ${userId}`
      );
      const usuario = result.rows[0];
      if (!usuario) return userId;

      const firstName = usuario.first_name || '';
      const lastName = usuario.last_name || '';
      return firstName || lastName ? `${firstName} ${lastName}`.trim() : userId;
    },
  }),

  getAllUsuarios: defineAction({
    input: z.object({}),
    handler: async () => {
      const result = await db.run(sql`SELECT * FROM Usuarios`);
      return result.rows;
    },
  }),

  getInmersionesCountByUser: defineAction({
    input: z.object({ userId: z.string() }),
    handler: async ({ userId }) => {
      const result = await db.run(
        sql`SELECT COUNT(*) as count FROM Libros WHERE userid = ${userId}`
      );
      return result.rows[0]?.count || 0;
    },
  }),

  getInmersionesByUserId: defineAction({
    input: z.object({ userId: z.string() }),
    handler: async ({ userId }) => {
      const result = await db.run(
        sql`SELECT * FROM Libros WHERE userid = ${userId} ORDER BY numero DESC`
      );
      return result.rows;
    },
  }),

  // ========== Libros (Inmersiones) ==========

  getLibro: defineAction({
    input: z.object({ userId: z.string() }),
    handler: async ({ userId }) => {
      const result = await db.run(
        sql`SELECT * FROM Libros WHERE userid = ${userId} ORDER BY numero DESC`
      );
      return result.rows;
    },
  }),

  insertInmersion: defineAction({
    input: z.object({
      userid: z.string(),
      titulo: z.string(),
      fecha: z.date(),
      numero: z.number(),
      hora_inicio: z.string(),
      profundidad: z.number().optional(),
      duracion: z.number().optional(),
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
      temperatura: z.number().optional(),
      primera_parada_metros: z.number().optional(),
      primera_parada_minutos: z.number().optional(),
      segunda_parada_metros: z.number().optional(),
      segunda_parada_minutos: z.number().optional(),
      tercera_parada_metros: z.number().optional(),
      tercera_parada_minutos: z.number().optional(),
      quien_firma: z.string().optional(),
      titulo_firma: z.string().optional(),
      notas: z.string().optional(),
    }),
    handler: async (data) => {
      await db.run(sql`
        INSERT INTO Libros (
          userid, usuarioid, numero, titulo, fecha, hora_inicio,
          profundidad, duracion, lugar, municipio, provincia, pais,
          companeros, tipo, nitrox, desde, visibilidad, corriente,
          temperatura, primera_parada_metros, primera_parada_minutos,
          segunda_parada_metros, segunda_parada_minutos, tercera_parada_metros,
          tercera_parada_minutos, quien_firma, titulo_firma, notas
        ) VALUES (
          ${data.userid}, ${data.userid}, ${data.numero}, ${data.titulo}, ${data.fecha}, ${data.hora_inicio},
          ${data.profundidad}, ${data.duracion}, ${data.lugar}, ${data.municipio}, ${data.provincia}, ${data.pais},
          ${data.companeros}, ${data.tipo}, ${data.nitrox}, ${data.desde}, ${data.visibilidad}, ${data.corriente},
          ${data.temperatura}, ${data.primera_parada_metros}, ${data.primera_parada_minutos},
          ${data.segunda_parada_metros}, ${data.segunda_parada_minutos}, ${data.tercera_parada_metros},
          ${data.tercera_parada_minutos}, ${data.quien_firma}, ${data.titulo_firma}, ${data.notas}
        )
      `);

      const result = await db.run(
        sql`SELECT * FROM Libros WHERE userid = ${data.userid} AND numero = ${data.numero}`
      );
      return result.rows[0];
    },
  }),

  getInmersionById: defineAction({
    input: z.object({ id: z.number(), userId: z.string() }),
    handler: async ({ id, userId }) => {
      const result = await db.run(
        sql`SELECT * FROM Libros WHERE id = ${id} AND userid = ${userId}`
      );
      return result.rows[0];
    },
  }),

  getInmersionByNumero: defineAction({
    input: z.object({ numero: z.number(), userId: z.string() }),
    handler: async ({ numero, userId }) => {
      const result = await db.run(
        sql`SELECT * FROM Libros WHERE numero = ${numero} AND userid = ${userId}`
      );
      return result.rows[0];
    },
  }),

  verificarNumeroInmersionDuplicado: defineAction({
    input: z.object({
      numero: z.number(),
      userId: z.string(),
      excluirId: z.number().optional(),
    }),
    handler: async ({ numero, userId, excluirId }) => {
      const result = excluirId
        ? await db.run(
            sql`SELECT * FROM Libros WHERE numero = ${numero} AND userid = ${userId} AND id != ${excluirId}`
          )
        : await db.run(
            sql`SELECT * FROM Libros WHERE numero = ${numero} AND userid = ${userId}`
          );
      return result.rows[0];
    },
  }),

  updateInmersion: defineAction({
    input: z.object({
      id: z.number(),
      userid: z.string(),
      titulo: z.string(),
      fecha: z.date(),
      numero: z.number(),
      hora_inicio: z.string(),
      profundidad: z.number().optional(),
      duracion: z.number().optional(),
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
      temperatura: z.number().optional(),
      primera_parada_metros: z.number().optional(),
      primera_parada_minutos: z.number().optional(),
      segunda_parada_metros: z.number().optional(),
      segunda_parada_minutos: z.number().optional(),
      tercera_parada_metros: z.number().optional(),
      tercera_parada_minutos: z.number().optional(),
      quien_firma: z.string().optional(),
      titulo_firma: z.string().optional(),
      notas: z.string().optional(),
    }),
    handler: async ({ id, ...data }) => {
      await db.run(sql`
        UPDATE Libros SET
          userid = ${data.userid}, usuarioid = ${data.userid}, numero = ${data.numero},
          titulo = ${data.titulo}, fecha = ${data.fecha}, hora_inicio = ${data.hora_inicio},
          profundidad = ${data.profundidad}, duracion = ${data.duracion}, lugar = ${data.lugar},
          municipio = ${data.municipio}, provincia = ${data.provincia}, pais = ${data.pais},
          companeros = ${data.companeros}, tipo = ${data.tipo}, nitrox = ${data.nitrox},
          desde = ${data.desde}, visibilidad = ${data.visibilidad}, corriente = ${data.corriente},
          temperatura = ${data.temperatura}, primera_parada_metros = ${data.primera_parada_metros},
          primera_parada_minutos = ${data.primera_parada_minutos}, segunda_parada_metros = ${data.segunda_parada_metros},
          segunda_parada_minutos = ${data.segunda_parada_minutos}, tercera_parada_metros = ${data.tercera_parada_metros},
          tercera_parada_minutos = ${data.tercera_parada_minutos}, quien_firma = ${data.quien_firma},
          titulo_firma = ${data.titulo_firma}, notas = ${data.notas}
        WHERE id = ${id}
      `);

      const result = await db.run(sql`SELECT * FROM Libros WHERE id = ${id}`);
      return result.rows[0];
    },
  }),

  deleteInmersion: defineAction({
    input: z.object({ id: z.number(), userId: z.string() }),
    handler: async ({ id, userId }) => {
      const result = await db.run(
        sql`SELECT * FROM Libros WHERE id = ${id} AND userid = ${userId}`
      );
      if (result.rows[0]) {
        await db.run(
          sql`DELETE FROM Libros WHERE id = ${id} AND userid = ${userId}`
        );
      }
      return result.rows[0];
    },
  }),

  exportInmersionesToCSV: defineAction({
    input: z.object({ userId: z.string() }),
    handler: async ({ userId }) => {
      const result = await db.run(
        sql`SELECT * FROM Libros WHERE userid = ${userId} ORDER BY numero ASC`
      );
      const inmersiones = result.rows;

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
        'Nitrox',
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

      const escapeCSV = (value: any) => {
        if (value === null || value === undefined) return '';
        const str = String(value);
        return str.includes(',') || str.includes('"') || str.includes('\n')
          ? `"${str.replace(/"/g, '""')}"`
          : str;
      };

      const formatFecha = (fecha: any) => {
        if (!fecha) return '';
        try {
          return new Date(fecha).toLocaleDateString('es-ES');
        } catch {
          return String(fecha);
        }
      };

      const csvRows = await Promise.all(
        inmersiones.map(async (inmersion: any) => {
          let nombreQuienFirma = '';
          if (inmersion.quien_firma) {
            const userResult = await db.run(
              sql`SELECT * FROM Usuarios WHERE userid = ${inmersion.quien_firma}`
            );
            const usuario = userResult.rows[0];
            if (usuario) {
              const first = usuario.first_name
                ? String(usuario.first_name)
                : '';
              const last = usuario.last_name ? String(usuario.last_name) : '';
              nombreQuienFirma =
                first || last
                  ? `${first} ${last}`.trim()
                  : String(usuario.userid);
            }
          }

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
            escapeCSV(nombreQuienFirma),
            escapeCSV(inmersion.titulo_firma),
            escapeCSV(inmersion.notas),
          ].join(',');
        })
      );

      return {
        success: true,
        data: [headers.join(','), ...csvRows].join('\n'),
        filename: `inmersiones_${userId}_${
          new Date().toISOString().split('T')[0]
        }.csv`,
        count: inmersiones.length,
      };
    },
  }),
};
