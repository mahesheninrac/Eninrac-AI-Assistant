
import { ChromaClient } from "chromadb";
import { readFile } from "node:fs/promises";

async function storeEmbeddings() {
    try {
        // Step 1: Connect to ChromaDB
        const client = new ChromaClient();

        console.log("Connected to ChromaDB!");

        // Step 2: Access the collection
        const collection = await client.getOrCreateCollection({
            name: "eninrac_articles"
        });

        console.log("Collection ready:", collection.name);

        // Step 3: Read the embeddings JSON file
        const file = await readFile(
            "documents/wind-energy-2026-embeddings.json",
            "utf8"
        );

        const embeddedChunks = JSON.parse(file);

        console.log("Total embeddings:", embeddedChunks.length);

        // Step 4: Prepare data for ChromaDB
        const ids = embeddedChunks.map(chunk => chunk.id);

        const embeddings = embeddedChunks.map(
            chunk => chunk.embedding
        );

        const documents = embeddedChunks.map(
            chunk => chunk.document
        );

        const metadatas = embeddedChunks.map(
            chunk => chunk.metadata
        );

        // Step 5: Insert data into ChromaDB
        await collection.add({
            ids: ids,
            embeddings: embeddings,
            documents: documents,
            metadatas: metadatas
        });

        console.log("Embeddings stored successfully!");

        // Step 6: Verify stored records
        const totalRecords = await collection.count();

        console.log("TOTAL RECORDS IN CHROMADB:", totalRecords);

    } catch (error) {
        console.error("CHROMADB STORAGE ERROR:", error);
    }
}

storeEmbeddings();
