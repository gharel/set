// Formes d’onde (spec 003) : vue rapprochée défilante des deux pistes l’une sur l’autre (A au-dessus, B en dessous,
// tête de lecture au centre), grille des temps (le 1 de chaque mesure plus marqué, débuts de phrase numérotés),
// hot cues, zone de boucle, zoom à 4 niveaux ; avec prefers-reduced-motion, la forme avance par sauts d’un temps.
// Vue d’ensemble de chaque piste : sections et position ; la toucher à l’arrêt déplace la lecture.
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { moteur, textePosition, useMoteur } from '@/audio';
import { LIBELLES_SECTIONS } from '@/pistes';
import type { TypeSection } from '@/pistes';
import { Button } from '@/components/ui/button';
import type { Voie } from '@/domaine/types';
import { cn } from '@/lib/utils';
import { useMouvementReduit } from './commun';

/** Secondes visibles de part et d’autre… sur toute la largeur, pour chaque niveau de zoom. */
const ZOOMS = [16, 10, 6, 3.5] as const;

interface Couleurs {
  A: string;
  B: string;
  texte: string;
  attenue: string;
  marque: string;
  fond: string;
}

function lireCouleurs(el: Element): Couleurs {
  const s = getComputedStyle(el);
  const v = (nom: string, defaut: string) => s.getPropertyValue(nom).trim() || defaut;
  return {
    A: v('--platine-a', '#3b6fd8'),
    B: v('--platine-b', '#d9822b'),
    texte: v('--foreground', '#111'),
    attenue: v('--muted-foreground', '#777'),
    marque: v('--primary', '#00877a'),
    fond: v('--card', '#fff'),
  };
}

export interface PropsFormesOnde {
  voies: readonly Voie[];
  /** Formes d’onde visibles (sinon un texte « à l’oreille »). */
  formes: boolean;
  /** Grille et numéros de phrase. */
  grille: boolean;
  /** Platines où glisser sur la forme d’onde fait le nudge. */
  nudge?: Partial<Record<Voie, boolean>>;
  hauteur?: number;
  className?: string;
  /** Id du texte qui décrit l’état (positions, décalage). */
  descriptionId?: string;
}

