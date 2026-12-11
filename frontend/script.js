
// Step 1: Select HTML elements
const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const chatMessages = document.getElementById("chatMessages");

let conversationHistory = []


// Step 2: Create function to display messages
function addMessage(message, sender) {

    const messageDiv = document.createElement("div");

    messageDiv.classList.add(sender + "-message");

    messageDiv.textContent = message;

    chatMessages.appendChild(messageDiv);

    // Automatically scroll to latest message
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Step 3: Create function to send question
async function sendMessage() {

    const question = userInput.value.trim();

    if (!question) {
        return;
    }

    if (sendButton.disabled) return

    sendButton.disabled = true

    sendButton.textContent = "Sending...";



    // Display user's question
    addMessage(question, "user");

    // Clear input field
    userInput.value = "";



    // Show thinking indicator
    const thinkingMessage = document.createElement("div");
    thinkingMessage.classList.add("bot-message");
    thinkingMessage.textContent = "Thinking...";
    chatMessages.appendChild(thinkingMessage);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {

        // Send question to Express backend
        const response = await fetch("/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                question: question,
                history: conversationHistory
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong");
        }

        // Display AI answer
        thinkingMessage.remove();
        addMessage(data.answer, "bot");

        // Save successful conversation exchange
        conversationHistory.push({
            role: "user",
            content: question
        });

        conversationHistory.push({
            role: "assistant",
            content: data.answer
        });

        // Display source references
        if (data.sources && data.sources.length > 0) {
            const sourceDiv = document.createElement("div");
            sourceDiv.classList.add("bot-message");

            const sourceHeading = document.createElement("strong");
            sourceHeading.textContent = "Sources used:";
            sourceDiv.appendChild(sourceHeading);

            data.sources.forEach((source, index) => {
                const sourceItem = document.createElement("p");

                sourceItem.textContent =
                    `${index + 1}. ${source.articleTitle} — ${source.section}`;

                sourceDiv.appendChild(sourceItem);
            });

            chatMessages.appendChild(sourceDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }

    } catch (error) {
        console.error("CHAT ERROR:", error);
        thinkingMessage.remove();

        addMessage(
            error.message || "Sorry, something went wrong. Please try again.",
            "bot"
        );

    } finally {
        sendButton.disabled = false;
        sendButton.textContent = "Send";
        userInput.focus()
    }
}

// Step 4: Send button click event
sendButton.addEventListener("click", sendMessage);

// Step 5: Press Enter to send question
userInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        sendMessage();
    }

});
