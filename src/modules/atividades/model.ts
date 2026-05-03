import { atividades } from "@/db";
import { create_modules_models } from "@/lib/api";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-typebox";
import Elysia from "elysia";




export const insert_atividade_schema = createInsertSchema(atividades)
export const select_atividade_schema = createSelectSchema(atividades)
export const update_atividade_schema = createUpdateSchema(atividades)

export const atividade_model = create_modules_models("atividade", select_atividade_schema);

export const atividade_models = new Elysia({
    name: "atividade_models",
    tags: ["Atividade"],
    detail: {
        summary: "Data models for country management",
        description: "Data models for creating, updating, and retrieving countries.",
        tags: ["A"]
    }
})
    .model({
        create_atividade: insert_atividade_schema,
        update_atividade: update_atividade_schema,
        select_atividade: select_atividade_schema,
        ...atividade_model
    });
