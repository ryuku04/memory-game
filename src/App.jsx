import { useState } from "react";
import Picture from "./components/Picture";
import { useMemoryGame } from "./hooks/useMemoryGame";
import { PATTERNS } from "./characters";
import { loadPhotos } from "./photos";
import styles from "./App.module.css";

const SIZES = [4, 6, 8];

function App() {
  const [theme, setTheme] = useState(null);
  const [pairs, setPairs] = useState(6);
  const [players, setPlayers] = useState(1);
  const [round, setRound] = useState(0);
  const [error, setError] = useState("");

  async function handlePhotos(e) {
    const input = e.target;
    const characters = await loadPhotos(input.files);
    input.value = "";
    if (characters.length < 2) return setError("しゃしんは2まいいじょう えらんでね");
    setError("");
    setTheme({ characters, isPhoto: true });
  }

  if (theme) {
    return (
      <Game
        key={round}
        isPhoto={theme.isPhoto}
        characters={theme.characters}
        pairs={pairs}
        players={players}
        onAgain={() => setRound((r) => r + 1)}
        onBack={() => setTheme(null)}
      />
    );
  }

  return (
    <main className={styles.scene}>
      <h1 className={styles.title}>よるのもりで<br />かくれんぼ</h1>
      <p className={styles.hint}>なにを さがす？</p>
      <div className={styles.themes}>
        {PATTERNS.map((p) => (
          <button
            key={p.id}
            className={styles.theme}
            onClick={() => setTheme({ characters: p.characters })}
          >
            <span>{p.icon}</span>
            {p.name}
          </button>
        ))}
        <label className={styles.theme}>
          <span>📷</span>しゃしん
          <input className={styles.file} type="file" accept="image/*" multiple onChange={handlePhotos} />
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className={styles.toggles}>
        {/* 1つのボタンを押すたびに切り替える */}
        <button className={styles.pill} onClick={() => setPairs(SIZES[(SIZES.indexOf(pairs) + 1) % SIZES.length])}>
          🍃 {pairs * 2}まい ↻
        </button>
        <button className={styles.pill} onClick={() => setPlayers(3 - players)}>
          {players === 1 ? "🦉 ひとり" : "🦊🐰 ふたり"} ↻
        </button>
      </div>
    </main>
  );
}

function message(players, [fox, rabbit], tries) {
  if (players === 1) return `ぜんぶ みつけた！（${tries}かい）`;
  if (fox === rabbit) return "ひきわけ！";
  return fox > rabbit ? "🦊 きつねの かち！" : "🐰 うさぎの かち！";
}

function Game({ isPhoto, characters, pairs, players, onAgain, onBack }) {
  const { deck, open, done, turn, score, tries, flip, finished } = useMemoryGame(characters, pairs, players);
  // done は2まいずつ増えるので、1まいおきに取れば見つけた順の一覧になる
  const found = done.filter((_, i) => i % 2 === 0).map((i) => deck[i]);

  return (
    <main className={`${styles.scene} ${styles.playing}`}>
      <div className={styles.bar}>
        <button className={styles.pill} onClick={onBack} aria-label="もどる">🏠</button>
        <span aria-live="polite">
          {finished
            ? message(players, score, tries)
            : players === 2
              ? `${turn ? "🐰 うさぎ" : "🦊 きつね"}のばん（${score[0]}・${score[1]}）`
              : `あと ${deck.length / 2 - found.length}こ`}
        </span>
        <button className={styles.pill} onClick={onAgain} aria-label="もういちど">🔁</button>
      </div>
      {isPhoto && (
        <p className={styles.notice}>
          📷 写真はこのブラウザ上だけで使います。アップロードも保存もしません。
        </p>
      )}
      <div className={styles.board}>
        {deck.map((c, i) => {
          const matched = done.includes(i);
          const up = matched || open.includes(i);
          return (
            <button
              key={i}
              className={`${styles.card} ${up ? styles.up : ""} ${matched ? styles.found : ""}`}
              onClick={() => flip(i)}
              aria-label={`カード${i + 1} ${up ? c.name : "うら"}`}
            >
              <span className={styles.inner}>
                <span className={styles.back}>🌙</span>
                <span className={styles.face}>{up && <Picture character={c} />}</span>
              </span>
            </button>
          );
        })}
      </div>
      {finished &&
        Array.from({ length: 24 }, (_, i) => (
          <i
            key={i}
            className={styles.firefly}
            style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 90}%`, animationDelay: `${(i % 8) * -0.5}s` }}
          />
        ))}
      <div className={styles.basket}>
        {found.map((c) => (
          <span key={c.id} className={styles.friend} title={c.name}>
            <Picture character={c} />
          </span>
        ))}
      </div>
    </main>
  );
}

export default App;
