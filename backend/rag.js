// This technique is called exponential backoff.
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { ChromaClient } from "chromadb";

dotenv.config();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

export async function askRAG(userQuestion, history = []) {
    try {
        console.log("USER QUESTION:", userQuestion);

        const client = new ChromaClient()

        console.log("Conected to ChromaDB")

        const collection = await client.getCollection({
            name: "eninrac_articles"
        })

        const conversationContext = history
            .slice(0, -1)
            .filter(message =>
                (message.role === "user" || message.role === "assistant") &&
                typeof message.content === "string"
            )
            .map(message => {
                const role = message.role === "user" ? "User" : "Assistant";
                return `${role}: ${message.content}`;
            })
            .join("\n");

        const previousUserQuestions = history
            .slice(0, -1)
            .filter(message =>
                message.role === "user" &&
                typeof message.content === "string"
            )
            .slice(-2)
            .map(message => message.content);

        const retrievalQuery = [
            ...previousUserQuestions,
            userQuestion
        ].join("\n");

        console.log("\nCONTEXTUAL RETRIEVAL QUERY:");
        console.log(retrievalQuery);

        const response = await ai.models.embedContent({
            model: "gemini-embedding-001",
            contents: retrievalQuery
        })

        const questionEmbedding = response.embeddings[0].values

        const searchResults = await collection.query({
            queryEmbeddings: [questionEmbedding],
            nResults: 3,
            include: ["documents", "metadatas", "distances"]
        })

        console.log("DOCUMENT SEARCH COMPLETED!");
        console.log("\nRETRIEVED SOURCE METADATA:");
        console.log(searchResults.metadatas[0]);

        console.log("\nRETRIEVED DOCUMENT DISTANCES:");
        console.log(searchResults.distances[0]);


        // console.log("CONTEXT BUILT SUCCESSFULLY!");

        const retrievedDocuments = searchResults.documents?.[0] || [];
        const distances = searchResults.distances?.[0] || [];
        const retrievedMetadata = searchResults.metadatas?.[0] || [];

        const relevantResults = retrievedDocuments
            .map((document, index) => ({
                document,
                distance: distances[index],
                metadata: retrievedMetadata[index]
            }))
            .filter(result =>
                result.document &&
                result.distance !== undefined &&
                result.distance <= 0.60
            );

        if (relevantResults.length === 0) {
            return {
                answer: "I could not find relevant information in the available Eninrac documents.",
                sources: []
            };
        }

        let context = "";

        for (const result of relevantResults) {
            context += result.document + "\n\n";
        }

        const sources = relevantResults.map(result => ({
            articleTitle: result.metadata?.articleTitle || "Unknown article",
            section: result.metadata?.section || "Unknown section"
        }));
        // console.log("RETRIEVED DOCUMENTS:");

        // Step 7: Prepare the prompt


        const prompt = `
You are an AI assistant for Eninrac Consulting.

Use the conversation history to understand follow-up questions
and references to previous messages.

Answer the user's question using ONLY the information
provided in the context below.

If the answer is not available in the context,
clearly say that the information is not available
in the provided documents.

CONVERSATION HISTORY:
${conversationContext || "No previous conversation."}

RETRIEVED DOCUMENT CONTEXT:
${context}

CURRENT USER QUESTION:
${userQuestion}

Provide a clear and informative answer.
`;

        // Step 8: Generate the final answer
        const geminiResponse = await ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents: prompt
        });

        const answer = geminiResponse.text;

        console.log("RAG ANSWER GENERATED SUCCESSFULLY!");

        // Prepare source references







        // Return answer and sources
        return {
            answer: answer,
            sources: sources
        };


    } catch (error) {
        console.error("RAG ERROR:", error);
        throw error;
    }
}