import { db } from "@/db/client";
import { atividades } from "@/db/schemas/atividade";
import { eventos } from "@/db/schemas/evento";
import { utilizadores } from "@/db/schemas/auth/utilizador";
import { eq, desc } from "drizzle-orm";

export async function getAtividades(filters?: { evento_id?: string; departamento_id?: string | null; isAdmin?: boolean }) {
    let query = db.select({
        id: atividades.id,
        nome: atividades.nome,
        descricao: atividades.descricao,
        objetivo_especifico: atividades.objetivo_especifico,
        custo_estimado: atividades.custo_estimado,
        evento_id: atividades.evento_id,
        responsavel_id: atividades.responsavel_id,
        departamento_id: atividades.departamento_id,
        data: atividades.data,
        hora_inicio: atividades.hora_inicio,
        hora_fim: atividades.hora_fim,
        created_at: atividades.created_at,
        updated_at: atividades.updated_at,
        evento_nome: eventos.nome,
        evento_responsavel_id: eventos.responsavel_id,
        responsavel_nome: utilizadores.name,
    })
        .from(atividades)
        .leftJoin(eventos, eq(atividades.evento_id, eventos.id))
        .leftJoin(utilizadores, eq(atividades.responsavel_id, utilizadores.id));

    const conditions = [];
    if (filters?.evento_id) {
        conditions.push(eq(atividades.evento_id, filters.evento_id));
    }
    if (filters?.departamento_id && !filters?.isAdmin) {
        conditions.push(eq(atividades.departamento_id, filters.departamento_id));
    }

    if (conditions.length === 1) {
        query = query.where(conditions[0]) as typeof query;
    } else if (conditions.length > 1) {
        const { and } = await import("drizzle-orm");
        query = query.where(and(...conditions)) as typeof query;
    }

    return query.orderBy(desc(atividades.created_at));
}

export async function getAtividadeById(id: string) {
    const result = await db.select({
        id: atividades.id,
        nome: atividades.nome,
        descricao: atividades.descricao,
        objetivo_especifico: atividades.objetivo_especifico,
        custo_estimado: atividades.custo_estimado,
        evento_id: atividades.evento_id,
        responsavel_id: atividades.responsavel_id,
        departamento_id: atividades.departamento_id,
        data: atividades.data,
        hora_inicio: atividades.hora_inicio,
        hora_fim: atividades.hora_fim,
        created_at: atividades.created_at,
        updated_at: atividades.updated_at,
        evento_nome: eventos.nome,
        evento_responsavel_id: eventos.responsavel_id,
        responsavel_nome: utilizadores.name,
    })
        .from(atividades)
        .leftJoin(eventos, eq(atividades.evento_id, eventos.id))
        .leftJoin(utilizadores, eq(atividades.responsavel_id, utilizadores.id))
        .where(eq(atividades.id, id));
    return result[0] || null;
}

export async function createAtividade(data: {
    nome: string;
    descricao?: string;
    objetivo_especifico?: string;
    custo_estimado?: string;
    evento_id: string;
    responsavel_id?: string;
    departamento_id?: string | null;
    data?: string;
    hora_inicio?: string;
    hora_fim?: string;
}) {
    const result = await db.insert(atividades).values({
        nome: data.nome,
        descricao: data.descricao,
        objetivo_especifico: data.objetivo_especifico,
        custo_estimado: data.custo_estimado || "0",
        data: data.data ? new Date(data.data) : null,
        hora_inicio: data.hora_inicio,
        hora_fim: data.hora_fim,
        evento_id: data.evento_id,
        responsavel_id: data.responsavel_id,
        departamento_id: data.departamento_id ?? null,
    }).returning();
    return result[0];
}

export async function updateAtividade(id: string, data: Partial<{
    nome: string;
    descricao: string;
    objetivo_especifico: string;
    custo_estimado: string;
    evento_id: string;
    responsavel_id: string;
    data: string;
    hora_inicio: string;
    hora_fim: string;
}>) {
    const updateValues: any = { ...data };
    if (data.data) updateValues.data = new Date(data.data);

    const result = await db.update(atividades)
        .set({ ...updateValues, updated_at: new Date() })
        .where(eq(atividades.id, id))
        .returning();
    return result[0];
}

export async function deleteAtividade(id: string) {
    const result = await db.delete(atividades).where(eq(atividades.id, id)).returning();
    return result[0];
}
