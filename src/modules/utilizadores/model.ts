import { utilizadores } from "@/db/schemas/auth/utilizador";
import { create_modules_models } from "@/lib/api";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-typebox";
import Elysia from "elysia";

export const insert_utilizador_schema = createInsertSchema(utilizadores);
export const select_utilizador_schema = createSelectSchema(utilizadores);
export const update_utilizador_schema = createUpdateSchema(utilizadores);

export const utilizador_model = create_modules_models("utilizador", select_utilizador_schema);

export const utilizador_models = new Elysia({
    name: "utilizador_models",
    tags: ["Utilizadores"],
    detail: {
        summary: "Data models for user management",
        description: "Data models for creating, updating, and retrieving users.",
        tags: ["Utilizadores"],
    },
})
    .model({
        create_utilizador: insert_utilizador_schema,
        update_utilizador: update_utilizador_schema,
        select_utilizador: select_utilizador_schema,
        ...utilizador_model,
    });
