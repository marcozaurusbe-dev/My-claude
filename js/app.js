// Navigation (accueil -> catégorie -> jeu), progression et validation des questions.
// Adresses : #/  ·  #/categorie/<id>  ·  #/jeu/<id>
(function () {
  const app = document.getElementById('app');
  const CLE = 'ctf-progression';

  // ---------- Progression (gardée dans le navigateur) ----------
  // { "<id du jeu>": { "<id question>": true } }
  const lireProgression = () => {
    try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; }
  };
  const sauver = (p) => localStorage.setItem(CLE, JSON.stringify(p));
  const resolues = (jeu) => lireProgression()[jeu.id] || {};

  function marquerResolue(jeu, q) {
    const p = lireProgression();
    p[jeu.id] = p[jeu.id] || {};
    p[jeu.id][q.id] = true;
    sauver(p);
  }

  const pointsJeu = (jeu) => {
    const r = resolues(jeu);
    return jeu.questions.reduce((s, q) => s + (r[q.id] ? q.points : 0), 0);
  };
  const tousLesJeux = () => CTF.catalogue.flatMap((c) => c.jeux);

  function majScoreTotal() {
    const total = tousLesJeux().reduce((s, j) => s + pointsJeu(j), 0);
    document.getElementById('score-total').textContent = `🏆 ${total} pts`;
  }

  // ---------- Petits utilitaires ----------
  const echapper = (t) => String(t).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normaliser = (t) => String(t).trim().toLowerCase().replace(/\s+/g, '');

  let minuterieToast = null;
  function toast(texte) {
    const el = document.getElementById('toast');
    el.textContent = texte;
    el.hidden = false;
    clearTimeout(minuterieToast);
    minuterieToast = setTimeout(() => { el.hidden = true; }, 3000);
  }

  // ---------- Pages ----------
  function pageAccueil() {
    app.innerHTML = `
      <section class="intro">
        <h1>Choisis une catégorie</h1>
        <p>Résous des énigmes dans des labos simulés pour mieux connaître ton environnement.</p>
      </section>
      <div class="grille">
        ${CTF.catalogue.map((c) => `
          <a class="carte" href="#/categorie/${c.id}">
            <span class="carte-icone">${c.icone}</span>
            <span class="carte-titre">${echapper(c.nom)}</span>
            <span class="carte-texte">${echapper(c.description)}</span>
            <span class="carte-pied">${c.jeux.length} jeu${c.jeux.length > 1 ? 'x' : ''}</span>
          </a>`).join('')}
      </div>`;
  }

  function pageCategorie(id) {
    const cat = CTF.catalogue.find((c) => c.id === id);
    if (!cat) return pageAccueil();
    app.innerHTML = `
      <a class="retour" href="#/">← Catégories</a>
      <section class="intro"><h1>${cat.icone} ${echapper(cat.nom)}</h1></section>
      <div class="grille">
        ${cat.jeux.map((j) => {
          const faites = Object.keys(resolues(j)).length;
          return `
          <a class="carte" href="#/jeu/${j.id}">
            <span class="carte-titre">${echapper(j.nom)}</span>
            <span class="carte-texte">${echapper(j.description)}</span>
            <span class="carte-pied">${faites}/${j.questions.length} flags · ${pointsJeu(j)} pts</span>
          </a>`;
        }).join('')}
      </div>`;
  }

  function pageJeu(id) {
    const cat = CTF.catalogue.find((c) => c.jeux.some((j) => j.id === id));
    if (!cat) return pageAccueil();
    const jeu = cat.jeux.find((j) => j.id === id);

    app.innerHTML = `
      <a class="retour" href="#/categorie/${cat.id}">← ${echapper(cat.nom)}</a>
      <section class="intro">
        <h1>${echapper(jeu.nom)}</h1>
        <p id="avancement"></p>
      </section>
      <div class="jeu">
        <div class="questions" id="questions"></div>
        <div class="labo"><div id="console"></div></div>
      </div>
      <button class="lien-discret" id="recommencer">Recommencer ce jeu</button>`;

    // Le labo prévient le jeu quand il se passe quelque chose (connexion, enable…)
    const labo = CTF.labos[jeu.labo]({
      emettre: (nom) => verifier((q) => q.validation.type === 'evenement' && q.validation.nom === nom),
    });
    const term = new CTF.Terminal(document.getElementById('console'), labo);
    labo.demarrer(term);

    // Une question est ouverte si toutes les précédentes sont résolues.
    function questionsOuvertes() {
      const r = resolues(jeu);
      const ouvertes = [];
      for (const q of jeu.questions) {
        if (r[q.id]) continue;
        ouvertes.push(q);
        break;
      }
      return ouvertes;
    }

    function verifier(condition) {
      const q = questionsOuvertes().find(condition);
      if (!q) return;
      marquerResolue(jeu, q);
      toast(`🚩 Flag trouvé : ${q.titre} (+${q.points} pts)`);
      afficherQuestions();
    }

    function afficherQuestions() {
      const r = resolues(jeu);
      const ouverte = questionsOuvertes()[0];
      const nbFaites = jeu.questions.filter((q) => r[q.id]).length;
      document.getElementById('avancement').textContent =
        nbFaites === jeu.questions.length
          ? `🎉 Bravo, jeu terminé ! ${pointsJeu(jeu)} pts`
          : `${nbFaites}/${jeu.questions.length} flags · ${pointsJeu(jeu)} pts`;

      document.getElementById('questions').innerHTML = jeu.questions.map((q, i) => {
        const etat = r[q.id] ? 'faite' : q === ouverte ? 'ouverte' : 'verrouillee';
        const tete = `
          <div class="q-tete">
            <span class="q-num">${etat === 'faite' ? '✓' : etat === 'verrouillee' ? '🔒' : i + 1}</span>
            <span class="q-titre">Question ${i + 1} · ${echapper(q.titre)}</span>
            <span class="q-points">${q.points} pts</span>
          </div>`;
        if (etat === 'verrouillee') {
          return `<article class="question verrouillee">${tete}
            <p class="q-texte">Se débloque après la question ${i}.</p></article>`;
        }
        return `<article class="question ${etat}">${tete}
          <p class="q-texte">${q.enonce}</p>
          ${etat === 'ouverte' && q.validation.type === 'reponse' ? `
            <form class="q-reponse" data-q="${q.id}">
              <input name="reponse" placeholder="Ta réponse" autocomplete="off" spellcheck="false">
              <button>Valider</button>
            </form>` : ''}
          ${etat === 'ouverte' && q.validation.type === 'evenement'
            ? '<p class="q-consigne">➜ Réponds dans la console.</p>' : ''}
          ${etat === 'ouverte' && q.indice ? `
            <details class="q-indice"><summary>Besoin d'un indice ?</summary><p>${q.indice}</p></details>` : ''}
        </article>`;
      }).join('');

      document.querySelectorAll('.q-reponse').forEach((f) => f.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = jeu.questions.find((x) => x.id === f.dataset.q);
        const valeur = normaliser(f.reponse.value);
        if (q.validation.reponses.some((rep) => normaliser(rep) === valeur)) {
          verifier((x) => x === q);
        } else {
          f.classList.remove('faux');
          void f.offsetWidth; // relance l'animation
          f.classList.add('faux');
          toast('❌ Ce n\'est pas la bonne réponse.');
        }
      }));
      majScoreTotal();
    }

    document.getElementById('recommencer').addEventListener('click', () => {
      if (!confirm('Effacer ta progression sur ce jeu ?')) return;
      const p = lireProgression();
      delete p[jeu.id];
      sauver(p);
      pageJeu(id);
    });

    afficherQuestions();
    term.focus();
  }

  // ---------- Routeur d'adresses ----------
  function router() {
    const [, page, id] = location.hash.split('/');
    if (page === 'categorie') pageCategorie(id);
    else if (page === 'jeu') pageJeu(id);
    else pageAccueil();
    majScoreTotal();
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', router);
  router();
})();
