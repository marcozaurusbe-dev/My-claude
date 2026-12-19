// Tutoriel guidé par Bit, un petit robot animé (personnage original).
// Il s'affiche la première fois qu'on ouvre un jeu, et revient avec le
// bouton « ? Tutoriel ». « Passer » le ferme à tout moment.
window.CTF = window.CTF || {};

(function () {
  const CLE = 'ctf-tuto-vu';

  // Étapes : élément à mettre en avant (sélecteur CSS, ou rien) + texte.
  const ETAPES = [
    {
      cible: null,
      texte: {
        en: "Hi, I'm <b>Bit</b>! 👋 I'll show you how the game works. It only takes a minute.",
        fr: "Salut, moi c'est <b>Bit</b> ! 👋 Je vais te montrer comment marche le jeu. Ça prend une minute.",
      },
    },
    {
      cible: '#questions',
      texte: {
        en: 'Here are the <b>questions</b>. Each one is a small puzzle. They unlock one after the other: solve the first one to see the next.',
        fr: 'Voici la zone des <b>questions</b>. Chacune est une petite énigme. Elles se débloquent une par une : résous la première pour voir la suivante.',
      },
    },
    {
      cible: '#score-total',
      texte: {
        en: 'Every question gives you <b>points</b>. They add up here, at the top right.',
        fr: 'Chaque question rapporte des <b>points</b>. Ils s\'additionnent ici, en haut à droite.',
      },
    },
    {
      cible: '.question.ouverte .bouton-indice',
      texte: {
        en: 'Stuck? You can take a <b>hint</b>, but it costs half of the question\'s points. I\'ll ask you to confirm first.',
        fr: 'Bloqué ? Tu peux prendre un <b>indice</b>, mais il coûte la moitié des points de la question. Je te demanderai de confirmer avant.',
      },
    },
    {
      cible: '#labo',
      texte: {
        en: 'This is your <b>terminal</b>. Type commands here like on a real machine, and start with <code>help</code>. ' +
          'It\'s an emulation, so advanced users won\'t find every command or option.',
        fr: 'Ici, c\'est ton <b>terminal</b>. Tape des commandes comme sur une vraie machine, commence par <code>help</code>. ' +
          'C\'est une émulation : les plus avancés ne retrouveront pas toutes les commandes ni toutes les options.',
      },
    },
    {
      cible: null,
      texte: {
        en: "That's it! Good luck, and happy flag hunting! 🚩",
        fr: "C'est tout ! Bonne chance, et bonne chasse aux flags ! 🚩",
      },
    },
  ];

  const BOUTONS = {
    suivant: { en: 'Next', fr: 'Suivant' },
    commencer: { en: "Let's go!", fr: "C'est parti !" },
    passer: { en: 'Skip', fr: 'Passer' },
  };

  // Bit : tête-écran, antenne, yeux qui clignent, bras qui salue.
  const SVG_BIT = `
    <svg viewBox="0 0 120 140" class="bit" aria-hidden="true">
      <line x1="60" y1="22" x2="60" y2="8" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
      <circle class="bit-antenne" cx="60" cy="8" r="6" fill="#22c55e"/>
      <rect x="18" y="20" width="84" height="64" rx="18" fill="#e2e8f0" stroke="#0f172a" stroke-width="4"/>
      <rect x="28" y="30" width="64" height="44" rx="10" fill="#0f172a"/>
      <g class="bit-yeux" fill="#22c55e">
        <rect x="40" y="42" width="10" height="14" rx="4"/>
        <rect x="70" y="42" width="10" height="14" rx="4"/>
      </g>
      <path d="M48 63 Q60 70 72 63" stroke="#22c55e" stroke-width="3" fill="none" stroke-linecap="round"/>
      <rect x="36" y="88" width="48" height="36" rx="12" fill="#e2e8f0" stroke="#0f172a" stroke-width="4"/>
      <circle cx="60" cy="106" r="6" fill="#22c55e"/>
      <g class="bit-bras"><rect x="84" y="90" width="26" height="10" rx="5" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/></g>
      <rect x="10" y="96" width="26" height="10" rx="5" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/>
      <ellipse class="bit-ombre" cx="60" cy="134" rx="26" ry="4" fill="#000" opacity=".35"/>
    </svg>`;

  let racine = null;
  let etape = 0;
  let cibleActive = null;

  function fermer() {
    if (cibleActive) cibleActive.classList.remove('tuto-cible');
    cibleActive = null;
    if (racine) racine.remove();
    racine = null;
    localStorage.setItem(CLE, '1');
  }

  function afficher() {
    const e = ETAPES[etape];
    const derniere = etape === ETAPES.length - 1;
    if (cibleActive) cibleActive.classList.remove('tuto-cible');
    cibleActive = e.cible ? document.querySelector(e.cible) : null;

    racine.classList.toggle('sans-cible', !cibleActive);
    racine.querySelector('.tuto-texte').innerHTML = CTF.tr(e.texte);
    racine.querySelector('.tuto-etape').textContent = `${etape + 1}/${ETAPES.length}`;
    racine.querySelector('.tuto-suivant').textContent = CTF.tr(derniere ? BOUTONS.commencer : BOUTONS.suivant);
    racine.querySelector('.tuto-passer').textContent = CTF.tr(BOUTONS.passer);
    racine.querySelector('.tuto-passer').hidden = derniere;

    // Relance l'animation de « parole » de Bit à chaque étape.
    const bulle = racine.querySelector('.tuto-bulle');
    bulle.classList.remove('parle');
    void bulle.offsetWidth;
    bulle.classList.add('parle');

    racine.classList.remove('en-haut', 'a-gauche');
    if (cibleActive) {
      cibleActive.classList.add('tuto-cible');
      cibleActive.scrollIntoView({ block: 'center', behavior: 'smooth' });
      setTimeout(() => {
        if (!cibleActive || !racine) return;
        const r = cibleActive.getBoundingClientRect();
        const large = window.innerWidth > 800;
        // Sur grand écran : Bit se met du côté opposé à la zone montrée.
        // Sur téléphone : en haut si la zone est dans le bas de l'écran.
        racine.classList.toggle('a-gauche', large && r.left + r.width / 2 > window.innerWidth / 2);
        racine.classList.toggle('en-haut', !large && r.top + r.height / 2 > window.innerHeight * 0.55);
      }, 350);
    }
  }

  CTF.tutoriel = {
    dejaVu: () => localStorage.getItem(CLE) === '1',
    lancer() {
      if (racine) fermer();
      etape = 0;
      racine = document.createElement('div');
      racine.className = 'tuto sans-cible';
      racine.innerHTML = `
        <div class="tuto-voile"></div>
        <div class="tuto-perso">
          <div class="tuto-bulle" role="dialog" aria-live="polite">
            <p class="tuto-texte"></p>
            <div class="tuto-boutons">
              <span class="tuto-etape"></span>
              <button class="bouton-second tuto-passer"></button>
              <button class="bouton tuto-suivant"></button>
            </div>
          </div>
          ${SVG_BIT}
        </div>`;
      racine.querySelector('.tuto-passer').addEventListener('click', fermer);
      racine.querySelector('.tuto-suivant').addEventListener('click', () => {
        if (etape === ETAPES.length - 1) return fermer();
        etape++;
        afficher();
      });
      document.body.appendChild(racine);
      afficher();
      racine.querySelector('.tuto-suivant').focus();
    },
  };
})();
