import { t } from "elysia";
import Elysia from "elysia";
import { create_modules_models } from "@/lib/api";

// Schema para as stats do dashboard (dados agregados de várias tabelas)
export const dashboard_stats_schema = t.Object({
    totalEventos: t.Number(),
    totalTarefas: t.Number(),
    tarefasConcluidas: t.Number(),
    tarefasEmExecucao: t.Number(),
    tarefasPendentes: t.Number(),
    totalInscricoes: t.Number(),
    totalUtilizadores: t.Number(),
    alertasNaoLidos: t.Number(),
    custoTotalEstimado: t.Number(),
    custoTotalReal: t.Number(),
});

// Schema para evento recente (selecção parcial)
export const evento_recente_schema = t.Object({
    id: t.String(),
    nome: t.String(),
    descricao: t.Nullable(t.Optional(t.String())),
    custo_estimado: t.Nullable(t.Optional(t.String())),
    custo_real: t.Nullable(t.Optional(t.String())),
    data_inicio: t.Nullable(t.Optional(t.String())),
    data_fim: t.Nullable(t.Optional(t.String())),
    responsavel_id: t.Nullable(t.Optional(t.String())),
    created_at: t.Nullable(t.Optional(t.String())),
});

// Schema para tarefa recente (selecção parcial)
export const tarefa_recente_schema = t.Object({
    id: t.String(),
    nome: t.String(),
    descricao: t.Nullable(t.Optional(t.String())),
    valor: t.Nullable(t.Optional(t.String())),
    data_inicio: t.Nullable(t.Optional(t.String())),
    data_limite: t.Nullable(t.Optional(t.String())),
    estado: t.Nullable(t.Optional(t.String())),
    atividade_id: t.Nullable(t.Optional(t.String())),
    executor_id: t.Nullable(t.Optional(t.String())),
    created_at: t.Nullable(t.Optional(t.String())),
});

export const dashboard_model = create_modules_models("dashboard_stats", dashboard_stats_schema);

export const dashboard_models = new Elysia({
    name: "dashboard_models",
    tags: ["Dashboard"],
    detail: {
        summary: "Data models for dashboard aggregated data",
        description: "Schemas for dashboard statistics, recent events and recent tasks.",
        tags: ["Dashboard"],
    },
}).model({
    // dashboard_stats: dashboard_stats_schema,
    evento_recente: evento_recente_schema,
    tarefa_recente: tarefa_recente_schema,
    ...dashboard_model,
});
