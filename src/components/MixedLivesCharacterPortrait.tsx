import type { CSSProperties } from 'react';
import { selectedArtCharacters } from '../data/mixedLivesArtSelection';
import type { SelectedArtCharacter } from '../data/mixedLivesArtSelection';
import './mixed-lives-character-portrait.css';

const referenceHeight = Math.max(...selectedArtCharacters.map(character => character.portraitBounds[3] - character.portraitBounds[1]));

export default function MixedLivesCharacterPortrait({ character, eager = false, decorative = false }: {
  character: SelectedArtCharacter;
  eager?: boolean;
  decorative?: boolean;
}) {
  const [left, , right, bottom] = character.portraitBounds;
  const scale = 98 * character.displayScale / referenceHeight;
  const style = {
    '--ml-art-character-height': `${scale * character.height}%`,
    '--ml-art-character-top': `${102 - scale * bottom}%`,
    '--ml-art-character-center': `${-50 * (left + right) / character.width}%`,
    '--ml-art-image-mask': `url("${character.displayMask}")`,
  } as CSSProperties;

  return <span className={`ml-character-portrait ml-character-portrait--${character.id}`} style={style}>
    <img className="ml-character-portrait-image" src={character.src} width={character.width} height={character.height}
      alt={decorative ? '' : character.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
  </span>;
}
