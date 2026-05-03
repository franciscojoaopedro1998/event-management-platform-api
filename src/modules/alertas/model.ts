import { alertas } from "@/db";
import { create_modules_models } from "@/lib/api";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-typebox";
import Elysia from "elysia";

export const insert_alerta_schema = createInsertSchema(alertas);
export const select_alerta_schema = createSelectSchema(alertas);
export const update_alerta_schema = createUpdateSchema(alertas);

export const alerta_model = create_modules_models("alerta", select_alerta_schema);

export const alerta_models = new Elysia({
    name: "alerta_models",
    tags: ["Alertas"],
    detail: {
        summary: "Data models for alert management",
        description: "Data models for creating, updating, and retrieving alerts.",
        tags: ["Alertas"]
    }
})
    .model({
        create_alerta: insert_alerta_schema,
        update_alerta: update_alerta_schema,
        select_alerta: select_alerta_schema,
        ...alerta_model
    });
