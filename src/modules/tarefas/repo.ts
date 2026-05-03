
import { atividades, db, eventos, tarefas, utilizadores } from "@/db";
import { eq, desc, and } from "drizzle-orm";

export async function getTarefas(filters?: {
    atividade_id?: string;
    executor_id?: string;
    departamento_id?: string | null;
    isAdmin?: boolean;
}) {
    const conditions = [];

    if (filters?.atividade_id) conditions.push(eq(tarefas.atividade_id, filters.atividade_id));
    if (filters?.executor_id) conditions.push(eq(tarefas.executor_id, filters.executor_id));
    if (filters?.departamento_id && !filters?.isAdmin) {
        conditions.push(eq(tarefas.departamento_id, filters.departamento_id));
    }

    let query = db.select({
        id: tarefas.id,
        nome: tarefas.nome,
        descricao: tarefas.descricao,
        valor: tarefas.valor,
        data_inicio: tarefas.data_inicio,
        data_limite: tarefas.data_limite,
        estado: tarefas.estado,
        atividade_id: tarefas.atividade_id,
        executor_id: tarefas.executor_id,
        departamento_id: tarefas.departamento_id,
        executor_nome: utilizadores.name,
        atividade_nome: atividades.nome,
        evento_nome: eventos.nome,
        evento_responsavel_id: eventos.responsavel_id,
    })
        .from(tarefas)
        .leftJoin(utilizadores, eq(tarefas.executor_id, utilizadores.id))
        .leftJoin(atividades, eq(tarefas.atividade_id, atividades.id))
        .leftJoin(eventos, eq(atividades.evento_id, eventos.id));

    if (conditions.length === 1) {
        query = query.where(conditions[0]) as typeof query;
    } else if (conditions.length > 1) {
        query = query.where(and(...conditions)) as typeof query;
    }

    return await query.orderBy(desc(tarefas.data_limite));
}

export async function getTarefaById(id: string) {
    const result = await db.select({
        id: tarefas.id,
        nome: tarefas.nome,
        descricao: tarefas.descricao,
        valor: tarefas.valor,
        data_inicio: tarefas.data_inicio,
        data_limite: tarefas.data_limite,
        estado: tarefas.estado,
        atividade_id: tarefas.atividade_id,
        executor_id: tarefas.executor_id,
        departamento_id: tarefas.departamento_id,
        executor_nome: utilizadores.name,
        atividade_nome: atividades.nome,
        evento_nome: eventos.nome,
        evento_responsavel_id: eventos.responsavel_id,
    })
        .from(tarefas)
        .leftJoin(utilizadores, eq(tarefas.executor_id, utilizadores.id))
        .leftJoin(atividades, eq(tarefas.atividade_id, atividades.id))
        .leftJoin(eventos, eq(atividades.evento_id, eventos.id))
        .where(eq(tarefas.id, id));
    return result[0] || null;
}

export async function createTarefa(data: {
    nome: string;
    descricao?: string;
    valor?: string;
    data_inicio?: Date;
    data_limite?: Date;
    estado?: "pendente" | "em_execucao" | "concluida";
    atividade_id: string;
    executor_id?: string;
    departamento_id?: string | null;
}) {
    const result = await db.insert(tarefas).values({
        nome: data.nome,
        descricao: data.descricao,
        valor: data.valor || "0",
        data_inicio: data.data_inicio,
        data_limite: data.data_limite,
        estado: data.estado || "pendente",
        atividade_id: data.atividade_id,
        executor_id: data.executor_id,
        departamento_id: data.departamento_id ?? null,
    }).returning();
    return result[0];
}

export async function updateTarefa(id: string, data: Partial<{
    nome: string;
    descricao: string;
    valor: string;
    data_inicio: Date;
    data_limite: Date;
    estado: "pendente" | "em_execucao" | "concluida";
    atividade_id: string;
    executor_id: string;
}>) {
    const result = await db.update(tarefas)
        .set({ ...data, updated_at: new Date() })
        .where(eq(tarefas.id, id))
        .returning();
    return result[0];
}

export async function deleteTarefa(id: string) {
    const result = await db.delete(tarefas).where(eq(tarefas.id, id)).returning();
    return result[0];
}

export async function getUtilizadorById(id: string) {
    const result = await db.select()
        .from(utilizadores)
        .where(eq(utilizadores.id, id));
    return result[0] || null;
}
