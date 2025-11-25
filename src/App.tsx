import { useEffect, useMemo, useState } from 'react';
import { ChapterSelector } from './components/ChapterSelector';
import { CharacterDetails } from './components/CharacterDetails';
import { CharacterList } from './components/CharacterList';
import { allSeries } from './data';
import { CharacterProfile, SeriesData } from './types/models';
import {
  computeCharacterState,
  getChapterOrder,
  getDefaultBook,
  getDefaultChapter,
  isCharacterAvailable
} from './utils/state';
import './index.css';

const defaultSeries: SeriesData = allSeries[0];

export function App() {
  const [series] = useState<SeriesData>(defaultSeries);
  const [bookId, setBookId] = useState<string>(getDefaultBook(series).id);
  const [chapterId, setChapterId] = useState<string>(getDefaultChapter(series, getDefaultBook(series).id).id);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showAllCharacters, setShowAllCharacters] = useState<boolean>(false);
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | undefined>(undefined);

  useEffect(() => {
    const firstChapter = getDefaultChapter(series, bookId);
    setChapterId(firstChapter.id);
  }, [bookId, series]);

  const selectedOrder = useMemo(() => getChapterOrder(series, bookId, chapterId), [bookId, chapterId, series]);

  const filteredCharacters: CharacterProfile[] = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return series.characters
      .filter((character) => showAllCharacters || isCharacterAvailable(character, selectedOrder))
      .filter((character) => {
        if (!normalizedSearch) return true;
        const aliasMatch = character.aliases.some((alias) => alias.toLowerCase().includes(normalizedSearch));
        return character.name.toLowerCase().includes(normalizedSearch) || aliasMatch;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [searchTerm, series.characters, selectedOrder, showAllCharacters]);

  useEffect(() => {
    if (!selectedCharacterId && filteredCharacters.length > 0) {
      setSelectedCharacterId(filteredCharacters[0].id);
      return;
    }

    const stillVisible = filteredCharacters.some((character) => character.id === selectedCharacterId);
    if (!stillVisible && filteredCharacters.length > 0) {
      setSelectedCharacterId(filteredCharacters[0].id);
    }
  }, [filteredCharacters, selectedCharacterId]);

  const selectedCharacter = filteredCharacters.find((character) => character.id === selectedCharacterId);
  const selectedChapterLabel = useMemo(() => {
    const bookTitle = series.books.find((book) => book.id === bookId)?.title ?? 'Unknown book';
    const chapterTitle = series.books
      .find((book) => book.id === bookId)
      ?.chapters.find((chapter) => chapter.id === chapterId)?.title;
    return `${bookTitle} / ${chapterTitle ?? 'Unknown chapter'}`;
  }, [bookId, chapterId, series.books]);

  const snapshot = selectedCharacter ? computeCharacterState(selectedCharacter, selectedOrder) : undefined;

  return (
    <main className="container">
      <header className="hero">
        <div>
          <p className="eyebrow">LitRPG Tracker</p>
          <h1>Track character progression for The Wandering Inn</h1>
          <p className="muted">
            Select a book, chapter, and character to view classes, skills, gear, and location as of that moment in
            the story.
          </p>
        </div>
      </header>

      <ChapterSelector
        series={series}
        selectedBookId={bookId}
        selectedChapterId={chapterId}
        onBookChange={setBookId}
        onChapterChange={setChapterId}
      />

      <div className="grid two-columns stretch">
        <CharacterList
          characters={filteredCharacters}
          selectedId={selectedCharacterId}
          onSelect={setSelectedCharacterId}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          showAllCharacters={showAllCharacters}
          onToggleShowAll={setShowAllCharacters}
          selectedOrder={selectedOrder}
        />
        <CharacterDetails snapshot={snapshot} selectedChapterLabel={selectedChapterLabel} />
      </div>
    </main>
  );
}

export default App;
