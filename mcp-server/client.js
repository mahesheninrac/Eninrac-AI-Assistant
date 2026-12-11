
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

// 1. Create the MCP client
const client = new Client({
    name: "eninrac-mcp-client",
    version: "1.0.0"
});

// 2. Configure how the client starts the server
const transport = new StdioClientTransport({
    command: "node",
    args: ["mcp-server/server.js"]
});

try {
    // 3. Connect to the MCP server
    await client.connect(transport);
    console.log("Connected to Eninrac MCP Server!");

    // 4. Discover available tools
    const result = await client.listTools();

    console.log("\nAvailable MCP Tools:");

    for (const tool of result.tools) {
        console.log("-", tool.name);
        console.log("  Description:", tool.description);
    }

    // 5. Call our first MCP tool
    const response = await client.callTool({
        name: "search_documents",
        arguments: {
            question: "What is India's wind energy installed capacity?"
        }
    });
    console.log("\nRetrieved Documents:");

    for (const item of response.content) {
        if (item.type === "text") {
            console.log(item.text);
        }
    }

} catch (error) {
    console.error("MCP Client Error:", error);
} finally {
    await client.close();
}
