import { cronograma_evento } from "@/db";
import { create_modules_models } from "@/lib/api";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-typebox";
import Elysia from "elysia";

export const insert_cronograma_schema = createInsertSchema(cronograma_evento);
export const select_cronograma_schema = createSelectSchema(cronograma_evento);
export const update_cronograma_schema = createUpdateSchema(cronograma_evento);

export const cronograma_model = create_modules_models("cronograma", select_cronograma_schema);

export const cronograma_models = new Elysia({
    name: "cronograma_models",
    tags: ["Cronograma"],
    detail: {
        summary: "Data models for schedule management",
        description: "Data models for creating, updating, and retrieving event schedules.",
        tags: ["Cronograma"]
    }
})
    .model({
        create_cronograma: insert_cronograma_schema,
        update_cronograma: update_cronograma_schema,
        select_cronograma: select_cronograma_schema,
        ...cronograma_model
    });
