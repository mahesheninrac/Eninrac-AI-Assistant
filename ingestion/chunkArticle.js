
const article = "India has 57.4 GW wind capacity. Gujarat has 6.95 GW capacity. Karnataka has 16.08 GW capacity.";


const chunkSize = 30;

const overlap = 5;

const step = chunkSize - overlap

const chunks = []

for (let i = 0; i < article.length; i += chunkSize) {
    const chunk = article.slice(i, i + chunkSize)
    chunks.push(chunk)
}

chunks.forEach((chunk, index) => {
    console.log(`Chunk ${index + 1}:`, chunk);
})

console.log(chunks)

console.log("Total chunks:", chunks.length);