import { departamentos } from "@/db";
import { create_modules_models } from "@/lib/api";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-typebox";
import Elysia from "elysia";

export const insert_departamento_schema = createInsertSchema(departamentos);
export const select_departamento_schema = createSelectSchema(departamentos);
export const update_departamento_schema = createUpdateSchema(departamentos);

export const departamento_model = create_modules_models("departamento", select_departamento_schema);

export const departamento_models = new Elysia({
    name: "departamento_models",
    tags: ["Departamentos"],
    detail: {
        summary: "Data models for department management",
        description: "Data models for creating, updating, and retrieving departments.",
        tags: ["Departamentos"]
    }
})
    .model({
        create_departamento: insert_departamento_schema,
        update_departamento: update_departamento_schema,
        select_departamento: select_departamento_schema,
        ...departamento_model
    });
