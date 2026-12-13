import type { PageServerLoad } from "./$types";
import { loadProjects } from "#lib/features/projects/github-projects.server.ts";

export const load = loadProjects satisfies PageServerLoad;
