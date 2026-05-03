import { inscricoes } from "@/db";
import { create_modules_models } from "@/lib/api";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-typebox";
import Elysia from "elysia";

export const insert_inscricao_schema = createInsertSchema(inscricoes);
export const select_inscricao_schema = createSelectSchema(inscricoes);
export const update_inscricao_schema = createUpdateSchema(inscricoes);

export const inscricao_model = create_modules_models("inscricao", select_inscricao_schema);

export const inscricao_models = new Elysia({
    name: "inscricao_models",
    tags: ["Inscricoes"],
    detail: {
        summary: "Data models for inscription management",
        description: "Data models for creating, updating, and retrieving inscriptions.",
        tags: ["Inscricoes"]
    }
})
    .model({
        create_inscricao: insert_inscricao_schema,
        update_inscricao: update_inscricao_schema,
        select_inscricao: select_inscricao_schema,
        ...inscricao_model
    });
