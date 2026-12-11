
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

import { searchDocuments } from "./searchDocuments.js";

// 1. Create MCP server
const server = new McpServer({
    name: "eninrac-mcp-server",
    version: "1.0.0"
});

// 2. Register document search tool
server.registerTool(
    "search_documents",
    {
        description:
            "Search Eninrac articles and retrieve relevant document sections using semantic search.",

        inputSchema: z.object({
            question: z.string().min(1).describe(
                "The question to search for in Eninrac documents"
            )
        })
    },

    // 3. Execute the tool
    async ({ question }) => {

        const results = await searchDocuments(question);

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(results, null, 2)
                }
            ]
        };
    }
);

// 4. Start MCP server
serveStdio(() => server);

console.error("Eninrac MCP Server started");
