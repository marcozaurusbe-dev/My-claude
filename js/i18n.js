// Langue de l'interface (anglais par défaut, français en option).
// Les terminaux simulés restent toujours en anglais, comme en vrai.
window.CTF = window.CTF || {};

CTF.langue = localStorage.getItem('ctf-langue') === 'fr' ? 'fr' : 'en';

CTF.changerLangue = (l) => {
  CTF.langue = l;
  localStorage.setItem('ctf-langue', l);
  document.documentElement.lang = l;
};
document.documentElement.lang = CTF.langue;

// Choisit la bonne langue dans un texte { en, fr } (ou renvoie le texte tel quel).
CTF.tr = (x) => (x && typeof x === 'object' ? x[CTF.langue] ?? x.en : x);

// Textes de l'interface. Les fonctions reçoivent des valeurs à insérer.
const T = {
  choisirCategorie: { en: 'Choose a category', fr: 'Choisis une catégorie' },
  introAccueil: {
    en: 'Solve puzzles in simulated labs to get to know your environment better.',
    fr: 'Résous des énigmes dans des labos simulés pour mieux connaître ton environnement.',
  },
  categories: { en: 'Categories', fr: 'Catégories' },
  jeux: { en: (n) => `${n} game${n > 1 ? 's' : ''}`, fr: (n) => `${n} jeu${n > 1 ? 'x' : ''}` },
  flags: { en: (a, b, p) => `${a}/${b} flags · ${p} pts`, fr: (a, b, p) => `${a}/${b} flags · ${p} pts` },
  termine: { en: (p) => `🎉 Well done, game complete! ${p} pts`, fr: (p) => `🎉 Bravo, jeu terminé ! ${p} pts` },
  question: { en: 'Question', fr: 'Question' },
  debloque: { en: (n) => `Unlocks after question ${n}.`, fr: (n) => `Se débloque après la question ${n}.` },
  reponse: { en: 'Your answer', fr: 'Ta réponse' },
  valider: { en: 'Submit', fr: 'Valider' },
  dansConsole: { en: '➜ Do it in the terminal.', fr: '➜ Réponds dans la console.' },
  prendreIndice: { en: (p) => `💡 Hint (−${p} pts)`, fr: (p) => `💡 Indice (−${p} pts)` },
  indice: { en: 'Hint:', fr: 'Indice :' },
  confirmIndiceTitre: { en: 'Take the hint?', fr: "Prendre l'indice ?" },
  confirmIndice: {
    en: (p) => `Are you sure? You will lose 50% of this question's points (${p} pts).`,
    fr: (p) => `Tu es sûr ? Tu perdras 50 % des points de cette question (${p} pts).`,
  },
  oui: { en: 'Yes, show the hint', fr: "Oui, montrer l'indice" },
  annuler: { en: 'Cancel', fr: 'Annuler' },
  bonneReponse: { en: 'Answer:', fr: 'Réponse :' },
  avecIndice: { en: 'with hint', fr: 'avec indice' },
  flagTrouve: { en: (t, p) => `🚩 Flag captured: ${t} (+${p} pts)`, fr: (t, p) => `🚩 Flag trouvé : ${t} (+${p} pts)` },
  mauvaiseReponse: { en: '❌ That is not the right answer.', fr: "❌ Ce n'est pas la bonne réponse." },
  recommencer: { en: 'Restart this game', fr: 'Recommencer ce jeu' },
  confirmRecommencer: { en: 'Erase your progress on this game?', fr: 'Effacer ta progression sur ce jeu ?' },
  oui2: { en: 'Yes, erase', fr: 'Oui, effacer' },
  tutoriel: { en: '? Tutorial', fr: '? Tutoriel' },
};

CTF.t = (cle, ...args) => {
  const v = CTF.tr(T[cle]);
  return typeof v === 'function' ? v(...args) : v;
};
