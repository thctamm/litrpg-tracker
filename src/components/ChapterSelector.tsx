import { Book, SeriesData } from '../types/models';
import { findChapter } from '../utils/state';

interface ChapterSelectorProps {
  series: SeriesData;
  selectedBookId: string;
  selectedChapterId: string;
  onBookChange: (bookId: string) => void;
  onChapterChange: (chapterId: string) => void;
}

export function ChapterSelector({
  series,
  selectedBookId,
  selectedChapterId,
  onBookChange,
  onChapterChange
}: ChapterSelectorProps) {
  const selectedBook: Book | undefined = series.books.find((book) => book.id === selectedBookId);
  const chapters = selectedBook?.chapters ?? [];
  const selectedChapter = selectedBook
    ? findChapter(series, selectedBookId, selectedChapterId) ?? chapters[0]
    : undefined;

  return (
    <section className="panel">
      <div className="grid two-columns">
        <div className="field">
          <label htmlFor="book-select">Book / Volume</label>
          <select
            id="book-select"
            value={selectedBookId}
            onChange={(event) => onBookChange(event.target.value)}
          >
            {series.books.map((book) => (
              <option key={book.id} value={book.id}>
                {book.title}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="chapter-select">Chapter</label>
          <select
            id="chapter-select"
            value={selectedChapter?.id}
            onChange={(event) => onChapterChange(event.target.value)}
          >
            {chapters.map((chapter) => (
              <option key={chapter.id} value={chapter.id}>
                {chapter.title}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}
