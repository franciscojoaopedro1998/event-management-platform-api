import { db } from "@/db";
import { cronograma_evento, NewCronogramaEvento } from "@/db/schemas";
import { and, eq, or, lte, gte, lt, not } from "drizzle-orm";

export async function checkRoomAvailability(
    sala: string,
    dataStr: string,
    hora_inicio: string,
    hora_fim: string,
    excludeEventoId?: string
) {
    // Query to find if there is an overlapping schedule for the same room and date.
    // Overlap condition:
    // (NewStart < ExistingEnd) AND (NewEnd > ExistingStart)

    let conditions = and(
        eq(cronograma_evento.sala, sala),
        eq(cronograma_evento.data, dataStr as any),
        lt(cronograma_evento.hora_inicio, hora_fim as any),
        gt(cronograma_evento.hora_fim, hora_inicio as any)
    );

    if (excludeEventoId) {
        conditions = and(conditions, not(eq(cronograma_evento.evento_id, excludeEventoId)));
    }

    const conflicts = await db.select().from(cronograma_evento).where(conditions);

    return conflicts.length === 0; // True if available, False if conflict
}

// Temporary shim since Drizzle doesn't export 'gt' from the top level directly in all versions the same way without explicit import
import { sql } from "drizzle-orm";
export function gt(column: any, value: any) {
    return sql`${column} > ${value}`;
}

export async function validateCronogramaBusinessRules(cronogramas: NewCronogramaEvento[], excludeEventoId?: string) {
    for (const c of cronogramas) {
        // 1. Validate Operating Hours (08:00 - 22:00)
        // Compare string times HH:mm directly
        if (c.hora_inicio < "08:00" || c.hora_fim > "22:00") {
            throw new Error(`Horário inválido: ${c.hora_inicio} - ${c.hora_fim}. O horário de funcionamento é das 08:00 às 22:00.`);
        }

        if (c.hora_inicio >= c.hora_fim) {
            throw new Error(`A hora de início (${c.hora_inicio}) deve ser anterior à hora de fim (${c.hora_fim}).`);
        }

        // 2. Validate Room Availability
        const isAvailable = await checkRoomAvailability(
            c.sala,
            c.data as any, // Drizzle treats date columns sometimes as string
            c.hora_inicio as string,
            c.hora_fim as string,
            excludeEventoId
        );

        if (!isAvailable) {
            throw new Error(`A sala ${c.sala} já está ocupada no dia ${c.data} entre as ${c.hora_inicio} e ${c.hora_fim}.`);
        }
    }
}
