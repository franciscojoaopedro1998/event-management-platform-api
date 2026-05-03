import { db } from "@/db/client";
import { eventos, utilizadores, cronograma_evento, atividades, inscricoes, departamentos } from "@/db/schemas";
import { eq, desc, and, sql } from "drizzle-orm";

export async function getEventos(filters?: { departamento_id?: string | null; isAdmin?: boolean; utilizador_id?: string }) {
    let baseQuery = db.select({
        id: eventos.id,
        nome: eventos.nome,
        descricao: eventos.descricao,
        objetivo: eventos.objetivo,
        custo_real: eventos.custo_real,
        metas: eventos.metas,
        data_inicio: eventos.data_inicio,
        data_fim: eventos.data_fim,
        responsavel_id: eventos.responsavel_id,
        departamento_id: eventos.departamento_id,
        departamento_nome: departamentos.nome,
        responsavel_nome: utilizadores.name,
        total_atividades: sql<number>`(SELECT COUNT(id) FROM ${atividades} WHERE ${atividades.evento_id} = ${eventos.id})`,
        total_inscricoes: sql<number>`(SELECT COUNT(id) FROM ${inscricoes} WHERE ${inscricoes.evento_id} = ${eventos.id})`,
        cronogramas: sql<any[]>`COALESCE(json_agg(${cronograma_evento}) FILTER (WHERE ${cronograma_evento.id} IS NOT NULL), '[]'::json)`
    }).from(eventos)
        .leftJoin(utilizadores, eq(eventos.responsavel_id, utilizadores.id))
        .leftJoin(departamentos, eq(eventos.departamento_id, departamentos.id))
        .leftJoin(cronograma_evento, eq(eventos.id, cronograma_evento.evento_id));

    if (filters?.utilizador_id) {
        baseQuery = baseQuery.innerJoin(inscricoes, and(eq(inscricoes.evento_id, eventos.id), eq(inscricoes.utilizador_id, filters.utilizador_id))) as any;
    }

    let finalQuery = baseQuery.groupBy(eventos.id, utilizadores.id, departamentos.id)
        .orderBy(desc(eventos.data_inicio));

    if (filters?.departamento_id && !filters?.isAdmin) {
        return (finalQuery.where(eq(eventos.departamento_id, filters.departamento_id)) as any);
    }

    return finalQuery;
}

export async function getDepartamentos() {
    return db.select().from(departamentos).orderBy(departamentos.nome);
}

export async function getEventoById(id: string) {
    const eventResult = await db.select().from(eventos).where(eq(eventos.id, id));
    if (!eventResult[0]) return null;

    const schedules = await db.select().from(cronograma_evento).where(eq(cronograma_evento.evento_id, id));
    return { ...eventResult[0], cronogramas: schedules };
}

export async function getEventosWithDetails(filters?: { departamento_id?: string | null; isAdmin?: boolean }) {
    const baseQuery = db.select({
        id: eventos.id,
        nome: eventos.nome,
        descricao: eventos.descricao,
        objetivo: eventos.objetivo,
        custo_real: eventos.custo_real,
        data_inicio: eventos.data_inicio,
        data_fim: eventos.data_fim,
        departamento_id: eventos.departamento_id,
        responsavel_nome: utilizadores.name,
    })
        .from(eventos)
        .leftJoin(utilizadores, eq(eventos.responsavel_id, utilizadores.id))
        .orderBy(desc(eventos.data_inicio));

    if (filters?.departamento_id && !filters?.isAdmin) {
        return baseQuery.where(eq(eventos.departamento_id, filters.departamento_id));
    }
    return baseQuery;
}

import { validateCronogramaBusinessRules } from "../cronograma/repo";

export async function createEvento(data: {
    nome: string;
    descricao?: string;
    objetivo?: string;
    custo_estimado?: string;
    custo_real?: string;
    metas?: string;
    responsavel_id?: string;
    departamento_id?: string | null;
    cronogramas: {
        data: string;
        hora_inicio: string;
        hora_fim: string;
        sala: string;
    }[];
}) {
    // Determine overall data_inicio and data_fim from cronogramas
    let data_inicio = null;
    let data_fim = null;

    if (data.cronogramas && data.cronogramas.length > 0) {
        // Sort chronologically
        const sortedDates = [...data.cronogramas].sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
        data_inicio = sortedDates[0].data;
        data_fim = sortedDates[sortedDates.length - 1].data;
    }

    return await db.transaction(async (tx) => {
        // 1. Insert the main event
        const result = await tx.insert(eventos).values({
            nome: data.nome,
            descricao: data.descricao,
            objetivo: data.objetivo,
            custo_estimado: data.custo_estimado || "0",
            custo_real: data.custo_real || "0",
            metas: data.metas,
            data_inicio: data_inicio,
            data_fim: data_fim,
            responsavel_id: data.responsavel_id,
            departamento_id: data.departamento_id ?? null,
        }).returning();

        const createdEvent = result[0];

        // 2. Insert schedules & Validate them
        if (data.cronogramas && data.cronogramas.length > 0) {
            const schedulesToInsert = data.cronogramas.map(c => ({
                evento_id: createdEvent.id,
                data: c.data,
                hora_inicio: c.hora_inicio,
                hora_fim: c.hora_fim,
                sala: c.sala
            }));

            // This throws an error if conflicts exist, rolling back the whole transaction
            await validateCronogramaBusinessRules(schedulesToInsert);

            await tx.insert(cronograma_evento).values(schedulesToInsert);
        }

        return createdEvent;
    });
}

export async function updateEvento(id: string, data: Partial<{
    nome: string;
    descricao: string;
    objetivo: string;
    custo_estimado: string;
    custo_real: string;
    metas: string;
    responsavel_id: string;
    cronogramas: {
        data: string;
        hora_inicio: string;
        hora_fim: string;
        sala: string;
    }[];
}>) {
    return await db.transaction(async (tx) => {
        let updateData: any = { ...data };
        delete updateData.cronogramas;

        if (data.cronogramas && data.cronogramas.length > 0) {
            const sortedDates = [...data.cronogramas].sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
            updateData.data_inicio = sortedDates[0].data;
            updateData.data_fim = sortedDates[sortedDates.length - 1].data;
        }

        const result = await tx.update(eventos)
            .set({ ...updateData, updated_at: new Date() })
            .where(eq(eventos.id, id))
            .returning();

        if (data.cronogramas) { // Even if empty, clear out old ones
            await tx.delete(cronograma_evento).where(eq(cronograma_evento.evento_id, id));

            if (data.cronogramas.length > 0) {
                const schedulesToInsert = data.cronogramas.map(c => ({
                    evento_id: id,
                    data: c.data,
                    hora_inicio: c.hora_inicio,
                    hora_fim: c.hora_fim,
                    sala: c.sala
                }));

                await validateCronogramaBusinessRules(schedulesToInsert, id);
                await tx.insert(cronograma_evento).values(schedulesToInsert);
            }
        }

        return result[0];
    });
}

export async function deleteEvento(id: string) {
    const result = await db.delete(eventos).where(eq(eventos.id, id)).returning();
    return result[0];
}
