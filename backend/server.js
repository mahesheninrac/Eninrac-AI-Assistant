import express from "express"
import dotenv from "dotenv"


import { askRAG } from "./rag.js";



dotenv.config()


const app = express()

app.use(express.json());

app.use(express.static("frontend"));

app.post("/chat", async (req, res) => {
    try {
        const userQuestion = req.body?.question
        const history = req.body?.history || []

        console.log("REQUEST BODY:", req.body);
        console.log("USER QUESTION:", userQuestion);
        console.log("HISTory:", history)

        if (!userQuestion || typeof userQuestion !== "string" || !userQuestion.trim()) {
            return res.status(400).json({
                error: "Please provide a valid question"
            });
        }

        const result = await askRAG(userQuestion.trim(), history);
        res.json(result);

    }
    catch (error) {
        console.error("Gemini Error:", error)

        if (res.status === 503) {
            return res.status(503).json({
                error: "This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later."
            })
        }

        if (res.status === 429) {
            return res.status(429).json({
                error: "Gemini API quota exceeded. Please try again later."
            })
        }

        res.status(500).json({
            error: "Failed to generate AI Response"
        })
    }
})

const PORT = 3000

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`)
})