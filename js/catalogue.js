// Catalogue des catégories, des jeux et de leurs questions.
// Chaque texte affiché existe en deux langues : { en: '...', fr: '...' }.
// Pour ajouter un jeu : ajouter un objet dans `jeux` d'une catégorie.
// Pour ajouter une question : ajouter un objet dans `questions` (elles se
// débloquent dans l'ordre).
//
// Deux façons de valider une question :
//   { type: 'evenement', nom: '...' } -> le labo envoie cet événement
//   { type: 'reponse', reponses: [...] } -> le joueur tape la réponse
//                                           (majuscules et espaces ignorés)
//
// Prendre l'indice fait perdre 50 % des points de la question.
// Les mots de passe ci-dessous sont fictifs : ils n'existent que dans le labo.
window.CTF = window.CTF || {};

CTF.catalogue = [
  {
    id: 'reseau',
    nom: { en: 'Network', fr: 'Réseau' },
    icone: '🌐',
    description: { en: 'Routers, DNS, connections, basic commands.', fr: 'Routeurs, DNS, connexions, commandes de base.' },
    jeux: [
      {
        id: 'reseau-base',
        nom: { en: 'Network administration basics', fr: "Base de l'administration réseau" },
        description: {
          en: 'Find a router, connect to it over SSH and take control.',
          fr: 'Trouver un routeur, s\'y connecter en SSH et prendre la main.',
        },
        labo: 'ssh-router',
        questions: [
          {
            id: 'q1',
            points: 100,
            titre: { en: 'Find router1', fr: 'Trouve router1' },
            enonce: {
              en: 'You need to work on the node <b>router1</b>, but nobody gave you its address.<br>' +
                'What is the <b>IP address</b> of router1?',
              fr: 'Tu dois intervenir sur le nœud <b>router1</b>, mais personne ne t\'a donné son adresse.<br>' +
                'Quelle est l\'<b>adresse IP</b> de router1 ?',
            },
            validation: { type: 'reponse', reponses: ['10.0.12.1'] },
            indice: {
              en: 'The short name is searched in the wrong DNS domain (<code>cat /etc/resolv.conf</code>). ' +
                'Read the file in your home folder, then use <code>nslookup</code> with the full name.',
              fr: 'Le nom court est cherché dans le mauvais domaine DNS (<code>cat /etc/resolv.conf</code>). ' +
                'Lis le fichier de ton dossier personnel, puis utilise <code>nslookup</code> avec le nom complet.',
            },
          },
          {
            id: 'q2',
            points: 100,
            titre: { en: 'Connect to the router', fr: 'Connecte-toi au routeur' },
            enonce: {
              en: 'Now that you know where router1 is, connect to it over <b>SSH</b>.<br>' +
                'Username: <code>admin</code><br>Password: <code>admin</code>',
              fr: 'Maintenant que tu sais où est router1, connecte-toi en <b>SSH</b>.<br>' +
                "Nom d'utilisateur : <code>admin</code><br>Mot de passe : <code>admin</code>",
            },
            validation: { type: 'evenement', nom: 'ssh-connecte' },
            indice: {
              en: 'The command looks like <code>ssh user@address</code>.',
              fr: 'La commande a la forme <code>ssh utilisateur@adresse</code>.',
            },
          },
          {
            id: 'q3',
            points: 100,
            titre: { en: 'Enter enable mode', fr: 'Passe en mode enable' },
            enonce: {
              en: 'You are on the router in user mode (prompt <code>&gt;</code>).<br>' +
                'Switch to <b>privileged mode</b> (enable mode).<br>Password: <code>admin</code>',
              fr: 'Te voilà sur le routeur, en mode utilisateur (invite <code>&gt;</code>).<br>' +
                'Passe en <b>mode privilégié</b> (enable mode).<br>Mot de passe : <code>admin</code>',
            },
            validation: { type: 'evenement', nom: 'mode-enable' },
            indice: {
              en: 'The command has the same name as the mode. The prompt becomes <code>#</code>.',
              fr: "La commande s'appelle comme le mode. L'invite devient <code>#</code>.",
            },
          },
        ],
      },
    ],
  },
];
