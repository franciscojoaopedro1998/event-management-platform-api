
import { eventos, utilizadores, cronograma_evento, atividades, inscricoes, departamentos, alertas, tarefas } from "@/db/schemas";
import { db } from "@/db";
import { eq, sql, desc, and, inArray } from "drizzle-orm";

export async function getDashboardStats(utilizadorId?: string, role?: string) {
    const isEstudante = role === "estudante" && utilizadorId;

    const getCount = async (table: any, condition?: any, joinTable?: any, joinCondition?: any) => {
        let query = db.select({ count: sql<number>`count(*)` }).from(table);
        if (joinTable && joinCondition) {
            query = query.innerJoin(joinTable, joinCondition) as any;
        }
        if (condition) {
            query = query.where(condition) as any;
        }
        const res = await query;
        return Number(res[0]?.count || 0);
    };

    let studentEventIds: string[] = [];
    if (isEstudante) {
        const studentInscricoes = await db.select({ evento_id: inscricoes.evento_id }).from(inscricoes).where(eq(inscricoes.utilizador_id, utilizadorId));
        studentEventIds = studentInscricoes.map(i => i.evento_id as string);
    }

    const eventCondition = isEstudante ? inArray(eventos.id, studentEventIds.length > 0 ? studentEventIds : ["-1"]) : undefined;
    const taskCondition = isEstudante ? inArray(atividades.evento_id, studentEventIds.length > 0 ? studentEventIds : ["-1"]) : undefined;

    const [
        totalEventos,
        totalTarefas,
        tarefasConcluidas,
        tarefasEmExecucao,
        tarefasPendentes,
        totalInscricoes,
        totalUtilizadores,
        alertasNaoLidos
    ] = await Promise.all([
        getCount(eventos, eventCondition),
        getCount(tarefas, taskCondition, atividades, eq(tarefas.atividade_id, atividades.id)),
        getCount(tarefas, and(eq(tarefas.estado, "concluida"), taskCondition), atividades, eq(tarefas.atividade_id, atividades.id)),
        getCount(tarefas, and(eq(tarefas.estado, "em_execucao"), taskCondition), atividades, eq(tarefas.atividade_id, atividades.id)),
        getCount(tarefas, and(eq(tarefas.estado, "pendente"), taskCondition), atividades, eq(tarefas.atividade_id, atividades.id)),
        isEstudante ? getCount(inscricoes, eq(inscricoes.utilizador_id, utilizadorId)) : getCount(inscricoes),
        getCount(utilizadores),
        isEstudante ? getCount(alertas, and(eq(alertas.lido, false), eq(alertas.utilizador_id, utilizadorId))) : getCount(alertas, eq(alertas.lido, false))
    ]);

    const custosQuery = db.select({
        custo_estimado: eventos.custo_estimado,
        custo_real: eventos.custo_real,
    }).from(eventos);

    if (isEstudante) {
        custosQuery.where(inArray(eventos.id, studentEventIds.length > 0 ? studentEventIds : ["-1"]));
    }

    const custos = await custosQuery;
    const custoTotalEstimado = custos.reduce((sum, e) => sum + (parseFloat(e.custo_estimado || "0") || 0), 0);
    const custoTotalReal = custos.reduce((sum, e) => sum + (parseFloat(e.custo_real || "0") || 0), 0);

    return {
        totalEventos,
        totalTarefas,
        tarefasConcluidas,
        tarefasEmExecucao,
        tarefasPendentes,
        totalInscricoes,
        totalUtilizadores,
        alertasNaoLidos,
        custoTotalEstimado,
        custoTotalReal,
    };
}

export async function getEventosRecentes(limit = 5, utilizadorId?: string, role?: string) {
    const isEstudante = role === "estudante" && utilizadorId;

    let query = db.select({
        id: eventos.id,
        nome: eventos.nome,
        descricao: eventos.descricao,
        custo_estimado: eventos.custo_estimado,
        custo_real: eventos.custo_real,
        data_inicio: eventos.data_inicio,
        data_fim: eventos.data_fim,
        responsavel_id: eventos.responsavel_id,
        created_at: eventos.created_at,
    }).from(eventos);

    if (isEstudante) {
        query = query.innerJoin(inscricoes, and(eq(inscricoes.evento_id, eventos.id), eq(inscricoes.utilizador_id, utilizadorId))) as any;
    }

    return await (query as any).orderBy(desc(eventos.created_at)).limit(limit);
}

export async function getTarefasRecentes(limit = 5, utilizadorId?: string, role?: string) {
    const isEstudante = role === "estudante" && utilizadorId;
    const isExecutor = role === "executor" && utilizadorId;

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
        created_at: tarefas.created_at,
    }).from(tarefas);

    if (isEstudante) {
        query = query
            .innerJoin(atividades, eq(tarefas.atividade_id, atividades.id))
            .innerJoin(inscricoes, and(eq(inscricoes.evento_id, atividades.evento_id), eq(inscricoes.utilizador_id, utilizadorId))) as any;
    } else if (isExecutor) {
        query = query.where(eq(tarefas.executor_id, utilizadorId)) as any;
    }

    return await (query as any).orderBy(desc(tarefas.created_at)).limit(limit);
}
