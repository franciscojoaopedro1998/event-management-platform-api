import { db } from "@/db/client";
import { eventos } from "@/db/schemas/evento";
import { tarefas } from "@/db/schemas/tarefa";
import { atividades } from "@/db/schemas/atividade";
import { cronograma_evento } from "@/db/schemas/cronograma";
import { eq, isNotNull, asc, and } from "drizzle-orm";

export async function getCalendarioEventos(filters?: { mes?: number; ano?: number; departamento_id?: string | null; isAdmin?: boolean }) {
    // Instead of querying just eventos, we query the cronogramas and join the event
    let query = db.select({
        id: eventos.id,
        nome: eventos.nome,
        // Map cronograma structure securely to what the calendar might expect or provide directly
        data: cronograma_evento.data,
        hora_inicio: cronograma_evento.hora_inicio,
        hora_fim: cronograma_evento.hora_fim,
        sala: cronograma_evento.sala,
    })
        .from(cronograma_evento)
        .innerJoin(eventos, eq(cronograma_evento.evento_id, eventos.id));

    if (filters?.departamento_id && !filters?.isAdmin) {
        const { or, isNull } = await import("drizzle-orm");
        query = query.where(
            or(
                eq(eventos.departamento_id, filters.departamento_id),
                isNull(eventos.departamento_id)
            )
        ) as typeof query;
    }

    return await query.orderBy(asc(cronograma_evento.data));
}

export async function getCalendarioAtividades(filters?: { mes?: number; ano?: number; departamento_id?: string | null; isAdmin?: boolean }) {
    let query = db.select({
        id: atividades.id,
        nome: atividades.nome,
        data: atividades.data,
        hora_inicio: atividades.hora_inicio,
        hora_fim: atividades.hora_fim,
    })
        .from(atividades);

    const conditions = [isNotNull(atividades.data)];

    if (filters?.departamento_id && !filters?.isAdmin) {
        const { or, isNull } = await import("drizzle-orm");
        conditions.push(
            or(
                eq(atividades.departamento_id, filters.departamento_id),
                isNull(atividades.departamento_id)
            )!
        );
    }

    if (conditions.length === 1) {
        query = query.where(conditions[0]) as typeof query;
    } else {
        query = query.where(and(...conditions)) as typeof query;
    }

    return await query.orderBy(asc(atividades.data));
}

export async function getCalendarioTarefas(filters?: { mes?: number; ano?: number; departamento_id?: string | null; isAdmin?: boolean }) {
    let query = db.select({
        id: tarefas.id,
        nome: tarefas.nome,
        data_inicio: tarefas.data_inicio,
        data_limite: tarefas.data_limite,
        estado: tarefas.estado,
    })
        .from(tarefas);

    const conditions = [isNotNull(tarefas.data_limite)];

    if (filters?.departamento_id && !filters?.isAdmin) {
        const { or, isNull } = await import("drizzle-orm");
        conditions.push(
            or(
                eq(tarefas.departamento_id, filters.departamento_id),
                isNull(tarefas.departamento_id)
            )!
        );
    }

    if (conditions.length === 1) {
        query = query.where(conditions[0]) as typeof query;
    } else {
        query = query.where(and(...conditions)) as typeof query;
    }


    return await query.orderBy(asc(tarefas.data_limite));
}

export async function getCalendarioItems(filters?: { mes?: number; ano?: number; departamento_id?: string | null; isAdmin?: boolean }) {
    const eventosData = await getCalendarioEventos(filters);
    const atividadesData = await getCalendarioAtividades(filters);
    const tarefasData = await getCalendarioTarefas(filters);

    return {
        eventos: eventosData,
        atividades: atividadesData,
        tarefas: tarefasData,
    };
}
