import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { selectedArtCharacters, selectedIngredientRows } from '../data/mixedLivesArtSelection';
import MixedLivesCharacterPortrait from './MixedLivesCharacterPortrait';
import './mixed-lives-art.css';

interface ArtImage {
  src: string;
  fullSrc?: string;
  width: number;
  height: number;
  alt?: string;
  displayMask?: string;
}

interface SelectedArtwork extends ArtImage {
  name: string;
  alt: string;
  kind: 'character' | 'ingredient';
}

type OpenArtwork = (artwork: SelectedArtwork, trigger: HTMLButtonElement) => void;

function artworkMask(image: ArtImage): CSSProperties | undefined {
  return image.displayMask ? { '--ml-art-image-mask': `url("${image.displayMask}")` } as CSSProperties : undefined;
}

function ArtworkButton({ image, name, kind = 'ingredient', eager = false, onOpen, children }: {
  image: ArtImage;
  name: string;
  kind?: SelectedArtwork['kind'];
  eager?: boolean;
  onOpen: OpenArtwork;
  children?: ReactNode;
}) {
  const alt = image.alt ?? `${name}, a hand-drawn character from Mixed Lives.`;
  return <button
    className="ml-art-image"
    type="button"
    aria-label={`Enlarge ${name}`}
    aria-haspopup="dialog"
    onClick={event => onOpen({ ...image, src: image.fullSrc ?? image.src, name, alt, kind }, event.currentTarget)}
  >
    {children ?? <img src={image.src} alt={alt} width={image.width} height={image.height}
      style={artworkMask(image)}
      loading={eager ? 'eager' : 'lazy'} decoding="async" />}
  </button>;
}

export default function MixedLivesArtPage() {
  const [selectedArtwork, setSelectedArtwork] = useState<SelectedArtwork | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!selectedArtwork) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      if (triggerRef.current?.isConnected) triggerRef.current.focus({ preventScroll: true });
    };
  }, [selectedArtwork]);

  const openArtwork: OpenArtwork = (artwork, trigger) => {
    triggerRef.current = trigger;
    setSelectedArtwork(artwork);
  };

  return <main id="main" className="ml-art-page" tabIndex={-1}>
    <header className="ml-art-introduction">
      <h1>Mixed Lives: Selected 2D Art</h1>
      <p>A selection of the characters and cocktail ingredients I painted in Procreate for <em>Mixed Lives</em>, my original narrative cocktail bar game.</p>
    </header>

    <section className="ml-art-section ml-art-section--characters" aria-labelledby="ml-art-characters-heading">
      <h2 id="ml-art-characters-heading">Characters</h2>
      <div className="ml-art-character-panel">
        {selectedArtCharacters.map(character => <figure className="ml-art-character" key={character.id}>
          <ArtworkButton image={character} name={character.name} kind="character" onOpen={openArtwork}>
            <MixedLivesCharacterPortrait character={character} eager />
          </ArtworkButton>
          <figcaption>{character.name}</figcaption>
        </figure>)}
      </div>
    </section>

    <section className="ml-art-section" aria-labelledby="ml-art-ingredients-heading">
      <h2 id="ml-art-ingredients-heading">Ingredients &amp; mixers</h2>
      <div className="ml-art-ingredient-panel">
        {selectedIngredientRows.map(row => <div className="ml-art-ingredient-row" key={row[0].id}>
          {row.map(ingredient => <figure className="ml-art-ingredient" key={ingredient.id}>
            <div className={`ml-art-ingredient-images${ingredient.images.length > 1 ? ' ml-art-ingredient-images--pair' : ''}`}>
              {ingredient.images.map((image, index) => <ArtworkButton
                key={image.src}
                image={image}
                name={ingredient.images.length > 1 ? `${ingredient.name}, ${index === 0 ? 'whole' : 'cut'}` : ingredient.name}
                onOpen={openArtwork}
              />)}
            </div>
            <figcaption>{ingredient.name}</figcaption>
          </figure>)}
        </div>)}
      </div>
    </section>

    <footer className="ml-art-footer"><Link to="/work/mixed-lives">← Back to Mixed Lives</Link></footer>

    <dialog
      ref={dialogRef}
      className={`ml-art-lightbox${selectedArtwork?.kind === 'character' ? ' ml-art-lightbox--character' : ''}`}
      aria-label={selectedArtwork ? `${selectedArtwork.name}, enlarged artwork` : 'Enlarged artwork'}
      onCancel={event => { event.preventDefault(); setSelectedArtwork(null); }}
      onClick={event => { if (event.target === event.currentTarget) setSelectedArtwork(null); }}
    >
      <button className="ml-art-lightbox-close" type="button" autoFocus onClick={() => setSelectedArtwork(null)}>
        Close <span aria-hidden="true">×</span>
      </button>
      {selectedArtwork && <figure>
        <img src={selectedArtwork.src} alt={selectedArtwork.alt} width={selectedArtwork.width} height={selectedArtwork.height} style={artworkMask(selectedArtwork)} />
        <figcaption>{selectedArtwork.name}</figcaption>
      </figure>}
    </dialog>
  </main>;
}
