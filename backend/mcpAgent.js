import { createInterface } from "readline/promises"
import dotenv from "dotenv";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

import { GoogleGenAI } from "@google/genai";
import { stdin, stdout } from "process";

dotenv.config()

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
})

const rl = createInterface({
    input: process.stdin,
    output: process.stdout
})

const userQuestion = await rl.question("Ask Eninrac AI:")

const client = new Client({
    name: "eninrac-gemini-agent",
    version: "1.0.0"
})

const transport = new StdioClientTransport({
    command: "node",
    args: ['mcp-server/server.js']
})

try {

    await client.connect(transport)

    console.log("Connected to Eninrac MCP Server!");

    // display available mcp tools
    const result = await client.listTools();

    // 5. Convert MCP tools into Gemini function declarations
    const geminiTools = result.tools.map(tool => ({
        name: tool.name,
        description: tool.description,
        parametersJsonSchema: tool.inputSchema
    }))

    // console.log("\nTools available for Gemini:");
    // console.log(JSON.stringify(geminiTools, null, 2));
    const conversation = [{
        role: "user",
        parts: [{ text: userQuestion }]
    }]
    const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: conversation,
        config: {
            tools: [
                {
                    functionDeclarations: geminiTools
                }
            ]
        }
    })

    // console.log("\nGemini function call:");
    // console.log(response.functionCalls);

    const functionCalls = response.functionCalls || [];
    conversation.push(response.candidates[0].content)
    // Check whether Gemini requested a tool
    if (functionCalls.length === 0) {
        console.log("\n===== GEMINI RESPONSE =====");
        console.log(response.text);
    } else {
        const functionResponses = [];

        for (const call of functionCalls) {

            if (call.name === "search_documents") {

                // console.log("\nExecuting MCP Tool:", call.name);
                // console.log("Arguments:", call.args);

                // Execute MCP tool
                const toolResult = await client.callTool({
                    name: call.name,
                    arguments: call.args
                });

                console.log("\nMCP Tool Results:");
                console.log(toolResult.content);

                // Prepare results for Gemini
                functionResponses.push({
                    functionResponse: {
                        name: call.name,
                        id: call.id,
                        response: {
                            results: toolResult.content
                        }
                    }
                });
            }
        }

        // Send retrieved documents back to Gemini
        const finalResponse = await ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents: [
                {
                    role: "user",
                    parts: [{
                        text: userQuestion
                    }]
                },

                // Gemini's original function-call message
                response.candidates[0].content,

                // MCP tool results
                {
                    role: "user",
                    parts: functionResponses
                }
            ]
        });

        // Display Gemini's final answer
        console.log("\n===== FINAL GEMINI ANSWER =====");
        console.log(finalResponse.text);
    }
} catch (error) {
    console.error("MCP Agent Error:", error);


} finally {
    await client.close();
    rl.close()
}
