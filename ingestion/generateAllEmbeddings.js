
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { readFile, writeFile } from "node:fs/promises";

dotenv.config();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function generateAllEmbeddings() {

    // Step 1: Read all chunks
    const file = await readFile(
        "documents/wind-energy-2026-chunks.json",
        "utf8"
    );

    const chunks = JSON.parse(file);

    console.log("TOTAL CHUNKS:", chunks.length);

    // Step 2: Create an empty array
    const embeddedChunks = [];

    // Step 3: Process each chunk one by one
    for (const [index, chunk] of chunks.entries()) {

        console.log(`Generating embedding for chunk ${index + 1}...`);

        const response = await ai.models.embedContent({
            model: "gemini-embedding-001",
            contents: chunk.content
        });

        const embedding = response.embeddings[0].values;

        // Step 4: Store the embedding and its original information
        embeddedChunks.push({
            id: `wind-article-chunk-${index + 1}`,
            embedding: embedding,
            document: chunk.content,
            metadata: {
                articleTitle: chunk.articleTitle,
                section: chunk.section,
                characterCount: chunk.characterCount
            }
        });

        console.log("Vector dimensions:", embedding.length);
    }

    // Step 5: Save all embeddings
    await writeFile(
        "documents/wind-energy-2026-embeddings.json",
        JSON.stringify(embeddedChunks, null, 2),
        "utf8"
    );

    console.log("\nALL EMBEDDINGS GENERATED SUCCESSFULLY!");
    console.log("TOTAL EMBEDDED CHUNKS:", embeddedChunks.length);
    console.log("Saved to: documents/wind-energy-2026-embeddings.json");
}

generateAllEmbeddings().catch(console.error);
