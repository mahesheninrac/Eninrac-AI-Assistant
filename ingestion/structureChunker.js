
import { readFile } from "node:fs/promises";

async function createChunks() {

    // Read our saved article
    const article = await readFile(
        "documents/wind-energy-2026.txt",
        "utf8"
    );

    // Divide the article into separate blocks
    const blocks = article
        .split(/\n\s*\n/)
        .map(block => block.trim())
        .filter(block => block.length > 0);

    // Store our chunks
    const chunks = [];

    // Track the current heading
    let currentSection = "Introduction";

    // Process every block
    for (const block of blocks) {

        // Identify headings (we will improve this detection later)
        if (block.length < 100) {

            currentSection = block;

            continue;
        }

        // Create a chunk with its heading and content
        chunks.push({
            section: currentSection,
            content: block
        });

    }

    console.log("TOTAL CHUNKS:", chunks.length);

    console.log("\nFIRST 3 CHUNKS:");

    console.log(chunks.slice(0, 3));

}

createChunks().catch(console.error);
