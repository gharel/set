// Chaque schéma (spec 001) se dessine : un SVG nommé par son <title>, une légende, aucune couleur écrite en dur.
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { LECONS } from '@/contenu/lecons';
import type { IdSchema } from '@/contenu/types';
import { Schema, SCHEMAS } from './index';

const IDS = Object.keys(SCHEMAS) as IdSchema[];

describe('schémas des leçons', () => {
  it('couvre les 15 identifiants et ceux cités par les leçons', () => {
    expect(IDS).toHaveLength(15);
    for (const l of LECONS) if (l.schema) expect(IDS).toContain(l.schema);
  });

  it.each(IDS)('%s : SVG nommé par son titre, légende, couleurs en jetons', (id) => {
    const { container, unmount } = render(<Schema id={id} />);
    const svg = container.querySelector('svg[role="img"]');
    expect(svg).not.toBeNull();
    const titre = svg!.querySelector('title');
    expect(titre?.textContent?.trim()).toBeTruthy();
    expect(svg!.getAttribute('aria-labelledby')).toBe(titre!.id);
    expect(container.querySelector('figcaption')?.textContent?.trim()).toBeTruthy();
    const html = container.innerHTML;
    expect(html).not.toMatch(/#[0-9a-f]{3,6}\b|rgb\(|hsl\(|oklch\(/i);
    expect(html).not.toMatch(/ [:;!?]/);
    unmount();
  });
});
