import { stdin, stdout } from "process"
import readline from "readline/promises"
const rl = readline.createInterface({
    input: stdin,
    output: stdout
})

const userQuestion = await rl.question("Enter your question: ")

console.log("\nYour Question: ")
console.log(userQuestion)

rl.close()