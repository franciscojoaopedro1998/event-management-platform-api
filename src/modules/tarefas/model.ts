import { tarefas } from "@/db";
import { create_modules_models } from "@/lib/api";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-typebox";
import Elysia from "elysia";

export const insert_tarefa_schema = createInsertSchema(tarefas);
export const select_tarefa_schema = createSelectSchema(tarefas);
export const update_tarefa_schema = createUpdateSchema(tarefas);

export const tarefa_model = create_modules_models("tarefa", select_tarefa_schema);

export const tarefa_models = new Elysia({
    name: "tarefa_models",
    tags: ["Tarefas"],
    detail: {
        summary: "Data models for task management",
        description: "Data models for creating, updating, and retrieving tasks.",
        tags: ["Tarefas"]
    }
})
    .model({
        create_tarefa: insert_tarefa_schema,
        update_tarefa: update_tarefa_schema,
        select_tarefa: select_tarefa_schema,
        ...tarefa_model
    });
