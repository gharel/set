// À propos (spec 009) : version, logiciels vérifiés, sources officielles, points à vérifier, licences, données locales.
import { ExternalLink } from 'lucide-react';
import { ESPACE_INSECABLE, fr } from '@/domaine/format';
import { Carte, EnTete } from '@/ecrans/commun/ui';
import { dateIso, VERSIONS_VERIFIEES } from '@/ecrans/commun/libelles';

const SOURCES = [
  { titre: 'rekordbox 7.3.0 : manuel (anglais, PDF)', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf' },
  {
    titre: 'rekordbox : raccourcis clavier par défaut (anglais, PDF de la version 7.0.5)',
    url: 'https://cdn.rekordbox.com/files/20241203185020/rekordbox7.0.5_default_keyboard_shortcut_reference_EN.pdf',
  },
  { titre: 'rekordbox : téléchargement et versions', url: 'https://rekordbox.com/en/download/' },
  { titre: 'rekordbox : plans', url: 'https://rekordbox.com/fr/plan/' },
  { titre: 'Serato DJ Pro : présentation et fonctions', url: 'https://serato.com/dj/pro' },
  { titre: 'Serato DJ Pro 5.0.0 : notes de version', url: 'https://serato.com/dj/pro/downloads/5.0.0/releasenotes' },
  { titre: 'Serato : liste officielle des raccourcis clavier (2020)', url: 'https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/' },
];

/** Points ouverts de docs/LOGICIELS.md § F : à confirmer dans le logiciel avant de les écrire dans une leçon. */
const A_VERIFIER = [
  'Serato DJ, Practice Mode : égaliseur, gain, faders de voie et raccourcis disponibles à l’écran.',
  'rekordbox, plan Free : enregistrement sans matériel (mixeur interne, Master Out).',
  'rekordbox, export XML : format de la tonalité (attribut Tonality) et correspondance exacte entre « Alphanumeric » et la notation 1A-12B.',
  'Serato DJ Pro 5 : raccourcis d’édition de la grille.',
  'Serato DJ Pro : plage du pitch dans le logiciel seul, sans contrôleur.',
  'Serato DJ 5.2 : export de l’historique en .csv, .txt ou .m3u.',
  'Prix en euros des deux logiciels.',
  'Libellés français des boutons dans rekordbox (hors menus) et dans Serato DJ Pro 5.',
];

const LICENCES = [
  { nom: 'Code de Set', licence: 'licence MIT' },
  { nom: 'Composants shadcn/ui', licence: 'licence MIT' },
  { nom: 'Icônes Lucide', licence: 'licence ISC' },
  { nom: 'Police Inter', licence: 'SIL Open Font License 1.1' },
];

function LienExterne({ titre, url }: { titre: string; url: string }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="lien inline-flex items-start gap-1.5 break-words">
      <span className="min-w-0">{titre}</span>
      <ExternalLink className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only">(nouvel onglet)</span>
    </a>
  );
}

export default function APropos() {
  const version = typeof __VERSION__ === 'string' ? __VERSION__ : '';
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <EnTete
        titre="À propos de Set"
        retour={{ vers: '/reglages', libelle: 'Réglages' }}
        sousTitre="Apprendre à mixer la house et l’électro avec Serato DJ ou rekordbox, hors ligne et sans compte."
      />

      <Carte titre="Version">
        <p className="text-sm">
          Set {version}
          {ESPACE_INSECABLE}: application web installable, en français. Tout marche hors ligne après la première visite.
        </p>
        <p className="text-sm">
          {fr(
            `Versions vérifiées pour les leçons : ${VERSIONS_VERIFIEES.serato} et ${VERSIONS_VERIFIEES.rekordbox}, le ${dateIso(VERSIONS_VERIFIEES.le)}.`,
          )}
        </p>
        <p className="text-sm text-muted-foreground">
          Chaque fait sur un logiciel (nom de bouton, raccourci, plan) vient d’une source officielle et porte sa version. Ce qui n’a pas pu être vérifié n’est pas écrit.
        </p>
      </Carte>

      <Carte titre="Sources officielles">
        <ul className="flex flex-col gap-2 text-sm">
          {SOURCES.map((s) => (
            <li key={s.url}>
              <LienExterne titre={fr(s.titre)} url={s.url} />
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">Chaque leçon donne aussi ses propres sources, en bas de sa fiche.</p>
      </Carte>

      <Carte titre="À vérifier dans votre logiciel">
        <p className="text-sm text-muted-foreground">
          {fr('Ces points changent souvent ou n’ont pas de source officielle lisible : Set ne les affirme pas. Regardez-les dans votre logiciel.')}
        </p>
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm">
          {A_VERIFIER.map((t) => (
            <li key={t}>{fr(t)}</li>
          ))}
        </ul>
      </Carte>

      <Carte titre="Musique">
        <p className="text-sm">
          {fr(
            'Toutes les pistes d’entraînement et les démonstrations sont générées dans le navigateur. Aucun morceau ni échantillon sous droits n’est utilisé. Vos propres morceaux restent dans Serato DJ ou rekordbox : Set ne lit jamais vos fichiers audio.',
          )}
        </p>
      </Carte>

      <Carte titre="Licences">
        <ul className="flex flex-col text-sm">
          {LICENCES.map((l) => (
            <li key={l.nom} className="flex flex-wrap justify-between gap-x-3 border-b py-2 last:border-b-0">
              <span>{l.nom}</span>
              <span className="text-muted-foreground">{l.licence}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">Serato DJ et rekordbox sont des marques de leurs éditeurs. Set n’est lié à aucun d’eux.</p>
      </Carte>

      <Carte titre="Vos données">
        <p className="text-sm">Vos données restent sur cet appareil. Set n’a pas de compte, n’envoie rien et ne mesure pas l’audience. Exportez-les dans Réglages pour les garder ou les passer à un autre appareil.</p>
      </Carte>
    </div>
  );
}
