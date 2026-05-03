import { db } from "@/db/client";
import { alertas } from "@/db/schemas/alerta";
import { tarefas } from "@/db/schemas/tarefa";
import { utilizadores } from "@/db/schemas/auth/utilizador";
import { eq, desc, sql } from "drizzle-orm";

export async function getAlertas(filters?: { utilizador_id?: string; lido?: boolean }) {
    let query = db.select({
        id: alertas.id,
        tipo: alertas.tipo,
        mensagem: alertas.mensagem,
        data_envio: alertas.data_envio,
        lido: alertas.lido,
        tarefa_id: alertas.tarefa_id,
        utilizador_id: alertas.utilizador_id,
        created_at: alertas.created_at,
        tarefa_nome: tarefas.nome,
        utilizador_name: utilizadores.name,
    })
        .from(alertas)
        .leftJoin(tarefas, eq(alertas.tarefa_id, tarefas.id))
        .leftJoin(utilizadores, eq(alertas.utilizador_id, utilizadores.id));

    if (filters?.utilizador_id) {
        query = query.where(eq(alertas.utilizador_id, filters.utilizador_id)) as typeof query;
    }
    if (filters?.lido !== undefined) {
        query = query.where(eq(alertas.lido, filters.lido)) as typeof query;
    }

    return query.orderBy(desc(alertas.created_at));
}

export async function getAlertaById(id: string) {
    const result = await db.select({
        id: alertas.id,
        tipo: alertas.tipo,
        mensagem: alertas.mensagem,
        data_envio: alertas.data_envio,
        lido: alertas.lido,
        tarefa_id: alertas.tarefa_id,
        utilizador_id: alertas.utilizador_id,
        created_at: alertas.created_at,
        tarefa_nome: tarefas.nome,
        utilizador_name: utilizadores.name,
    })
        .from(alertas)
        .leftJoin(tarefas, eq(alertas.tarefa_id, tarefas.id))
        .leftJoin(utilizadores, eq(alertas.utilizador_id, utilizadores.id))
        .where(eq(alertas.id, id));
    return result[0] || null;
}

export async function createAlerta(data: {
    tipo: "email" | "sms" | "whatsapp";
    mensagem: string;
    data_envio?: Date;
    tarefa_id?: string;
    utilizador_id: string;
}) {
    const result = await db.insert(alertas).values({
        tipo: data.tipo,
        mensagem: data.mensagem,
        data_envio: data.data_envio,
        tarefa_id: data.tarefa_id,
        utilizador_id: data.utilizador_id,
    }).returning();
    return result[0];
}

export async function updateAlerta(id: string, data: Partial<{
    tipo: "email" | "sms" | "whatsapp";
    mensagem: string;
    data_envio: Date;
    lido: boolean;
    tarefa_id: string;
    utilizador_id: string;
}>) {
    const result = await db.update(alertas)
        .set(data)
        .where(eq(alertas.id, id))
        .returning();
    return result[0];
}

export async function deleteAlerta(id: string) {
    const result = await db.delete(alertas).where(eq(alertas.id, id)).returning();
    return result[0];
}

export async function markAlertaAsRead(id: string) {
    const result = await db.update(alertas)
        .set({ lido: true })
        .where(eq(alertas.id, id))
        .returning();
    return result[0];
}

export async function getAlertasCount(unreadOnly = true) {
    const count = await db.select({ count: sql`count(*)` }).from(alertas);
    if (unreadOnly) {
        const unread = await db.select({ count: sql`count(*)` }).from(alertas).where(eq(alertas.lido, false));
        return Number(unread[0]?.count || 0);
    }
    return Number(count[0]?.count || 0);
}
