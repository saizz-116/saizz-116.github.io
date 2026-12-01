import { artCharacters, artIngredients } from './mixedLivesArtAssets';

type CharacterImage = (typeof artCharacters)[number];
export type SelectedArtCharacter = CharacterImage & {
  displayScale: number;
  portraitBounds: readonly [number, number, number, number];
  displayMask: string;
};

// Start with the game's shared sprite scale, with small presentation adjustments
// for the compact contact sheet. Source artwork and the enlarged views stay intact.
const characterFraming = [
  { id: 'morgan', displayScale: 1, portraitBounds: [24, 24, 1298, 1658] },
  { id: 'riley', displayScale: 1.035, portraitBounds: [97, 303, 1478, 1789] },
  { id: 'hazel', displayScale: 1.105, portraitBounds: [200, 12, 1333, 1415] },
  { id: 'nora', displayScale: 1.111, portraitBounds: [90, 87, 983, 1481] },
] as const;
export const selectedArtCharacters: SelectedArtCharacter[] = characterFraming.map(({ id, ...framing }) => ({
  ...artCharacters.find(item => item.id === id)!,
  ...framing,
  displayMask: `/media/mixed-lives/art/characters/${id}-display-mask.svg`,
}));

const ingredientRows = [
  ['gin', 'vodka', 'whiskey', 'rum'],
  ['campari', 'vermouth', 'coffee-liqueur', 'honey'],
  ['syrup', 'coconut-cream', 'cream', 'tonic'],
  ['mint', 'lime', 'orange', 'pineapple'],
];

export const selectedIngredientRows = ingredientRows.map(row => row.map(id => artIngredients.find(ingredient => ingredient.id === id)!));
