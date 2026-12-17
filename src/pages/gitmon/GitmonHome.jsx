import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGitmon } from './GitmonApp';
import { getStarters, createMon, getSpeciesById } from './gitmonEngine';

const STARTERS = getStarters();

const TYPE_LABELS = {
  FILE: 'FILE type — Steady & reliable',
  PROCESS: 'PROCESS type — Fast attacker',
  NETWORK: 'NETWORK type — Defensive tank',
};

const SPRITE_BASE = 'https://raw.githubusercontent.com/msikma/pokesprite/master';
function spriteUrl(pokespriteId, size = 'lg') {
  if (size === 'sm') return `${SPRITE_BASE}/icons/pokemon/regular/${pokespriteId}.png`;
  return `${SPRITE_BASE}/pokemon-gen7x/regular/${pokespriteId}.png`;
}

export default function GitmonHome() {
  const { save, startNewGame } = useGitmon();
  const navigate = useNavigate();
  const [phase, setPhase] = useState('title');
  const [name, setName] = useState('');
  const [selected, setSelected] = useState(null);

  function handleContinue() {
    navigate('/gitmon/overworld');
  }

  function handleNewGame() {
    if (save) {
      setPhase('warn');
    } else {
      setPhase('name');
    }
  }

  function handleNameSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setPhase('starter');
  }

  function handleStarterConfirm() {
    if (!selected) return;
    const starterMon = createMon(selected.id, 5);
    startNewGame(name.trim() || 'Trainer', selected.id, starterMon);
    navigate('/gitmon/overworld');
  }

  // Warning screen
  if (phase === 'warn') {
    return (
      <div className="gm-home">
        <div className="gm-title" style={{ fontSize: 24, color: '#f44336' }}>WARNING</div>
        <div style={{ fontSize: 15, color: '#ccc', textAlign: 'center', lineHeight: 2, maxWidth: 400 }}>
          Starting a new game will permanently erase your current save data.<br/>
          <span style={{ color: '#7ec8e3' }}>{save.playerName || 'Trainer'}</span>'s adventure will be lost.
        </div>
        <div style={{ display: 'flex', gap: 12, width: '100%', marginTop: 16 }}>
          <button className="gm-home-btn" style={{ flex: 1 }} onClick={() => setPhase('name')}>YES, ERASE</button>
          <button className="gm-home-btn" style={{ flex: 1 }} onClick={() => setPhase('title')}>NO, GO BACK</button>
        </div>
      </div>
    );
  }

  // Title screen
  if (phase === 'title') {
    return (
      <div className="gm-home">
        <div className="gm-title">GITMON<br />BLUE</div>
        <div style={{ fontSize: '3.125rem', margin: '4px 0' }}>🌐</div>
        <div className="gm-subtitle">VERSION 1.0</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%', marginTop: 8 }}>
          {save && (
            <button className="gm-home-btn" onClick={handleContinue}>
              CONTINUE
            </button>
          )}
          <button className="gm-home-btn" onClick={handleNewGame}>
            NEW GAME
          </button>
        </div>
        <div className="gm-press-a">PRESS START</div>
      </div>
    );
  }

  // Name entry
  if (phase === 'name') {
    return (
      <div className="gm-home">
        <div style={{ fontSize: 16, color: '#ccc', marginBottom: 8, textAlign: 'center' }}>
          What is your name, trainer?
        </div>
        <form onSubmit={handleNameSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <input
            autoFocus
            value={name}
            onChange={e => setName(e.target.value.slice(0, 10))}
            maxLength={10}
            placeholder="TRAINER"
            style={{
              background: '#050a10',
              border: '1px solid rgba(126,200,227,0.4)',
              borderRadius: 3,
              color: '#e8e8e8',
              fontFamily: "'Press Start 2P', monospace",
              fontSize: 16,
              padding: '8px 10px',
              width: '100%',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          <button className="gm-home-btn" type="submit">CONFIRM NAME</button>
        </form>
      </div>
    );
  }

  // Starter select
  if (phase === 'starter') {
    return (
      <div className="gm-home">
        <div style={{ fontSize: 15, color: '#ccc', marginBottom: 8, textAlign: 'center', lineHeight: 1.8 }}>
          {name}, choose your first Gitmon!
        </div>
        <div className="gm-starter-grid">
          {STARTERS.map(s => (
            <button
              key={s.id}
              className={`gm-starter-card${selected?.id === s.id ? ' selected' : ''}`}
              onClick={() => setSelected(s)}
            >
              <img
                src={spriteUrl(s.pokespriteId)}
                alt={s.name}
                style={{ width: 80, height: 80, objectFit: 'contain' }}
                className="gm-starter-sprite"
              />
              <span className="gm-starter-name">{s.name}</span>
              <span className="gm-starter-type">{s.type}</span>
            </button>
          ))}
        </div>
        {selected && (
          <div style={{ fontSize: 13, color: '#aaa', textAlign: 'center', lineHeight: 1.8, margin: '4px 0' }}>
            {selected.name} — {TYPE_LABELS[selected.type]}<br />
            <span style={{ color: '#777', fontSize: 12 }}>{selected.description}</span>
          </div>
        )}
        <div style={{ display: 'flex', gap: 6, width: '100%' }}>
          <button className="gm-home-btn" style={{ flex: 1, opacity: 0.6 }} onClick={() => setPhase('name')}>
            BACK
          </button>
          <button
            className="gm-home-btn"
            style={{ flex: 1, opacity: selected ? 1 : 0.4 }}
            disabled={!selected}
            onClick={handleStarterConfirm}
          >
            CHOOSE!
          </button>
        </div>
      </div>
    );
  }

  return null;
}
