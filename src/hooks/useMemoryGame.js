import { useEffect, useState } from "react";

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function deal(characters, pairs) {
  const picked = shuffle(characters).slice(0, pairs);
  return shuffle([...picked, ...picked]);
}

export function useMemoryGame(characters, pairs, players) {
  const [deck] = useState(() => deal(characters, pairs));
  const [open, setOpen] = useState([]);
  const [done, setDone] = useState([]);
  const [turn, setTurn] = useState(0);
  const [score, setScore] = useState([0, 0]);
  const [tries, setTries] = useState(0);

  // はずれた2まいは、少し見せてから裏に戻す
  useEffect(() => {
    if (open.length !== 2) return;
    const timer = setTimeout(() => {
      setOpen([]);
      if (players === 2) setTurn((t) => 1 - t);
    }, 1200);
    return () => clearTimeout(timer);
  }, [open, players]);

  function flip(i) {
    if (open.length === 2 || open.includes(i) || done.includes(i)) return;
    if (open.length === 0) return setOpen([i]);
    setTries((n) => n + 1);
    const first = open[0];
    if (deck[first].id === deck[i].id) {
      setDone((d) => [...d, first, i]);
      setScore((s) => s.map((v, p) => (p === turn ? v + 1 : v)));
      setOpen([]);
    } else {
      setOpen([first, i]);
    }
  }

  return { deck, open, done, turn, score, tries, flip, finished: done.length === deck.length };
}
