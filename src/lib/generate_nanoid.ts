import { nanoid } from "nanoid";

export function generateNanoId() {
    return nanoid(32);
}