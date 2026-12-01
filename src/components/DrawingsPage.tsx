import { useEffect, useRef, useState } from 'react';
import './drawings.css';

interface Drawing {
  title: string;
  year: number;
  description: string;
  src: string;
  fullSrc?: string;
  width: number;
  height: number;
  alt: string;
  sticker?: { src: string; width: number; height: number; alt: string };
}

const drawings: Drawing[] = [
  {
    title: 'Kuchipatchi',
    year: 2026,
    description: 'A character from Tamagotchi.',
    src: '/media/drawings/drawing-01.webp',
    width: 1668,
    height: 2388,
    alt: 'Studies of a bright green, round character being held, squeezed, and poked.',
  },
  {
    title: 'Kitten Backyard',
    year: 2026,
    description: 'A gift to my parents, depicting them enjoying dinner outdoors.',
    src: '/media/drawings/drawing-02.webp',
    width: 1668,
    height: 2388,
    alt: 'A garden picnic with two people at a round table, cats, flowers, and skewers on a barbecue.',
  },
  {
    title: 'Baby Hamster Couple',
    year: 2024,
    description: 'A gift to my sister.',
    src: '/media/drawings/drawing-03.webp',
    width: 2480,
    height: 3508,
    alt: 'Hamster sketches, including one sleeping in a hand and a smaller one wearing a pink bow.',
  },
  {
    title: 'Judo Club Poster',
    year: 2025,
    description: 'A poster I designed for DKU Judo Club during my term as club president, featuring stickers I illustrated.',
    src: '/media/drawings/judo-poster.webp',
    fullSrc: '/media/drawings/judo-poster-full.webp',
    width: 1668,
    height: 2388,
    alt: 'Recruitment poster for Duke Kunshan University’s Judo Club, combining club photographs, a corkboard layout, and an illustrated animal sticker.',
    sticker: {
      src: '/media/drawings/judo-sticker.webp',
      width: 1157,
      height: 967,
      alt: 'An illustrated hedgehog and bear practising judo in white uniforms.',
    },
  },
  {
    title: 'Shaolin Temple',
    year: 2025,
    description: 'An impromptu sketch made while watching Shaolin Temple (1976).',
    src: '/media/drawings/drawing-04.webp',
    width: 1173,
    height: 1680,
    alt: 'A monochrome sketch of a martial artist in motion, a young monk, and the Chinese characters for Shaolin Temple.',
  },
  {
    title: 'Forest Friends',
    year: 2024,
    description: 'Another gift to my sister: two original characters based on us, sharing a meal.',
    src: '/media/drawings/drawing-05.webp',
    width: 2388,
    height: 1668,
    alt: 'Two original forest characters sharing a meal beside a large salmon, surrounded by dark green trees.',
  },
];

export default function DrawingsPage() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const selectedDrawing = selectedIndex === null ? null : drawings[selectedIndex];

  useEffect(() => {
    if (selectedIndex === null) return;

    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      if (triggerRef.current?.isConnected) {
        triggerRef.current.focus({ preventScroll: true });
      }
    };
  }, [selectedIndex]);

  return (
    <main id="main" className="drawings-page" tabIndex={-1}>
      <header className="drawings-heading">
        <h1>My Sketch Book</h1>
        <p>Selection of Digital Drawings</p>
      </header>
      <div className="drawings-gallery">
        {drawings.map((drawing, index) => (
          <figure className="drawings-gallery__work" key={drawing.src}>
            <button
              className={`drawings-gallery__item${drawing.width > drawing.height ? ' drawings-gallery__item--landscape' : ''}`}
              type="button"
              aria-label={`View ${drawing.title}`}
              aria-haspopup="dialog"
              onClick={(event) => {
                triggerRef.current = event.currentTarget;
                setSelectedIndex(index);
              }}
            >
              <img
                src={drawing.src}
                alt={drawing.alt}
                width={drawing.width}
                height={drawing.height}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            </button>
            <figcaption><span className="drawings-gallery__title">{drawing.title} ({drawing.year})</span> — {drawing.description}</figcaption>
          </figure>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className={`drawings-lightbox${selectedDrawing?.sticker ? ' drawings-lightbox--poster' : ''}`}
        aria-label={selectedDrawing ? `${selectedDrawing.title}, enlarged drawing` : 'Enlarged drawing'}
        onCancel={(event) => {
          event.preventDefault();
          setSelectedIndex(null);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setSelectedIndex(null);
        }}
      >
        <button
          type="button"
          className="drawings-lightbox__close"
          onClick={() => setSelectedIndex(null)}
          autoFocus
        >
          Close <span aria-hidden="true">×</span>
        </button>
        {selectedDrawing?.sticker ? (
          <div className="drawings-poster-stage">
            <img className="drawings-poster-main" src={selectedDrawing.fullSrc ?? selectedDrawing.src}
              alt={selectedDrawing.alt} width={selectedDrawing.width} height={selectedDrawing.height} />
            <img className="drawings-poster-sticker" src={selectedDrawing.sticker.src}
              alt={selectedDrawing.sticker.alt} width={selectedDrawing.sticker.width} height={selectedDrawing.sticker.height} />
          </div>
        ) : selectedDrawing && (
          <div className="drawings-lightbox__artwork">
            <img
              src={selectedDrawing.fullSrc ?? selectedDrawing.src}
              alt={selectedDrawing.alt}
              width={selectedDrawing.width}
              height={selectedDrawing.height}
            />
          </div>
        )}
      </dialog>
    </main>
  );
}