export function FormesOnde({ voies, formes, grille, nudge = {}, hauteur = 120, className, descriptionId }: PropsFormesOnde) {
  const toile = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const reduit = useMouvementReduit();
  const glisse = useRef<{
    voie: Voie;
    x: number;
    minuterie: number | null;
  } | null>(null);

  useEffect(() => {
    const c = toile.current;
    if (!c) return;
    let image = 0;
    let couleurs = lireCouleurs(c);
    let derniereCouleur = performance.now();
    let largeur = 0;
    let haut = 0;
    const ro = new ResizeObserver(() => {
      const r = c.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      largeur = r.width;
      haut = r.height;
      c.width = Math.max(1, Math.round(r.width * dpr));
      c.height = Math.max(1, Math.round(r.height * dpr));
    });
    ro.observe(c);

    const dessiner = () => {
      image = requestAnimationFrame(dessiner);
      const ctx = c.getContext('2d');
      if (!ctx || largeur <= 0) return;
      if (performance.now() - derniereCouleur > 500) {
        couleurs = lireCouleurs(c);
        derniereCouleur = performance.now();
      }
      const dpr = c.width / largeur;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, largeur, haut);
      const W = largeur;
      const H = haut;
      if (!formes) {
        ctx.fillStyle = couleurs.attenue;
        ctx.font = '500 13px "Inter Variable", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Aides visuelles masquées : à l’oreille', W / 2, H / 2);
        return;
      }
      const etat = useMoteur.getState().platines;
      const n = voies.length;
      const hVoie = H / n;
      voies.forEach((voie, k) => {
        const y0 = k * hVoie;
        const p = etat[voie];
        const couleur = couleurs[voie];
        if (p.etat === 'vide' || !p.piste) {
          ctx.fillStyle = couleurs.attenue;
          ctx.font = '500 12px "Inter Variable", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`Platine ${voie} vide`, W / 2, y0 + hVoie / 2);
          return;
        }
        let pos = moteur.position(voie) ?? 0;
        if (reduit) pos = Math.floor(pos);
        const tempo = moteur.tempo(voie) || p.bpmOrigine || 120;
        const pps = W / ZOOMS[zoom];
        const ppb = (pps * 60) / tempo;
        const debut = pos - W / 2 / ppb;
        const fin = pos + W / 2 / ppb;
        const milieu = y0 + hVoie / 2;
        const demi = hVoie / 2 - 3;

        // Boucle
        if (p.boucle) {
          const x1 = W / 2 + (p.boucle.debut - pos) * ppb;
          const x2 = W / 2 + (p.boucle.fin - pos) * ppb;
          ctx.globalAlpha = 0.16;
          ctx.fillStyle = couleurs.marque;
          ctx.fillRect(x1, y0 + 1, x2 - x1, hVoie - 2);
          ctx.globalAlpha = 0.9;
          ctx.fillRect(x1, y0 + 1, 1.5, hVoie - 2);
          ctx.fillRect(x2 - 1.5, y0 + 1, 1.5, hVoie - 2);
          ctx.globalAlpha = 1;
        }

        // Forme d’onde à trois bandes
        const f = p.forme;
        if (f) {
          const res = f.resolution;
          for (let x = 0; x < W; x++) {
            const b0 = debut + x / ppb;
            const b1 = debut + (x + 1) / ppb;
            if (b1 < 0 || b0 >= p.totalTemps) continue;
            const i0 = Math.max(0, Math.floor(b0 * res));
            const i1 = Math.min(f.longueur - 1, Math.max(i0, Math.floor(b1 * res)));
            let g = 0;
            let m = 0;
            let a = 0;
            for (let i = i0; i <= i1; i++) {
              if (f.graves[i] > g) g = f.graves[i];
              if (f.mediums[i] > m) m = f.mediums[i];
              if (f.aigus[i] > a) a = f.aigus[i];
            }
            const hm = Math.max(m, g * 0.6) * demi;
            ctx.globalAlpha = 0.45;
            ctx.fillStyle = couleur;
            ctx.fillRect(x, milieu - hm, 1, hm * 2);
            const hg = g * demi;
            ctx.globalAlpha = 1;
            ctx.fillRect(x, milieu - hg, 1, hg * 2);
            const ha = a * demi * 0.55;
            ctx.globalAlpha = 0.35;
            ctx.fillStyle = couleurs.texte;
            ctx.fillRect(x, milieu - ha, 1, ha * 2);
          }
          ctx.globalAlpha = 1;
        }

        // Grille : temps, mesures, débuts de phrase numérotés
        if (grille) {
          ctx.font = '600 10px "Inter Variable", system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          const pasGrille = ppb < 6 ? 4 : 1;
          for (let b = Math.ceil(debut / pasGrille) * pasGrille; b <= fin; b += pasGrille) {
            if (b < 0 || b > p.totalTemps) continue;
            const x = W / 2 + (b - pos) * ppb;
            const phrase = b % 32 === 0;
            const mesure = b % 4 === 0;
            ctx.fillStyle = couleurs.attenue;
            ctx.globalAlpha = phrase ? 0.9 : mesure ? 0.55 : 0.22;
            const l = phrase ? 2 : mesure ? 1.5 : 1;
            ctx.fillRect(x - l / 2, y0, l, hVoie);
            if (phrase) {
              ctx.globalAlpha = 1;
              ctx.fillStyle = couleurs.texte;
              ctx.fillText(`Phrase ${b / 32 + 1}`, x + 4, y0 + 3);
            }
          }
          ctx.globalAlpha = 1;
        }

        // Hot cues
        p.hotCues.forEach((h, i) => {
          if (h === null || h < debut || h > fin) return;
          const x = W / 2 + (h - pos) * ppb;
          ctx.fillStyle = couleurs.texte;
          ctx.beginPath();
          ctx.moveTo(x - 5, y0 + hVoie);
          ctx.lineTo(x + 5, y0 + hVoie);
          ctx.lineTo(x, y0 + hVoie - 7);
          ctx.closePath();
          ctx.fill();
          ctx.font = '600 10px "Inter Variable", system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'bottom';
          ctx.fillText(String(i + 1), x + 6, y0 + hVoie - 1);
        });

        // Lettre de la platine
        ctx.font = '600 11px "Inter Variable", system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'top';
        ctx.fillStyle = couleur;
        ctx.fillText(voie, W - 6, y0 + 3);
      });
      if (n > 1) {
        ctx.fillStyle = couleurs.attenue;
        ctx.globalAlpha = 0.3;
        ctx.fillRect(0, hVoie - 0.5, W, 1);
        ctx.globalAlpha = 1;
      }
      // Tête de lecture
      ctx.fillStyle = couleurs.texte;
      ctx.fillRect(W / 2 - 1, 0, 2, H);
    };
    image = requestAnimationFrame(dessiner);
    return () => {
      cancelAnimationFrame(image);
      ro.disconnect();
    };
  }, [voies, formes, grille, zoom, reduit]);

  const voieSous = (e: PointerEvent<HTMLCanvasElement>): Voie => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = Math.min(voies.length - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * voies.length)));
    return voies[k];
  };
  const relacher = () => {
    const g = glisse.current;
    if (!g) return;
    if (g.minuterie !== null) clearTimeout(g.minuterie);
    moteur.nudge(g.voie, 0);
    glisse.current = null;
  };
  const appui = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!formes) return;
    const voie = voieSous(e);
    if (!nudge[voie]) return;
    glisse.current = { voie, x: e.clientX, minuterie: null };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const deplacement = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = glisse.current;
    if (!g) return;
    const dx = e.clientX - g.x;
    if (Math.abs(dx) < 2) return;
    g.x = e.clientX;
    // Tirer la forme vers la gauche avance la piste (accélère) ; vers la droite, la retient (freine).
    moteur.nudge(g.voie, dx < 0 ? 1 : -1);
    if (g.minuterie !== null) clearTimeout(g.minuterie);
    g.minuterie = window.setTimeout(() => {
      if (glisse.current === g) {
        moteur.nudge(g.voie, 0);
        g.minuterie = null;
      }
    }, 140);
  };

  const nom = voies.length > 1 ? 'Formes d’onde de A et B' : `Forme d’onde de ${voies[0]}`;
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="relative">
        <canvas
          ref={toile}
          role="img"
          aria-label={formes ? nom : `${nom}\u00a0: masquées`}
          aria-describedby={descriptionId}
          className={cn('block w-full rounded-xl border bg-card', Object.values(nudge).some(Boolean) && formes && 'cursor-ew-resize touch-pan-y')}
          style={{ height: hauteur }}
          onPointerDown={appui}
          onPointerMove={deplacement}
          onPointerUp={relacher}
          onPointerCancel={relacher}
          onLostPointerCapture={relacher}
        />
        {formes && (
          <div className="absolute right-1 bottom-1 flex gap-0.5 rounded-md bg-card/80">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Zoom arrière (zoom ${zoom + 1} sur ${ZOOMS.length})`}
              disabled={zoom === 0}
              onClick={() => setZoom((z) => Math.max(0, z - 1))}
            >
              <ZoomOut aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Zoom avant (zoom ${zoom + 1} sur ${ZOOMS.length})`}
              disabled={zoom === ZOOMS.length - 1}
              onClick={() => setZoom((z) => Math.min(ZOOMS.length - 1, z + 1))}
            >
              <ZoomIn aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Vue d’ensemble ----------------------------------------------------------------------------------------------

const COURTS: Record<TypeSection, string> = {
  intro: 'Intro',
  groove: 'Groove',
  breakdown: 'Break',
  montee: 'Montée',
  drop: 'Drop',
  outro: 'Outro',
};

/** Vue d’ensemble d’une piste : sections et position ; à l’arrêt, la toucher (ou les flèches) déplace la lecture. */
export function VueEnsemble({ voie, permisDeplacer }: { voie: Voie; permisDeplacer: boolean }) {
  const { piste, total, lecture, position } = useMoteur(
    useShallow((s) => ({
      piste: s.platines[voie].piste,
      total: s.platines[voie].totalTemps,
      lecture: s.platines[voie].lecture,
      position: s.platines[voie].position,
    })),
  );
  const reduit = useMouvementReduit();
  if (!piste || total <= 0) return <div className="h-8 rounded-md border border-dashed" aria-hidden="true" />;
  const pos = reduit ? Math.floor(position) : position;
  const peut = permisDeplacer && !lecture;
  const aller = (cible: number) => {
    if (!peut) return;
    moteur.allerA(voie, Math.max(0, Math.min(total - 4, Math.round(cible / 4) * 4)));
  };
  const toucher = (e: PointerEvent<HTMLDivElement>) => {
    if (!peut) return;
    const r = e.currentTarget.getBoundingClientRect();
    aller(((e.clientX - r.left) / r.width) * total);
  };
  const touche = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!peut) return;
    const pas = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 32 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -32 : 0;
    if (e.key === 'Home') aller(0);
    else if (pas) aller(Math.floor(position / 32) * 32 + pas);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={`Vue d’ensemble de la piste ${voie}`}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={Math.max(0, Math.floor(position))}
      aria-valuetext={`${textePosition(position)}${peut ? ', flèches pour avancer ou reculer d’une phrase' : ''}`}
      aria-readonly={!peut || undefined}
      onPointerDown={toucher}
      onKeyDown={touche}
      className={cn('relative flex h-8 gap-0.5 rounded-md outline-none select-none focus-visible:ring-2 focus-visible:ring-ring', peut && 'cursor-pointer')}
    >
      {piste.sections.map((s, i) => (
        <span
          key={i}
          title={LIBELLES_SECTIONS[s.type]}
          className={cn(
            'grid min-w-0 place-items-center overflow-hidden rounded-[4px] px-0.5 text-[10px] leading-none font-medium whitespace-nowrap',
            s.type === 'breakdown'
              ? 'border border-dashed border-input text-muted-foreground'
              : s.type === 'drop'
                ? 'bg-foreground/15 text-foreground'
                : 'bg-muted text-muted-foreground',
          )}
          style={{ flex: s.fin - s.debut }}
        >
          {COURTS[s.type]}
        </span>
      ))}
      <i
        aria-hidden="true"
        className="absolute -top-0.5 -bottom-0.5 -ml-px w-0.5 rounded-[1px] bg-foreground"
        style={{ left: `${Math.min(100, Math.max(0, (pos / total) * 100))}%` }}
      />
    </div>
  );
}
