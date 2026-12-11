
import { readFile, writeFile } from "node:fs/promises";

async function createChunks() {
    const file = await readFile(
        "documents/wind-energy-2026-structured.json",
        "utf8"
    );

    const article = JSON.parse(file);

    // Chunking settings
    const maxChunkSize = 1200;
    const overlapSize = 150;

    const chunks = [];

    let currentSection = "Introduction";
    let currentContent = [];

    // Save the current chunk

    function saveChunk(keepOverlap = false) {
        if (currentContent.length === 0) {
            return;
        }

        const chunkText = currentContent.join("\n\n");

        chunks.push({
            articleTitle: article.title,
            section: currentSection,
            content: chunkText,
            characterCount: chunkText.length
        });

        currentContent = [];

        // Keep the last 150 characters for the next chunk
        if (keepOverlap) {
            const overlapText = chunkText.slice(-overlapSize);

            currentContent.push(overlapText);
        }
    }


    // Process article elements
    for (const element of article.elements) {

        if (element.type === "heading") {

            // Do not carry overlap into a different section
            saveChunk(false);

            currentSection = element.text;

        } else {

            const proposedText = [
                ...currentContent,
                element.text
            ].join("\n\n");

            if (proposedText.length > maxChunkSize) {

                // Save current chunk and retain overlap
                saveChunk(true);

                // Remove overlap paragraphs if necessary
                // to make room for the next paragraph
                while (
                    currentContent.length > 0 &&
                    [
                        ...currentContent,
                        element.text
                    ].join("\n\n").length > maxChunkSize
                ) {
                    currentContent.shift();
                }
            }

            // Add the new paragraph
            currentContent.push(element.text);
        }
    }

    // Save the final chunk
    saveChunk(false);

    // Save chunks to JSON
    await writeFile(
        "documents/wind-energy-2026-chunks.json",
        JSON.stringify(chunks, null, 2),
        "utf8"
    );

    // Display results
    console.log("TOTAL CHUNKS:", chunks.length);

    console.log("\nCHARACTER COUNT OF EACH CHUNK:");

    chunks.forEach((chunk, index) => {
        console.log(
            `Chunk ${index + 1}: ${chunk.characterCount} characters`
        );
    });

    const characterCounts = chunks.map(
        chunk => chunk.characterCount
    );

    const totalCharacters = characterCounts.reduce(
        (total, count) => total + count,
        0
    );

    console.log("\nCHUNK STATISTICS:");
    console.log("Total characters:", totalCharacters);
    console.log(
        "Average characters:",
        (totalCharacters / chunks.length).toFixed(2)
    );
    console.log("Minimum characters:", Math.min(...characterCounts));
    console.log("Maximum characters:", Math.max(...characterCounts));

    console.log("\nFIRST 3 CHUNKS:");
    console.log(chunks.slice(0, 3));

    console.log("\nOVERLAP CHECK:");

    for (let i = 0; i < chunks.length - 1; i++) {
        const currentChunk = chunks[i].content;
        const nextChunk = chunks[i + 1].content;

        const overlapText = currentChunk.slice(-overlapSize);

        const hasOverlap = nextChunk.startsWith(overlapText);

        console.log(
            `Chunk ${i + 1} → Chunk ${i + 2}:`,
            hasOverlap ? "OVERLAP FOUND" : "NO OVERLAP"
        );
    }

    console.log("\nChunks saved successfully!");
}

createChunks().catch(console.error);
