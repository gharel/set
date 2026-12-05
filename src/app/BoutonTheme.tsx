import { Contrast, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { changerTheme, useTheme, type Theme } from '@/lib/theme';

const SUIVANT: Record<Theme, Theme> = { systeme: 'light', light: 'dark', dark: 'systeme' };
const NOM: Record<Theme, string> = { systeme: 'Thème du système', light: 'Thème clair', dark: 'Thème sombre' };

/** Bouton de thème à trois états, commun aux outils de gharel.github.io (#bouton-theme). */
export function BoutonTheme() {
  const theme = useTheme();
  const Icone = theme === 'light' ? Sun : theme === 'dark' ? Moon : Contrast;
  return (
    <Button id="bouton-theme" variant="ghost" size="icon" aria-label={NOM[theme]} title={NOM[theme]} onClick={() => changerTheme(SUIVANT[theme])}>
      <Icone aria-hidden="true" />
    </Button>
  );
}
