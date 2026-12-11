
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { ChromaClient } from "chromadb";

dotenv.config();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const chroma = new ChromaClient();

export async function searchDocuments(question) {

    // 1. Connect to the existing ChromaDB collection
    const collection = await chroma.getCollection({
        name: "eninrac_articles"
    });

    // 2. Generate an embedding for the question
    const response = await ai.models.embedContent({
        model: "gemini-embedding-001",
        contents: question
    });

    const questionEmbedding = response.embeddings[0].values;

    // 3. Search ChromaDB
    const searchResults = await collection.query({
        queryEmbeddings: [questionEmbedding],
        nResults: 3,
        include: ["documents", "metadatas", "distances"]
    });

    // 4. Extract the search results
    const documents = searchResults.documents?.[0] || [];
    const distances = searchResults.distances?.[0] || [];
    const metadatas = searchResults.metadatas?.[0] || [];

    // 5. Keep only relevant documents
    const relevantResults = documents
        .map((document, index) => ({
            document,
            distance: distances[index],
            metadata: metadatas[index]
        }))
        .filter(result =>
            result.document &&
            result.distance !== undefined &&
            result.distance <= 0.60
        );

    // 6. Return the retrieved documents
    return relevantResults.map(result => ({
        content: result.document,
        distance: result.distance,
        articleTitle: result.metadata?.articleTitle || "Unknown article",
        section: result.metadata?.section || "Unknown section"
    }));
}
