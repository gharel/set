# ADR 0003 : données locales, sans compte

Date : 5 décembre 2026. Statut : proposé.

## Décision

Toutes les données (profil, progression, journal, sets) restent dans IndexedDB sur l’appareil ; aucun compte, aucune requête réseau après le chargement, aucune mesure d’audience. Export et import JSON pour sauvegarder ou changer d’appareil. Les fichiers importés (XML de rekordbox) sont lus localement et jamais envoyés.

## Conséquences

Pas de synchronisation entre appareils ; rappel d’export dans les réglages (spec 009).
