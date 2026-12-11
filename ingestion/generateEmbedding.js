
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { readFile } from "node:fs/promises";

dotenv.config();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function generateEmbedding() {

    // Read the chunks JSON file
    const file = await readFile(
        "documents/wind-energy-2026-chunks.json",
        "utf8"
    );

    const chunks = JSON.parse(file);

    // Select the first chunk
    const text = chunks[0].content;

    console.log("TEXT TO EMBED:");
    console.log(text);

    // Generate embedding using Gemini
    const response = await ai.models.embedContent({
        model: "gemini-embedding-001",
        contents: text
    });

    // Extract the numerical vector
    const embedding = response.embeddings[0].values;

    console.log("\nEMBEDDING GENERATED SUCCESSFULLY!");

    console.log("VECTOR DIMENSIONS:", embedding.length);

    console.log("\nFIRST 10 VECTOR VALUES:");
    console.log(embedding.slice(0, 10));
}

generateEmbedding().catch(console.error);
