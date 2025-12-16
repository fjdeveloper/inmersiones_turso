import { defineDb, defineTable, column } from 'astro:db';

// Tabla de Usuarios
export const Usuarios = defineTable({
  columns: {
    id: column.number({ primaryKey: true }),
    userid: column.text({ unique: true }),
    email: column.text({ optional: true }),
    first_name: column.text({ optional: true }),
    last_name: column.text({ optional: true }),
    phone: column.text({ optional: true }),
    createdAt: column.date({ optional: true }),
    updatedAt: column.date({ optional: true }),
    loginAt: column.date({ optional: true }),
  },
});

// Tabla de Libros (Inmersiones)
export const Libros = defineTable({
  columns: {
    id: column.number({ primaryKey: true }),
    userid: column.text(),
    usuarioid: column.number({
      optional: true,
      references: () => Usuarios.columns.id,
    }),
    numero: column.number(),
    titulo: column.text(),
    fecha: column.date(),
    hora_inicio: column.text(),
    profundidad: column.number({ optional: true }),
    duracion: column.number({ optional: true }),
    lugar: column.text({ optional: true }),
    municipio: column.text({ optional: true }),
    provincia: column.text({ optional: true }),
    pais: column.text({ optional: true }),
    companeros: column.text({ optional: true }),
    tipo: column.text({ optional: true }),
    nitrox: column.text({ optional: true }),
    desde: column.text({ optional: true }),
    visibilidad: column.text({ optional: true }),
    corriente: column.text({ optional: true }),
    temperatura: column.number({ optional: true }),
    primera_parada_metros: column.number({ optional: true }),
    primera_parada_minutos: column.number({ optional: true }),
    segunda_parada_metros: column.number({ optional: true }),
    segunda_parada_minutos: column.number({ optional: true }),
    tercera_parada_metros: column.number({ optional: true }),
    tercera_parada_minutos: column.number({ optional: true }),
    quien_firma: column.text({ optional: true }),
    titulo_firma: column.text({ optional: true }),
    notas: column.text({ optional: true }),
    createdAt: column.date({ optional: true }),
    updatedAt: column.date({ optional: true }),
  },
  indexes: {
    userid_idx: { on: ['userid'], unique: false },
    numero_userid_idx: { on: ['numero', 'userid'], unique: true },
  },
});

// https://astro.build/db/config
export default defineDb({
  tables: { Usuarios, Libros },
});
