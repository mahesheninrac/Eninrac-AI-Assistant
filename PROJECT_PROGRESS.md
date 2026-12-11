# Eninrac AI RAG --- Project Progress & Development Notes

Last updated: 30 November 2026

## 1. Project goal

Build a learning-focused Retrieval-Augmented Generation (RAG)
application in JavaScript.

A user will submit a question through a web interface. A Node.js backend
will use a Gemini-powered agent to decide when to call an MCP tool. The
MCP tool will search a ChromaDB vector database, return relevant
document chunks, and Gemini will use those chunks to produce a grounded
text answer with source references where available.

## 2. Planned architecture

``` text
Browser (HTML/CSS/JavaScript)
        |
        | HTTP POST /api/chat
        v
Node.js + Express backend
        |
        v
Gemini agent / orchestration
        |
        | MCP client: list and call tools
        v
MCP server (Node.js)
        |
        | search_documents tool
        v
ChromaDB server (local HTTP service)
        |
        v
Stored document chunks + embeddings + metadata

Gemini response -> Node.js backend -> Browser
```

Document ingestion is a separate workflow:

``` text
Text files -> load documents -> split into chunks
           -> Gemini embeddings -> ChromaDB collection
```

Important: MCP provides a standard way for the AI application to
discover and call tools. The model does not connect directly to
ChromaDB; our Node.js application and MCP server mediate the calls.

## 3. Planned technology stack

  -----------------------------------------------------------------------
  Component               Technology              Responsibility
  ----------------------- ----------------------- -----------------------
  Frontend                HTML, CSS, browser      Chat interface
                          JavaScript              

  Runtime                 Node.js 24              Run application and MCP
                                                  code

  Package manager         npm 11                  Install JavaScript
                                                  dependencies

  AI model                Google Gemini API       Tool selection and
                                                  answer generation

  Embeddings              Google Gemini embedding Convert text and
                          model                   questions into vectors

  MCP                     Official MCP            Expose and call tools
                          TypeScript/JavaScript   
                          SDK                     

  Vector database         ChromaDB 1.4.4          Store and retrieve
                                                  embeddings

  Chroma runtime          Python 3.13 virtual     Run local Chroma server
                          environment             

  Backend                 Express                 HTTP API for frontend
  -----------------------------------------------------------------------

Docker is not installed and is not required for this local learning
setup. ChromaDB will run using its Python CLI.

## 4. Environment confirmed so far

  -----------------------------------------------------------------------
  Item                                Version / status
  ----------------------------------- -----------------------------------
  Operating system                    Windows, PowerShell

  Project location                    `D:\eninrac-ai-rag`

  Node.js                             `v24.14.1`

  npm                                 `11.11.0`

  Python 3.15                         Installed; not selected for this
                                      project's Chroma environment

  Python 3.13                         `3.13.17` installed

  ChromaDB CLI                        `1.4.4`

  Docker                              Not installed; not needed
  -----------------------------------------------------------------------

Python launcher output showed: - Python 3.15 at
`C:\Users\Eninrac\AppData\Local\Python\pythoncore-3.15-64\python.exe` -
Python 3.13 at
`C:\Users\Eninrac\AppData\Local\Python\pythoncore-3.13-64\python.exe`

The Chroma CLI reported `chroma 1.4.4` while the prompt showed
`(.venv)`, indicating the virtual environment was active for that
command. The later `py -0p` and `py -3.13 --version` checks were run
from a prompt without `(.venv)`.

## 5. Project folders created

``` text
D:\eninrac-ai-rag\
├── frontend\
├── backend\
├── mcp-server\
├── ingestion\
├── documents\
├── database\
└── package.json
```

The Node project was initialized using `npm init -y` and configured for
ES modules using:

``` powershell
npm pkg set type=module
```

## 6. Commands already used

``` powershell
node -v
npm -v
python --version
py -0p
py -3.13 --version
chroma --version

mkdir eninrac-ai-rag
cd .\eninrac-ai-rag
npm init -y
npm pkg set type=module

mkdir frontend
mkdir backend
mkdir mcp-server
mkdir ingestion
mkdir documents
mkdir database
```

Python virtual environment and Chroma installation commands
used/planned:

``` powershell
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install chromadb
chroma --version
```

## 7. Current status

### Completed

-   [x] Node.js and npm versions checked.
-   [x] Project directory created.
-   [x] Node project initialized.
-   [x] ES module mode configured.
-   [x] Main project folders created.
-   [x] Python 3.13.17 confirmed installed.
-   [x] ChromaDB CLI 1.4.4 confirmed installed.
-   [x] Docker-free ChromaDB approach selected.

### Not yet verified / pending

-   [ ] Confirm `.venv` uses Python 3.13: run `python --version` while
    `(.venv)` is visible.
-   [ ] Confirm ChromaDB package in the active virtual environment:
    `python -m pip show chromadb`.
-   [ ] Start the ChromaDB server.
-   [ ] Check ChromaDB heartbeat / API endpoint.
-   [ ] Install Node.js project dependencies.
-   [ ] Configure Gemini API key in `.env` (never commit or share this
    key).
-   [ ] Test Gemini API connection.
-   [ ] Build document ingestion pipeline.
-   [ ] Create ChromaDB collection and store embeddings.
-   [ ] Build MCP server and `search_documents` tool.
-   [ ] Connect Gemini agent to MCP client and implement tool-calling
    loop.
-   [ ] Build frontend and end-to-end test.

## 8. Next task --- verify and start ChromaDB

Open PowerShell in `D:\eninrac-ai-rag`.

If the virtual environment is not active, activate it:

``` powershell
.\.venv\Scripts\Activate.ps1
```

Then run these checks:

``` powershell
python --version
python -m pip show chromadb
chroma --version
```

Expected: - The prompt begins with `(.venv)`. - `python --version`
reports Python 3.13.17. - `pip show chromadb` reports the installed
package. - `chroma --version` reports 1.4.4.

Start the local ChromaDB server in this terminal:

``` powershell
chroma run --host 127.0.0.1 --port 8000 --path .\chroma_data
```

Keep this terminal open while the server is running. Chroma's HTTP API
should be available at `http://127.0.0.1:8000`. The API documentation is
typically available at `http://127.0.0.1:8000/docs`.

Use a second PowerShell window for subsequent Node.js commands. Do not
stop the Chroma server while testing the Node.js client.

## 9. Notes and learning principles

-   We are keeping application logic in JavaScript. Python is only used
    to run the ChromaDB server.
-   ChromaDB stores vectors, document text, and metadata. The embedding
    model creates vectors; the database performs similarity retrieval.
-   The loop over retrieved chunks assembles context. The loop itself
    does not generate the AI answer.
-   The AI agent decides whether to call an MCP tool. The MCP server
    executes the tool and returns its result.
-   Keep API keys in `.env`; add `.env` to `.gitignore` before using
    Git.
-   We will work phase by phase and test each component before
    proceeding.

## 10. Official references

-   Chroma documentation: https://docs.trychroma.com/
-   Chroma local server guide:
    https://cookbook.chromadb.dev/running/running-chroma/
-   Chroma JavaScript client: https://docs.trychroma.com/reference/js
-   MCP TypeScript SDK:
    https://github.com/modelcontextprotocol/typescript-sdk
-   Gemini API documentation: https://ai.google.dev/gemini-api/docs

------------------------------------------------------------------------

Update this file at the end of each development session with completed
tasks, exact versions, commands that worked, errors and the next task.
