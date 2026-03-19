import type { Note } from "./sticky-notes";

type CreateNoteInput = Omit<Note, "id">;

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(
  /\/$/,
  ""
);
const NOTES_ENDPOINT = `${API_BASE_URL}/api/notes`;

async function parseJsonResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function fetchNotes(): Promise<Note[]> {
  const response = await fetch(NOTES_ENDPOINT, {
    headers: {
      Accept: "application/json",
    },
  });

  return parseJsonResponse<Note[]>(response);
}

export async function createNote(input: CreateNoteInput): Promise<Note> {
  const response = await fetch(NOTES_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(input),
  });

  return parseJsonResponse<Note>(response);
}
