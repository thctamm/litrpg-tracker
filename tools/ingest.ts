import fs from 'node:fs';
import path from 'node:path';
import { load as loadHtml } from 'cheerio';
import { OpenAI } from 'openai';
import { CharacterProfile, CharacterUpdate, SeriesData } from '../src/types/models';

interface CliOptions {
  seriesId: string;
  chapterUrl?: string;
  review: boolean;
}

const DATA_DIR = path.resolve(__dirname, '..', 'data');
const TABLE_OF_CONTENTS_URL = 'https://wanderinginn.com/table-of-contents';

function parseArgs(): CliOptions {
  const args = process.argv.slice(2);
  const options: CliOptions = { seriesId: 'wandering-inn', review: false };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--series' && args[index + 1]) {
      options.seriesId = args[index + 1];
      index += 1;
    } else if (arg === '--chapter-url' && args[index + 1]) {
      options.chapterUrl = args[index + 1];
      index += 1;
    } else if (arg === '--review') {
      options.review = true;
    }
  }

  return options;
}

function loadSeriesData(seriesId: string): SeriesData {
  const seriesPath = path.join(DATA_DIR, `${seriesId}.json`);
  const raw = fs.readFileSync(seriesPath, 'utf8');
  return JSON.parse(raw) as SeriesData;
}

function persistSeriesData(seriesId: string, data: SeriesData) {
  const seriesPath = path.join(DATA_DIR, `${seriesId}.json`);
  fs.writeFileSync(seriesPath, JSON.stringify(data, null, 2));
}

export async function fetchTableOfContents(): Promise<{ title: string; href: string }[]> {
  const response = await fetch(TABLE_OF_CONTENTS_URL);
  const html = await response.text();
  const $ = loadHtml(html);

  return $('a')
    .toArray()
    .map((element) => ({ title: $(element).text().trim(), href: $(element).attr('href') ?? '' }))
    .filter((entry) => entry.href.includes('/chapter-'))
    .filter((entry) => entry.title.length > 0);
}

export async function fetchChapterContent(chapterUrl: string): Promise<string> {
  const response = await fetch(chapterUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch chapter content: ${response.status} ${response.statusText}`);
  }
  const html = await response.text();
  const $ = loadHtml(html);
  return $('article').text().replace(/\s+/g, ' ').trim();
}

function findMatchingCharacter(update: CharacterUpdate, characters: CharacterProfile[]): CharacterProfile | undefined {
  if (update.characterId) {
    return characters.find((character) => character.id === update.characterId);
  }
  if (update.characterName) {
    const lowered = update.characterName.toLowerCase();
    return characters.find((character) =>
      character.name.toLowerCase() === lowered || character.aliases.some((alias) => alias.toLowerCase() === lowered)
    );
  }
  return undefined;
}

async function summarizeChapter(
  client: OpenAI,
  chapterText: string,
  knownCharacters: CharacterProfile[]
): Promise<CharacterUpdate[]> {
  const names = knownCharacters.map((character) => character.name).join(', ');
  const prompt = `You are maintaining a LitRPG tracker. Chapter text: ${chapterText.slice(0, 6000)}\nKnown characters: ${names}.\nReturn a JSON object with an 'updates' array. Each update must include characterName, bookId, chapterId, order, classes (name + level), skills (name + description), gear (name + description), location, and notes.`;

  const completion = await client.chat.completions.create({
    model: 'gpt-4.1-mini',
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ],
    response_format: { type: 'json_object' }
  });

  const messageContent = completion.choices[0]?.message?.content;
  if (!messageContent) {
    throw new Error('Unexpected LLM response shape');
  }

  const parsed = JSON.parse(messageContent) as { updates: CharacterUpdate[] };
  return parsed.updates ?? [];
}

function applyCharacterUpdates(series: SeriesData, updates: CharacterUpdate[]): SeriesData {
  updates.forEach((update) => {
    const target = findMatchingCharacter(update, series.characters);
    if (!target) {
      console.warn(`Skipping update because no character matched ${update.characterName ?? update.characterId}`);
      return;
    }
    const normalizedUpdate: CharacterUpdate = { ...update, characterId: target.id };
    target.updates.push(normalizedUpdate);
  });

  series.characters = series.characters.map((character) => ({
    ...character,
    updates: [...character.updates].sort((a, b) => a.order - b.order)
  }));

  return series;
}

async function run() {
  const options = parseArgs();
  const series = loadSeriesData(options.seriesId);
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  if (options.chapterUrl) {
    const chapterText = await fetchChapterContent(options.chapterUrl);
    const proposedUpdates = await summarizeChapter(client, chapterText, series.characters);

    if (options.review) {
      console.log('Proposed updates (review mode):');
      console.dir(proposedUpdates, { depth: null });
      return;
    }

    const nextSeries = applyCharacterUpdates(series, proposedUpdates);
    persistSeriesData(options.seriesId, nextSeries);
    console.log(`Applied ${proposedUpdates.length} updates to ${options.seriesId}.`);
    return;
  }

  const toc = await fetchTableOfContents();
  console.log(`Fetched ${toc.length} table of contents entries.`);
}

run().catch((error) => {
  console.error('Ingestion failed:', error);
  process.exitCode = 1;
});
