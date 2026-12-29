import { source } from "@/lib/source";
import { createFromSource } from "fumadocs-core/search/server";

export const search = createFromSource(source);
