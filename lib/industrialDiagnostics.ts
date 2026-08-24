export type DiagnosticCategory = 'generator' | 'motor' | 'alternator' | 'voltage' | 'start' | 'overheat' | 'overcurrent' | 'frequency' | 'excitation'

export type DiagnosticStep = {
  id: string
  question: string
  yesNext?: string
  noNext?: string
  yesResult?: DiagnosticResult
  noResult?: DiagnosticResult
  control: string
  measurement: string
  expected: string
  safety: string
}

export type DiagnosticResult = {
  probableCause: string
  correctiveAction: string
  safety: string
}

export const INDUSTRIAL_DIAGNOSTICS: Record<DiagnosticCategory, { title: string; steps: DiagnosticStep[] }> = {
  generator: {
    title: 'Groupe électrogène',
    steps: [
      { id: 'battery', question: 'La batterie est-elle à sa tension nominale et ses bornes sont-elles propres ?', noResult: { probableCause: 'Batterie déchargée ou connexions oxydées', correctiveAction: 'Recharger/remplacer la batterie, nettoyer les bornes et contrôler la masse.', safety: 'Consigner le groupe avant intervention sur le démarreur.' }, control: 'Inspecter les bornes et câbles.', measurement: 'Tension à vide puis pendant le lancement.', expected: '≈ 12 V ou 24 V à vide, sans chute excessive au démarrage.', safety: 'Éviter tout court-circuit aux bornes.' },
      { id: 'starter', question: 'Le démarreur entraîne-t-il le moteur à une vitesse normale ?', noResult: { probableCause: 'Démarreur, solénoïde ou câble de puissance défaillant', correctiveAction: 'Contrôler le solénoïde, la masse, les chutes de tension et le démarreur.', safety: 'Bloquer tout démarrage intempestif.' }, control: 'Écouter le relais et observer le lancement.', measurement: 'Chute de tension sur positif et masse.', expected: 'Chute faible et rotation régulière.', safety: 'Garder les mains éloignées des pièces tournantes.' },
      { id: 'fuel', question: 'Le carburant arrive-t-il correctement au système d’injection ?', noResult: { probableCause: 'Filtre colmaté, prise d’air ou alimentation carburant interrompue', correctiveAction: 'Contrôler niveau, robinet, filtres, durites et purger le circuit.', safety: 'Éliminer les sources d’ignition et absorber les fuites.' }, control: 'Contrôler filtre et circuit basse pression.', measurement: 'Pression/débit selon constructeur.', expected: 'Valeur dans la plage constructeur.', safety: 'Porter des gants et ventiler la zone.' },
    ],
  },
  motor: {
    title: 'Moteur électrique',
    steps: [
      { id: 'motor_supply', question: 'Les trois phases sont-elles présentes et équilibrées au bornier ?', noResult: { probableCause: 'Perte de phase, fusible ou connexion défaillante', correctiveAction: 'Isoler, resserrer/remplacer la connexion ou protection après recherche de défaut.', safety: 'Mesurer uniquement avec un appareil CAT adapté.' }, control: 'Mesurer entre phases et phase-terre.', measurement: 'Tension triphasée.', expected: 'Tensions proches et conformes à la plaque moteur.', safety: 'Consignation obligatoire avant ouverture du bornier.' },
      { id: 'motor_current', question: 'Le courant est-il inférieur ou égal au courant nominal sur chaque phase ?', noResult: { probableCause: 'Surcharge, déséquilibre, défaut mécanique ou moteur endommagé', correctiveAction: 'Réduire la charge, contrôler l’alignement, les roulements et l’isolement.', safety: 'Ne jamais réarmer répétitivement une protection déclenchée.' }, control: 'Mesurer chaque phase sous charge.', measurement: 'Courant RMS et déséquilibre.', expected: 'Courant ≤ In et déséquilibre faible.', safety: 'Utiliser une pince isolée et respecter les distances.' },
    ],
  },
  alternator: { title: 'Alternateur', steps: [{ id: 'alternator_output', question: 'La vitesse et la fréquence sont-elles nominales ?', noResult: { probableCause: 'Régulation moteur ou entraînement instable', correctiveAction: 'Contrôler governor, fréquence, carburant et charge.', safety: 'Ne pas approcher les parties tournantes.' }, control: 'Lire fréquence et régime.', measurement: 'Hz et tr/min.', expected: 'Fréquence conforme à la plaque, stable.', safety: 'Déconnecter les charges sensibles avant essai.' }] },
  voltage: { title: 'Absence de tension', steps: [{ id: 'breaker', question: 'Le disjoncteur de sortie est-il enclenché et la tension est-elle présente en amont ?', noResult: { probableCause: 'Protection déclenchée ou défaut en amont', correctiveAction: 'Isoler la charge et rechercher le défaut avant réarmement.', safety: 'Vérifier l’absence de tension avant intervention.' }, control: 'Tester amont et aval du disjoncteur.', measurement: 'Tension AC.', expected: 'Tension nominale en amont.', safety: 'Procédure de consignation.' }] },
  start: { title: 'Démarrage impossible', steps: [{ id: 'control', question: 'Le circuit de commande autorise-t-il le démarrage ?', noResult: { probableCause: 'Arrêt d’urgence, interverrouillage ou défaut de commande', correctiveAction: 'Contrôler les contacts de sécurité et le code défaut.', safety: 'Ne jamais shunter une sécurité sans procédure constructeur.' }, control: 'Lire les voyants et l’automate.', measurement: 'Tension de commande.', expected: 'Tension conforme au schéma.', safety: 'Consigner avant pontage de mesure.' }] },
  overheat: { title: 'Surchauffe', steps: [{ id: 'coolant', question: 'Le refroidissement est-il correct et le radiateur dégagé ?', noResult: { probableCause: 'Manque de liquide, radiateur colmaté ou ventilation défaillante', correctiveAction: 'Laisser refroidir, contrôler fuite, niveau, ventilateur et nettoyer le radiateur.', safety: 'Ne jamais ouvrir un circuit chaud sous pression.' }, control: 'Inspection visuelle du circuit.', measurement: 'Température et niveaux.', expected: 'Température dans la plage constructeur.', safety: 'Attendre le refroidissement complet.' }] },
  overcurrent: { title: 'Surintensité', steps: [{ id: 'load', question: 'La charge est-elle inférieure à la puissance nominale ?', noResult: { probableCause: 'Surcharge ou court-circuit en aval', correctiveAction: 'Déconnecter les départs, mesurer par circuit et corriger la charge.', safety: 'Ne pas remplacer une protection par un calibre supérieur sans étude.' }, control: 'Lister et isoler les départs.', measurement: 'Courant par phase.', expected: 'Courant ≤ courant nominal.', safety: 'Porter les EPI adaptés à l’arc électrique.' }] },
  frequency: { title: 'Tension / fréquence instables', steps: [{ id: 'frequency_stable', question: 'La fréquence reste-t-elle stable sans charge ?', noResult: { probableCause: 'Régulation de vitesse ou alimentation moteur instable', correctiveAction: 'Contrôler governor, carburant, tringlerie et capteurs.', safety: 'Retirer les charges sensibles avant diagnostic.' }, control: 'Observer la fréquence à vide.', measurement: 'Hz au multimètre ou analyseur.', expected: 'Valeur nominale stable.', safety: 'Utiliser un instrument adapté à la catégorie de mesure.' }] },
  excitation: { title: 'Défaut excitation / AVR', steps: [{ id: 'excitation', question: 'La tension d’excitation est-elle présente au niveau de l’alternateur ?', noResult: { probableCause: 'AVR, fusible, bobinage, diodes tournantes ou câblage défaillant', correctiveAction: 'Contrôler AVR, fusibles, diodes et bobinages selon la procédure constructeur.', safety: 'L’alternateur peut produire une tension dangereuse même à vide.' }, control: 'Contrôler le circuit d’excitation.', measurement: 'Tension et résistance selon schéma.', expected: 'Valeurs dans les tolérances constructeur.', safety: 'Consignation et décharge des condensateurs.' }] },
}
