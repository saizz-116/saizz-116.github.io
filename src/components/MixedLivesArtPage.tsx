import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { artCharacters, artIngredients } from '../data/mixedLivesArtAssets';
import './mixed-lives-art.css';

interface ArtImage {
  src: string;
  fullSrc?: string;
  width: number;
  height: number;
  alt?: string;
}

interface SelectedArtwork extends ArtImage {
  name: string;
  alt: string;
}

type OpenArtwork = (artwork: SelectedArtwork, trigger: HTMLButtonElement) => void;

function ArtworkButton({ image, name, eager = false, onOpen }: {
  image: ArtImage;
  name: string;
  eager?: boolean;
  onOpen: OpenArtwork;
}) {
  const alt = image.alt ?? `${name}, a hand-drawn character from Mixed Lives.`;
  return <button
    className="ml-art-image"
    type="button"
    aria-label={`Enlarge ${name}`}
    aria-haspopup="dialog"
    onClick={event => onOpen({ ...image, src: image.fullSrc ?? image.src, name, alt }, event.currentTarget)}
  >
    <img src={image.src} alt={alt} width={image.width} height={image.height}
      loading={eager ? 'eager' : 'lazy'} decoding="async" />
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
      <h1>Mixed Lives: Hand-drawn 2D Art</h1>
      <p>I painted these characters and cocktail ingredients in Procreate for <em>Mixed Lives</em>, my original narrative cocktail bar game.</p>
    </header>

    <section className="ml-art-section" aria-labelledby="ml-art-characters-heading">
      <h2 id="ml-art-characters-heading">Characters</h2>
      <div className="ml-art-character-panel" style={{ '--ml-art-character-columns': artCharacters.map(character => `${character.width / character.height}fr`).join(' ') } as CSSProperties}>
        {artCharacters.map(character => <figure className="ml-art-character" key={character.id}>
          <ArtworkButton image={character} name={character.name} eager onOpen={openArtwork} />
          <figcaption>{character.name}</figcaption>
        </figure>)}
      </div>
    </section>

    <section className="ml-art-section" aria-labelledby="ml-art-ingredients-heading">
      <h2 id="ml-art-ingredients-heading">Ingredients &amp; mixers</h2>
      <div className="ml-art-ingredient-panel">
        {artIngredients.map(ingredient => <figure className="ml-art-ingredient" key={ingredient.id}>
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
      </div>
    </section>

    <footer className="ml-art-footer"><Link to="/work/mixed-lives">← Back to Mixed Lives</Link></footer>

    <dialog
      ref={dialogRef}
      className="ml-art-lightbox"
      aria-label={selectedArtwork ? `${selectedArtwork.name}, enlarged artwork` : 'Enlarged artwork'}
      onCancel={event => { event.preventDefault(); setSelectedArtwork(null); }}
      onClick={event => { if (event.target === event.currentTarget) setSelectedArtwork(null); }}
    >
      <button className="ml-art-lightbox-close" type="button" autoFocus onClick={() => setSelectedArtwork(null)}>
        Close <span aria-hidden="true">×</span>
      </button>
      {selectedArtwork && <figure>
        <img src={selectedArtwork.src} alt={selectedArtwork.alt} width={selectedArtwork.width} height={selectedArtwork.height} />
        <figcaption>{selectedArtwork.name}</figcaption>
      </figure>}
    </dialog>
  </main>;
}
