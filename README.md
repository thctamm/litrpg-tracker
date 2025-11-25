# LitRPG Tracker

A proof-of-concept React + TypeScript application for tracking character progression in LitRPG series, starting with **The Wandering Inn**. The tracker lets you select a book/volume, jump to a chapter, and view each character's classes, skills, gear, and location as of that point in the story. A companion ingestion script sketches how to generate and append new data using LLMs.

## Getting started

```bash
npm install
npm run dev
```

Additional scripts:

- `npm run build` — type-check and build the production bundle.
- `npm run preview` — preview a production build locally.
- `npm run lint` — run ESLint on the project.
- `npm run ingest:review` — run the ingestion script in review mode (uses `OPENAI_API_KEY`).

## Project structure

```
src/
  components/   # UI building blocks
  data/         # Series registry used by the app (loads JSON from /data)
  types/        # Shared data shapes
  utils/        # Helpers to compute character state per chapter
public/         # Static assets like the favicon
data/           # Series datasets that can be edited by the ingestion tool
tools/          # Ingestion script for LLM-assisted updates
```

## Data model

Data for each series lives in `data/<series-id>.json` and follows the `SeriesData` shape (`src/types/models.ts`). Each character contains chronological `updates` that represent their state at a given chapter. The UI determines the closest update at or before the selected chapter and displays its classes, skills, gear, location, and notes.

Example (abbreviated):

```json
{
  "id": "wandering-inn",
  "books": [{ "id": "vol-1", "chapters": [{ "id": "ch-1", "order": 1 }] }],
  "characters": [
    {
      "id": "erin-solstice",
      "name": "Erin Solstice",
      "updates": [
        {
          "bookId": "vol-1",
          "chapterId": "ch-1",
          "order": 1,
          "classes": [{ "name": "[Innkeeper]", "level": 1 }],
          "skills": [{ "name": "Basic Cooking", "description": "Can prepare simple meals." }],
          "location": "Ruined inn near Liscor"
        }
      ]
    }
  ]
}
```

## Ingestion workflow

The ingestion utility (`tools/ingest.ts`) outlines how to enrich the dataset using LLM calls and live chapter data.

Key capabilities:

- **Fetch table of contents**: `fetchTableOfContents()` scrapes chapter titles and links from https://wanderinginn.com/table-of-contents.
- **Fetch chapter text**: `fetchChapterContent(<url>)` pulls and normalizes the text of a chapter page.
- **LLM extraction**: `summarizeChapter()` prompts an OpenAI model to produce per-character updates. Provide `OPENAI_API_KEY` in your environment.
- **Review mode**: add `--review` to print proposed updates without touching disk.
- **Incremental writes**: updates are merged into the JSON dataset and sorted by `order` when not in review mode.

Example run (review mode):

```bash
OPENAI_API_KEY=... npm run ingest:review -- --chapter-url https://wanderinginn.com/2020/01/01/chapter-1/
```

You can change the target series with `--series <series-id>`; the script reads/writes `data/<series-id>.json`.
