import { ChangeEvent } from 'react';
import { CharacterProfile } from '../types/models';
import { getCharacterIntroductionOrder } from '../utils/state';

interface CharacterListProps {
  characters: CharacterProfile[];
  selectedId?: string;
  onSelect: (id: string) => void;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  showAllCharacters: boolean;
  onToggleShowAll: (value: boolean) => void;
  selectedOrder: number;
}

export function CharacterList({
  characters,
  selectedId,
  onSelect,
  searchTerm,
  onSearchChange,
  showAllCharacters,
  onToggleShowAll,
  selectedOrder
}: CharacterListProps) {
  const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
    onSearchChange(event.target.value);
  };

  const handleToggleAll = (event: ChangeEvent<HTMLInputElement>) => {
    onToggleShowAll(event.target.checked);
  };

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Characters</h2>
          <p className="muted">Pick a character to view their state in the selected chapter.</p>
        </div>
        <label className="toggle">
          <input type="checkbox" checked={showAllCharacters} onChange={handleToggleAll} />
          <span>Show characters introduced after this chapter</span>
        </label>
      </div>
      <div className="field">
        <label htmlFor="character-search">Search</label>
        <input
          id="character-search"
          type="search"
          placeholder="Name or alias"
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>
      <ul className="character-list">
        {characters.map((character) => {
          const introduction = getCharacterIntroductionOrder(character);
          const aheadOfTimeline = introduction > selectedOrder;

          return (
            <li key={character.id} className={selectedId === character.id ? 'selected' : ''}>
              <button onClick={() => onSelect(character.id)} className="character-button">
                <div>
                  <div className="character-name">{character.name}</div>
                  <div className="character-summary">{character.summary}</div>
                  <div className="character-meta">
                    <span>{character.aliases.join(', ')}</span>
                    {aheadOfTimeline && <span className="badge">Future</span>}
                  </div>
                </div>
              </button>
            </li>
          );
        })}
        {characters.length === 0 && <li className="muted">No characters match the current filters.</li>}
      </ul>
    </section>
  );
}
