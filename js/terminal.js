// Petite console texte, réutilisable par tous les labos.
//
// Le labo fournit un objet « gestionnaire » avec :
//   invite()        -> texte de l'invite (ex. "routeur1>")
//   masque()        -> true pour cacher la saisie (mot de passe)
//   traiter(ligne)  -> appelé à chaque Entrée ; écrit via terminal.ecrire()
window.CTF = window.CTF || {};

CTF.Terminal = class {
  constructor(conteneur, gestionnaire) {
    this.gestionnaire = gestionnaire;
    this.historique = [];
    this.posHisto = 0;

    conteneur.classList.add('terminal');
    conteneur.innerHTML =
      '<div class="term-sortie"></div>' +
      '<label class="term-ligne"><span class="term-invite"></span>' +
      '<input class="term-saisie" autocomplete="off" autocapitalize="off" ' +
      'autocorrect="off" spellcheck="false" aria-label="Commande"></label>';

    this.conteneur = conteneur;
    this.sortie = conteneur.querySelector('.term-sortie');
    this.inviteEl = conteneur.querySelector('.term-invite');
    this.saisie = conteneur.querySelector('.term-saisie');

    // Toucher la console donne le focus à la saisie (pratique sur téléphone),
    // sauf si l'utilisateur sélectionne du texte.
    conteneur.addEventListener('click', () => {
      if (!window.getSelection().toString()) this.saisie.focus();
    });
    this.saisie.addEventListener('keydown', (e) => this.touche(e));
    this.rafraichir();
  }

  touche(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      this.valider();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (this.gestionnaire.masque()) return;
      e.preventDefault();
      const n = this.historique.length;
      this.posHisto = Math.max(0, Math.min(n, this.posHisto + (e.key === 'ArrowUp' ? -1 : 1)));
      this.saisie.value = this.historique[this.posHisto] || '';
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      this.effacer();
    }
  }

  valider() {
    const ligne = this.saisie.value;
    const masque = this.gestionnaire.masque();
    this.ecrire(this.gestionnaire.invite() + (masque ? '' : ligne), 'term-echo');
    if (!masque && ligne.trim()) {
      this.historique.push(ligne);
    }
    this.posHisto = this.historique.length;
    this.saisie.value = '';
    this.gestionnaire.traiter(ligne);
    this.rafraichir();
  }

  // Écrit une ou plusieurs lignes (texte brut, jamais interprété en HTML).
  ecrire(texte, classe) {
    const div = document.createElement('div');
    div.textContent = texte;
    if (classe) div.className = classe;
    this.sortie.appendChild(div);
    this.defiler();
  }

  effacer() {
    this.sortie.innerHTML = '';
  }

  rafraichir() {
    this.inviteEl.textContent = this.gestionnaire.invite();
    this.saisie.type = this.gestionnaire.masque() ? 'password' : 'text';
    this.defiler();
  }

  defiler() {
    this.conteneur.scrollTop = this.conteneur.scrollHeight;
  }

  focus() {
    this.saisie.focus({ preventScroll: true });
  }
};
