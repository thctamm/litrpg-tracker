import { CharacterStateSnapshot } from '../types/models';

interface CharacterDetailsProps {
  snapshot?: CharacterStateSnapshot;
  selectedChapterLabel: string;
}

export function CharacterDetails({ snapshot, selectedChapterLabel }: CharacterDetailsProps) {
  if (!snapshot) {
    return (
      <section className="panel">
        <h2>Character overview</h2>
        <p className="muted">Select a character to view their current state.</p>
      </section>
    );
  }

  const { profile, classes, skills, gear, location, notes } = snapshot;

  return (
    <section className="panel">
      <header className="panel-header">
        <div>
          <h2>{profile.name}</h2>
          <p className="muted">State as of {selectedChapterLabel}</p>
        </div>
        <span className="aliases">Aliases: {profile.aliases.join(', ')}</span>
      </header>

      <div className="grid two-columns">
        <div>
          <h3>Classes</h3>
          {classes.length === 0 ? (
            <p className="muted">No classes recorded yet.</p>
          ) : (
            <ul className="pill-list">
              {classes.map((entry) => (
                <li key={`${entry.name}-${entry.level}`} className="pill">
                  <div className="pill-title">
                    {entry.name} — level {entry.level}
                  </div>
                  {entry.note && <div className="muted">{entry.note}</div>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3>Location</h3>
          <p>{location ?? 'Unknown'}</p>
          {notes && <p className="muted">{notes}</p>}
        </div>
      </div>

      <div className="grid two-columns">
        <div>
          <h3>Skills & spells</h3>
          {skills.length === 0 ? (
            <p className="muted">No skills recorded yet.</p>
          ) : (
            <ul className="stack-list">
              {skills.map((skill) => (
                <li key={skill.name}>
                  <div className="pill-title">{skill.name}</div>
                  <div className="muted">{skill.description}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3>Gear</h3>
          {gear.length === 0 ? (
            <p className="muted">No notable gear.</p>
          ) : (
            <ul className="stack-list">
              {gear.map((item) => (
                <li key={item.name}>
                  <div className="pill-title">{item.name}</div>
                  <div className="muted">{item.description}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
