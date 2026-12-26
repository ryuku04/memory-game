export default function Picture({ character }) {
  return character.image ? <img src={character.image} alt="" /> : <span aria-hidden="true">{character.emoji}</span>;
}
