import { eventos } from "@/db";
import { create_modules_models } from "@/lib/api";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-typebox";
import Elysia from "elysia";

export const insert_evento_schema = createInsertSchema(eventos);
export const select_evento_schema = createSelectSchema(eventos);
export const update_evento_schema = createUpdateSchema(eventos);

export const evento_model = create_modules_models("evento", select_evento_schema);

export const evento_models = new Elysia({
    name: "evento_models",
    tags: ["Eventos"],
    detail: {
        summary: "Data models for event management",
        description: "Data models for creating, updating, and retrieving events.",
        tags: ["Eventos"]
    }
})
    .model({
        create_evento: insert_evento_schema,
        update_evento: update_evento_schema,
        select_evento: select_evento_schema,
        ...evento_model
    });
