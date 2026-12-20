import "server-only";

import { toolDefinition } from "@tanstack/ai";
import { z } from "zod";
import { emitCatalogSearchMetrics } from "@/lib/observability/aiCatalogMetrics";
import { measureSpan } from "@/lib/observability/measureSpan";
import { getSearchIndex } from "@/lib/search/getSearchIndex";
import { rankSearchItemsForAgent } from "@/lib/search/agentSearch";
import { hybridProductSearch } from "@/lib/ai-catalog/hybridProductSearch";
import { searchProductsDef } from "./searchProductsDef";

export const getUserDataDef = toolDefinition({
  name: "get_user_data",
  description: "Get user information from an authorized data source",
  inputSchema: z.object({
    userId: z.string().meta({ description: "The user ID to look up" }),
  }),
  outputSchema: z.object({
    name: z.string(),
    email: z.email(),
    createdAt: z.string(),
  }),
});

type UserRecord = { name: string; email: string; createdAt: Date };

// The caller must supply a lookup scoped to the authenticated user.
// No user-data tool is exposed by the public chat routes.
export function createGetUserDataTool(
  findAuthorizedUser: (userId: string) => Promise<UserRecord | null>,
) {
  return getUserDataDef.server(async ({ userId }) => {
    const user = await findAuthorizedUser(userId);
    if (!user) throw new Error("User not found");
    return {
      name: user.name,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
    };
  });
}

export const searchProducts = searchProductsDef.server(async ({ query, limit }) => {
  const startedAt = performance.now();
  let outcome: "success" | "error" = "success";
  let hitCount = 0;

  try {
    return await measureSpan(
      "ai_catalog.search",
      {
        "ai_catalog.surface": "agent_tool",
        "ai_catalog.limit": limit,
      },
      async (span) => {
        const index = await getSearchIndex();
        const productGroups = index.groups.filter((group) => group.label === "Produkter");
        const local = rankSearchItemsForAgent(productGroups, query, limit);
        const ranked = await hybridProductSearch(query, productGroups.flatMap(group => group.items), local, limit ?? 10);
        hitCount = ranked.length;
        span.setAttributes({
          "ai_catalog.outcome": "success",
          "ai_catalog.hit_count": hitCount,
        });
        return {
          results: ranked.map(({ title, href }) => ({ title, href })),
        };
      },
    );
  } catch (error) {
    outcome = "error";
    throw error;
  } finally {
    emitCatalogSearchMetrics({
      surface: "agent_tool",
      outcome,
      hitCount,
      durationMs: performance.now() - startedAt,
    });
  }
});
