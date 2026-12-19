// Navigation (accueil -> catégorie -> jeu), progression, indices et validation.
// Adresses : #/  ·  #/categorie/<id>  ·  #/jeu/<id>
(function () {
  const app = document.getElementById('app');
  const { t, tr } = CTF;
  const CLE = 'ctf-progression-v2';

  // ---------- Progression (gardée dans le navigateur) ----------
  // { "<id du jeu>": { "<id question>": { ok: true, indice: true } } }
  const lireProgression = () => {
    try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; }
  };
  const sauver = (p) => localStorage.setItem(CLE, JSON.stringify(p));
  const etatQ = (jeu, q) => (lireProgression()[jeu.id] || {})[q.id] || {};

  function majEtatQ(jeu, q, changement) {
    const p = lireProgression();
    p[jeu.id] = p[jeu.id] || {};
    p[jeu.id][q.id] = { ...p[jeu.id][q.id], ...changement };
    sauver(p);
  }

  // Points que rapporte la question : moitié si l'indice a été pris.
  const valeurQ = (jeu, q) => (etatQ(jeu, q).indice ? Math.floor(q.points / 2) : q.points);
  const pointsJeu = (jeu) => jeu.questions.reduce((s, q) => s + (etatQ(jeu, q).ok ? valeurQ(jeu, q) : 0), 0);
  const nbFaites = (jeu) => jeu.questions.filter((q) => etatQ(jeu, q).ok).length;
  const tousLesJeux = () => CTF.catalogue.flatMap((c) => c.jeux);

  function majScoreTotal() {
    const total = tousLesJeux().reduce((s, j) => s + pointsJeu(j), 0);
    document.getElementById('score-total').textContent = `🏆 ${total} pts`;
  }

  // ---------- Petits utilitaires ----------
  const echapper = (x) => String(x).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normaliser = (x) => String(x).trim().toLowerCase().replace(/\s+/g, '');

  let minuterieToast = null;
  function toast(texte) {
    const el = document.getElementById('toast');
    el.textContent = texte;
    el.hidden = false;
    clearTimeout(minuterieToast);
    minuterieToast = setTimeout(() => { el.hidden = true; }, 3000);
  }

  // Fenêtre de confirmation (remplace confirm(), traduite et plus jolie).
  function confirmer(titre, texte, oui) {
    return new Promise((ok) => {
      const d = document.createElement('dialog');
      d.className = 'boite-dialogue';
      d.innerHTML = `<h2>${echapper(titre)}</h2><p>${echapper(texte)}</p>
        <div class="dialogue-boutons">
          <button value="non" class="bouton-second">${echapper(t('annuler'))}</button>
          <button value="oui" class="bouton">${echapper(oui)}</button>
        </div>`;
      d.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => d.close(b.value)));
      d.addEventListener('close', () => { ok(d.returnValue === 'oui'); d.remove(); });
      document.body.appendChild(d);
      d.showModal();
    });
  }

  // ---------- Langue ----------
  const boutonLangue = document.getElementById('langue');
  function majBoutonLangue() {
    boutonLangue.textContent = CTF.langue === 'en' ? 'FR' : 'EN';
    boutonLangue.title = CTF.langue === 'en' ? 'Passer en français' : 'Switch to English';
  }
  boutonLangue.addEventListener('click', () => {
    CTF.changerLangue(CTF.langue === 'en' ? 'fr' : 'en');
    majBoutonLangue();
    router(true);
  });
  majBoutonLangue();

  // ---------- Pages ----------
  function pageAccueil() {
    app.innerHTML = `
      <section class="intro">
        <h1>${t('choisirCategorie')}</h1>
        <p>${t('introAccueil')}</p>
      </section>
      <div class="grille">
        ${CTF.catalogue.map((c) => `
          <a class="carte" href="#/categorie/${c.id}">
            <span class="carte-icone">${c.icone}</span>
            <span class="carte-titre">${echapper(tr(c.nom))}</span>
            <span class="carte-texte">${echapper(tr(c.description))}</span>
            <span class="carte-pied">${t('jeux', c.jeux.length)}</span>
          </a>`).join('')}
      </div>`;
  }

  function pageCategorie(id) {
    const cat = CTF.catalogue.find((c) => c.id === id);
    if (!cat) return pageAccueil();
    app.innerHTML = `
      <a class="retour" href="#/">← ${t('categories')}</a>
      <section class="intro"><h1>${cat.icone} ${echapper(tr(cat.nom))}</h1></section>
      <div class="grille">
        ${cat.jeux.map((j) => `
          <a class="carte" href="#/jeu/${j.id}">
            <span class="carte-titre">${echapper(tr(j.nom))}</span>
            <span class="carte-texte">${echapper(tr(j.description))}</span>
            <span class="carte-pied">${t('flags', nbFaites(j), j.questions.length, pointsJeu(j))}</span>
          </a>`).join('')}
      </div>`;
  }

  // La console est gardée quand on change de langue, pour ne pas perdre
  // la session en cours (connexion SSH, mode enable…).
  let consoleCourante = null; // { jeuId, el, term }

  function pageJeu(id, garderConsole) {
    const cat = CTF.catalogue.find((c) => c.jeux.some((j) => j.id === id));
    if (!cat) return pageAccueil();
    const jeu = cat.jeux.find((j) => j.id === id);

    app.innerHTML = `
      <a class="retour" href="#/categorie/${cat.id}">← ${echapper(tr(cat.nom))}</a>
      <section class="intro intro-jeu">
        <div>
          <h1>${echapper(tr(jeu.nom))}</h1>
          <p id="avancement"></p>
        </div>
        <button class="bouton-second" id="voir-tuto">${t('tutoriel')}</button>
      </section>
      <div class="jeu">
        <div class="questions" id="questions"></div>
        <div class="labo" id="labo"></div>
      </div>
      <button class="lien-discret" id="recommencer">${t('recommencer')}</button>`;

    if (!(garderConsole && consoleCourante && consoleCourante.jeuId === id)) {
      const el = document.createElement('div');
      // Le labo prévient le jeu quand il se passe quelque chose (connexion, enable…)
      const labo = CTF.labos[jeu.labo]({
        emettre: (nom) => CTF.verifierCourant((q) => q.validation.type === 'evenement' && q.validation.nom === nom),
      });
      const term = new CTF.Terminal(el, labo);
      labo.demarrer(term);
      consoleCourante = { jeuId: id, el, term };
    }
    document.getElementById('labo').appendChild(consoleCourante.el);

    // La question ouverte est la première non résolue.
    const questionOuverte = () => jeu.questions.find((q) => !etatQ(jeu, q).ok);

    function verifier(condition) {
      const q = questionOuverte();
      if (!q || !condition(q)) return;
      majEtatQ(jeu, q, { ok: true });
      toast(t('flagTrouve', tr(q.titre), valeurQ(jeu, q)));
      afficherQuestions();
    }
    // Le labo garde la fonction de la première page : on la met à jour.
    CTF.verifierCourant = verifier;

    function afficherQuestions() {
      const ouverte = questionOuverte();
      const faites = nbFaites(jeu);
      document.getElementById('avancement').textContent = faites === jeu.questions.length
        ? t('termine', pointsJeu(jeu))
        : t('flags', faites, jeu.questions.length, pointsJeu(jeu));

      document.getElementById('questions').innerHTML = jeu.questions.map((q, i) => {
        const e = etatQ(jeu, q);
        const etat = e.ok ? 'faite' : q === ouverte ? 'ouverte' : 'verrouillee';
        const points = etat === 'verrouillee' ? q.points : valeurQ(jeu, q);
        const tete = `
          <div class="q-tete">
            <span class="q-num">${etat === 'faite' ? '✓' : etat === 'verrouillee' ? '🔒' : i + 1}</span>
            <span class="q-titre">${t('question')} ${i + 1} · ${echapper(tr(q.titre))}</span>
            <span class="q-points">${points} pts${e.indice ? ` <small>(${t('avecIndice')})</small>` : ''}</span>
          </div>`;
        if (etat === 'verrouillee') {
          return `<article class="question verrouillee">${tete}
            <p class="q-texte">${t('debloque', i)}</p></article>`;
        }
        const zoneIndice = !q.indice ? '' : e.indice
          ? `<div class="q-indice"><b>💡 ${t('indice')}</b> ${tr(q.indice)}</div>`
          : etat === 'ouverte'
            ? `<button class="bouton-indice" data-q="${q.id}">${t('prendreIndice', q.points - Math.floor(q.points / 2))}</button>`
            : '';
        // Question résolue : repliée sur sa ligne de titre, dépliable pour relire.
        if (etat === 'faite') {
          return `<details class="question faite"><summary>${tete}</summary>
            <p class="q-texte">${tr(q.enonce)}</p>
            ${q.validation.type === 'reponse'
              ? `<p class="q-solution">✓ ${t('bonneReponse')} <code>${echapper(q.validation.reponses[0])}</code></p>` : ''}
            ${zoneIndice}
          </details>`;
        }
        return `<article class="question ${etat}">${tete}
          <p class="q-texte">${tr(q.enonce)}</p>
          ${etat === 'ouverte' && q.validation.type === 'reponse' ? `
            <form class="q-reponse" data-q="${q.id}">
              <input name="reponse" placeholder="${t('reponse')}" autocomplete="off" spellcheck="false">
              <button class="bouton">${t('valider')}</button>
            </form>` : ''}
          ${etat === 'ouverte' && q.validation.type === 'evenement' ? `<p class="q-consigne">${t('dansConsole')}</p>` : ''}
          ${zoneIndice}
        </article>`;
      }).join('');

      document.querySelectorAll('.q-reponse').forEach((f) => f.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const q = jeu.questions.find((x) => x.id === f.dataset.q);
        const valeur = normaliser(f.reponse.value);
        if (q.validation.reponses.some((r) => normaliser(r) === valeur)) {
          verifier((x) => x === q);
        } else {
          f.classList.remove('faux');
          void f.offsetWidth; // relance l'animation
          f.classList.add('faux');
          toast(t('mauvaiseReponse'));
        }
      }));

      document.querySelectorAll('.bouton-indice').forEach((b) => b.addEventListener('click', async () => {
        const q = jeu.questions.find((x) => x.id === b.dataset.q);
        const perte = q.points - Math.floor(q.points / 2);
        if (await confirmer(t('confirmIndiceTitre'), t('confirmIndice', perte), t('oui'))) {
          majEtatQ(jeu, q, { indice: true });
          afficherQuestions();
        }
      }));
      majScoreTotal();
    }

    document.getElementById('recommencer').addEventListener('click', async () => {
      if (!(await confirmer(t('recommencer'), t('confirmRecommencer'), t('oui2')))) return;
      const p = lireProgression();
      delete p[jeu.id];
      sauver(p);
      consoleCourante = null;
      pageJeu(id);
    });
    document.getElementById('voir-tuto').addEventListener('click', () => CTF.tutoriel.lancer());

    afficherQuestions();
    if (!garderConsole) {
      if (!CTF.tutoriel.dejaVu()) CTF.tutoriel.lancer();
      else consoleCourante.term.focus();
    }
  }

  // ---------- Routeur d'adresses ----------
  function router(changementLangue) {
    const [, page, id] = location.hash.split('/');
    if (page === 'categorie') pageCategorie(id);
    else if (page === 'jeu') pageJeu(id, changementLangue === true);
    else pageAccueil();
    majScoreTotal();
    if (changementLangue !== true) window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', router);
  router();
})();
