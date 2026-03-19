import { createServer } from "node:http";
import { query } from "./db.mjs";

const port = Number(process.env.PORT || 4000);
const host = "0.0.0.0";
const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";

const writeJson = (response, statusCode, payload) => {
  response.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": corsOrigin,
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  response.end(JSON.stringify(payload));
};

const writeNoContent = (response) => {
  response.writeHead(204, {
    "Access-Control-Allow-Origin": corsOrigin,
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  response.end();
};

const readRequestBody = async (request) => {
  let body = "";

  for await (const chunk of request) {
    body += chunk;
  }

  return body;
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

  const normalized = {
    name: candidate.name.trim(),
    content: candidate.content.trim(),
    link: candidate.link.trim(),
    img: candidate.img.trim(),
  };

  if (
    !normalized.name ||
    !normalized.content ||
    !normalized.link ||
    !normalized.img
  ) {
    return { valid: false, message: "All note fields are required." };
  }

  return { valid: true, data: normalized };
};

const server = createServer(async (request, response) => {
  if (!request.url) {
    writeJson(response, 400, { message: "Missing request URL." });
    return;
  }

  const requestUrl = new URL(request.url, `http://${request.headers.host ?? "localhost"}`);

  if (request.method === "OPTIONS") {
    writeNoContent(response);
    return;
  }

  if (requestUrl.pathname === "/api/health" && request.method === "GET") {
    try {
      await query("select 1");
      writeJson(response, 200, { status: "ok" });
    } catch {
      writeJson(response, 500, { status: "error" });
    }
    return;
  }

  if (requestUrl.pathname === "/api/notes" && request.method === "GET") {
    try {
      const result = await query(
        "select id, name, content, link, img from notes order by created_at desc"
      );
      writeJson(response, 200, result.rows);
    } catch {
      writeJson(response, 500, { message: "Could not load notes." });
    }
    return;
  }

  if (requestUrl.pathname === "/api/notes" && request.method === "POST") {
    try {
      const body = await readRequestBody(request);
      const parsedBody = JSON.parse(body);
      const validation = validateNoteInput(parsedBody);

      if (!validation.valid) {
        writeJson(response, 400, { message: validation.message });
        return;
      }

      const { name, content, link, img } = validation.data;
      const result = await query(
        `insert into notes (name, content, link, img)
         values ($1, $2, $3, $4)
         returning id, name, content, link, img`,
        [name, content, link, img]
      );

      writeJson(response, 201, result.rows[0]);
    } catch {
      writeJson(response, 400, { message: "Could not save note." });
    }
    return;
  }

  writeJson(response, 404, { message: "Route not found." });
});

server.listen(port, host, () => {
  console.log(`Sticky Notes API listening on http://${host}:${port}`);
});
