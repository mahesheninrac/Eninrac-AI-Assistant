import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { ChromaClient } from "chromadb";

import readline from "readline/promises"
import { stdin, stdout } from "process";

dotenv.config();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

async function searchDocuments() {
    try {
        // Step 1: Connect to ChromaDB
        const client = new ChromaClient();

        // Step 2: Access our existing collection
        const collection = await client.getCollection({
            name: "eninrac_articles",
        });

        // Step 3: Define the user's question
        // const userQuestion =
        //     "Who is the CEO of Eninrac Consulting?";

        const rl = readline.createInterface({
            input: stdin,
            output: stdout
        })

        const userQuestion = await rl.question("\nEnter your Question: ")

        rl.close()

        console.log("\nUSER QUESTION:", userQuestion);

        // Step 4: Generate an embedding for the question
        const response = await ai.models.embedContent({
            model: "gemini-embedding-001",
            contents: userQuestion,
        });

        const questionEmbedding = response.embeddings[0].values;

        console.log("QUESTION VECTOR DIMENSIONS:", questionEmbedding.length);

        // Step 5: Search ChromaDB for similar vectors
        const searchResults = await collection.query({
            queryEmbeddings: [questionEmbedding],
            nResults: 3,
            include: ["documents", "metadatas", "distances"],
        });

        // Step 6: Display retrieved results

        // Step 6: Extract retrieved documents
        const retrievedDocuments = searchResults.documents[0];

        // Step 7: Create an empty context variable
        let context = "";

        // Step 8: Combine all retrieved documents
        for (const document of retrievedDocuments) {
            context += document + "\n\n";
        }

        // Step 9: Display the combined context


        // Step 10: Prepare the prompt for Gemini
        const prompt = `
You are an AI assistant for Eninrac Consulting.

Answer the user's question using ONLY the information
provided in the context below.

If the answer is not available in the context,
clearly say that the information is not available
in the provided documents.

CONTEXT:
${context}

USER QUESTION:
${userQuestion}

Provide a clear and informative answer.
`;

        // Step 11: Send context and question to Gemini
        const geminiResponse = await ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents: prompt,
        });

        // Step 12: Display the final answer
        console.log("\n===== FINAL RAG ANSWER =====");
        console.log(geminiResponse.text);
    } catch (error) {
        console.error("SEARCH ERROR:", error);
    }
}

searchDocuments();
