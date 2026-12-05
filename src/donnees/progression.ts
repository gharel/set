// Écritures de progression partagées par les écrans : état des leçons, essais, séances automatiques (spec 001, 004, 008).
import { LECONS } from '@/contenu/lecons';
import { CATALOGUE } from '@/domaine/exercices/catalogue';
import type { ExerciceLie, OptionsParcours } from '@/domaine/parcours';
import { appliquerEssai, basculerEtape, enregistrerQuiz, marquerFaite, ouvrirLecon, remettreAFaire } from '@/domaine/parcours';
import { cloreSeance, noterActivite, seanceExpiree, type SuiviSeance } from '@/domaine/journal';
import type { Essai } from '@/domaine/types';
import { db, type Seance } from './db';

/** Correspondance leçon → exercices tirée du contenu rédigé (exercice principal puis autres). */
export const EXERCICES_DU_CONTENU: Record<string, ExerciceLie[]> = Object.fromEntries(
  LECONS.map((l) => [l.id, [l.exercice, ...(l.autresExercices ?? [])].filter((e) => e !== undefined).map((e) => ({ exercice: e.id, niveau: e.niveau, variante: e.variante as ExerciceLie['variante'] }))]),
);

/** Options du parcours communes à tous les écrans. */
export const OPTIONS_PARCOURS: OptionsParcours = { exercicesDesLecons: EXERCICES_DU_CONTENU };

export async function ouvrirLeconDb(id: string) {
  const etat = await db.lecons.get(id);
  if (!etat) await db.lecons.put(ouvrirLecon(undefined, id, Date.now()));
  await noterActiviteDb('lecon', `Leçon ${id}`);
}

export async function enregistrerQuizDb(id: string, reussi: boolean) {
  const etat = await db.lecons.get(id);
  await db.lecons.put(enregistrerQuiz(etat, id, reussi, Date.now(), OPTIONS_PARCOURS));
}

export async function marquerFaiteDb(id: string) {
  const etat = await db.lecons.get(id);
  await db.lecons.put(marquerFaite(etat, id, Date.now(), OPTIONS_PARCOURS));
}

export async function remettreAFaireDb(id: string) {
  const etat = await db.lecons.get(id);
  if (etat) await db.lecons.put(remettreAFaire(etat));
}

/** Coche ou décoche une étape d’un onglet logiciel (« serato:2 », « rekordbox:0 »). */
export async function basculerEtapeDb(id: string, etape: string) {
  const etat = (await db.lecons.get(id)) ?? ouvrirLecon(undefined, id, Date.now());
  await db.lecons.put(basculerEtape(etat, etape));
}

/** Enregistre un essai terminé : journal, leçons liées passées « exercice bon », séance automatique. Renvoie son id. */
export async function enregistrerEssaiDb(essai: Essai): Promise<number> {
  const id = await db.transaction('rw', db.essais, db.lecons, async () => {
    const n = await db.essais.add(essai);
    const etats = await db.lecons.toArray();
    const changes = appliquerEssai(etats, essai, OPTIONS_PARCOURS);
    if (changes.length) await db.lecons.bulkPut(changes);
    return n as number;
  });
  await noterActiviteDb('exercice', CATALOGUE[essai.exercice].titre);
  return id;
}

// --- Séance automatique : suivie dans localStorage, enregistrée après 20 min sans activité. ---

const CLE_SUIVI = 'set:suivi-seance';

function lireSuivi(): SuiviSeance | null {
  try {
    return JSON.parse(localStorage.getItem(CLE_SUIVI) ?? 'null') as SuiviSeance | null;
  } catch {
    return null;
  }
}

function ecrireSuivi(s: SuiviSeance | null) {
  try {
    if (s) localStorage.setItem(CLE_SUIVI, JSON.stringify(s));
    else localStorage.removeItem(CLE_SUIVI);
  } catch {
    /* stockage refusé : la séance n’est pas suivie */
  }
}

/** Note une activité ; la séance précédente est enregistrée si elle est close. */
export async function noterActiviteDb(origine: Seance['origine'], theme?: string) {
  const { suivi, terminee } = noterActivite(lireSuivi(), Date.now(), origine, theme);
  ecrireSuivi(suivi);
  if (terminee) await db.seances.add(terminee);
}

/** Au démarrage : enregistre la séance laissée ouverte si elle est close. */
export async function clorePasseeDb() {
  const s = lireSuivi();
  if (s && seanceExpiree(s, Date.now())) {
    ecrireSuivi(null);
    await db.seances.add(cloreSeance(s));
  }
}

/** Ferme tout de suite la séance en cours (bouton « Terminer la séance » ou séance du jour finie). */
export async function terminerSeanceDb() {
  const s = lireSuivi();
  ecrireSuivi(null);
  if (s) await db.seances.add(cloreSeance(s));
}
