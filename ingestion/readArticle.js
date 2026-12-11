import { readFile } from "fs/promises"

async function readArticle() {
    const content = await readFile(
        "documents/wind-energy-2026.txt",
        "utf8"
    )

    console.log("ARTICLE CONTENT:");
    console.log(content);

    console.log("TOTAL CHARACTERS:", content.length);
}

readArticle().catch(console.error)