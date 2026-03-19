import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDirectory = `${__dirname}/data`;
const dataFile = `${dataDirectory}/notes.json`;
const port = Number(process.env.PORT || 4000);

const seedNotes = [
  {
    id: "java",
    name: "Java",
    content: "From basic to expert",
    link: "https://www.w3schools.com/java/",
    img: "https://th.bing.com/th/id/OIP.vK0JHzKYPBaEEzLuBbxJiAHaEK?w=292&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
  },
  {
    id: "javascript",
    name: "JavaScript",
    content: "From basic to expert",
    link: "https://javascript.info/",
    img: "https://www.squash.io/wp-content/uploads/2023/11/javascript-series.jpg",
  },
  {
    id: "react-js",
    name: "React.JS",
    content: "From basic to expert",
    link: "https://react.dev/reference/react/hooks",
    img: "https://wallpaperaccess.com/full/3949087.jpg",
  },
];

const sendJson = (response, statusCode, payload) => {
  response.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  response.end(JSON.stringify(payload));
};

const readRequestBody = async (request) => {
  let body = "";

  for await (const chunk of request) {
    body += chunk;
  }

  return body;
};

const ensureDataFile = async () => {
  await mkdir(dataDirectory, { recursive: true });

  try {
    await readFile(dataFile, "utf8");
  } catch {
    await writeFile(dataFile, JSON.stringify(seedNotes, null, 2));
  }
};

const readNotes = async () => {
  await ensureDataFile();
  const fileContents = await readFile(dataFile, "utf8");

  try {
    const parsed = JSON.parse(fileContents);
    return Array.isArray(parsed) ? parsed : seedNotes;
  } catch {
    return seedNotes;
  }
};

const writeNotes = async (notes) => {
  await ensureDataFile();
  await writeFile(dataFile, JSON.stringify(notes, null, 2));
};

const validateNoteInput = (value) => {
  if (!value || typeof value !== "object") {
    return { valid: false, message: "Invalid payload." };
  }

  const candidate = value;

  if (
    typeof candidate.name !== "string" ||
    typeof candidate.content !== "string" ||
    typeof candidate.link !== "string" ||
    typeof candidate.img !== "string"
  ) {
    return { valid: false, message: "All note fields must be strings." };
  }

  if (
    !candidate.name.trim() ||
    !candidate.content.trim() ||
    !candidate.link.trim() ||
    !candidate.img.trim()
  ) {
    return { valid: false, message: "All note fields are required." };
  }

  return { valid: true };
};

const server = createServer(async (request, response) => {
  if (!request.url) {
    sendJson(response, 400, { message: "Missing request URL." });
    return;
  }

  const requestUrl = new URL(request.url, `http://${request.headers.host}`);

  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    response.end();
    return;
  }

  if (requestUrl.pathname === "/api/health" && request.method === "GET") {
    sendJson(response, 200, { status: "ok" });
    return;
  }

  if (requestUrl.pathname === "/api/notes" && request.method === "GET") {
    const notes = await readNotes();
    sendJson(response, 200, notes);
    return;
  }

  if (requestUrl.pathname === "/api/notes" && request.method === "POST") {
    try {
      const body = await readRequestBody(request);
      const parsedBody = JSON.parse(body);
      const validation = validateNoteInput(parsedBody);

      if (!validation.valid) {
        sendJson(response, 400, { message: validation.message });
        return;
      }

      const notes = await readNotes();
      const newNote = {
        id: crypto.randomUUID(),
        name: parsedBody.name.trim(),
        content: parsedBody.content.trim(),
        link: parsedBody.link.trim(),
        img: parsedBody.img.trim(),
      };

      const updatedNotes = [newNote, ...notes];

      await writeNotes(updatedNotes);
      sendJson(response, 201, newNote);
      return;
    } catch {
      sendJson(response, 400, { message: "Could not save note." });
      return;
    }
  }

  sendJson(response, 404, { message: "Route not found." });
});

server.listen(port, () => {
  console.log(`Sticky Notes API listening on http://localhost:${port}`);
});
