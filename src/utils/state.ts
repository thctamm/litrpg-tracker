import {
  Book,
  CharacterProfile,
  CharacterStateSnapshot,
  Chapter,
  SeriesData
} from '../types/models';

export function getDefaultBook(series: SeriesData): Book {
  return series.books[0];
}

export function getDefaultChapter(series: SeriesData, bookId: string): Chapter {
  const book = series.books.find((entry) => entry.id === bookId);
  if (!book || book.chapters.length === 0) {
    throw new Error(`No chapters found for book ${bookId}`);
  }
  return book.chapters[0];
}

export function findChapter(series: SeriesData, bookId: string, chapterId: string): Chapter | undefined {
  return series.books
    .find((book) => book.id === bookId)
    ?.chapters.find((chapter) => chapter.id === chapterId);
}

export function getChapterOrder(series: SeriesData, bookId: string, chapterId: string): number {
  const chapter = findChapter(series, bookId, chapterId);
  if (!chapter) {
    throw new Error(`Could not locate chapter ${chapterId} in book ${bookId}`);
  }
  return chapter.order;
}

export function getBookChapterPairs(series: SeriesData): { book: Book; chapter: Chapter }[] {
  return series.books.flatMap((book) => book.chapters.map((chapter) => ({ book, chapter })));
}

export function getCharacterIntroductionOrder(profile: CharacterProfile): number {
  return profile.updates.reduce((lowest, update) => Math.min(lowest, update.order), Number.POSITIVE_INFINITY);
}

export function isCharacterAvailable(profile: CharacterProfile, selectedOrder: number): boolean {
  return getCharacterIntroductionOrder(profile) <= selectedOrder;
}

export function computeCharacterState(profile: CharacterProfile, selectedOrder: number): CharacterStateSnapshot {
  const sortedUpdates = [...profile.updates].sort((a, b) => a.order - b.order);

  const state: CharacterStateSnapshot = {
    profile,
    classes: [],
    skills: [],
    gear: []
  };

  for (const update of sortedUpdates) {
    if (update.order > selectedOrder) {
      break;
    }

    if (update.classes) {
      state.classes = update.classes;
    }
    if (update.skills) {
      state.skills = update.skills;
    }
    if (update.gear) {
      state.gear = update.gear;
    }
    if (update.location) {
      state.location = update.location;
    }
    if (update.notes) {
      state.notes = update.notes;
    }
    state.latestUpdate = update;
  }

  return state;
}
