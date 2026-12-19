// Catalogue des catégories, des jeux et de leurs questions.
// Pour ajouter un jeu : ajouter un objet dans `jeux` d'une catégorie.
// Pour ajouter une question : ajouter un objet dans `questions` (elles se
// débloquent dans l'ordre).
//
// Deux façons de valider une question :
//   { type: 'evenement', nom: '...' } -> le labo envoie cet événement
//                                        (ex. connexion SSH réussie)
//   { type: 'reponse', reponses: [...] } -> le joueur tape la réponse
//                                           (majuscules et espaces ignorés)
//
// Les mots de passe ci-dessous sont fictifs : ils n'existent que dans le labo.
window.CTF = window.CTF || {};

CTF.catalogue = [
  {
    id: 'reseau',
    nom: 'Réseau',
    icone: '🌐',
    description: 'Routeurs, connexions, commandes de base.',
    jeux: [
      {
        id: 'reseau-base',
        nom: "Base de l'administration réseau",
        description: 'Se connecter à un routeur en SSH et prendre la main.',
        labo: 'ssh-routeur',
        questions: [
          {
            id: 'q1',
            titre: 'Se connecter au routeur',
            points: 100,
            enonce:
              'Peux-tu te connecter en SSH sur le nœud <b>routeur1</b> ?<br>' +
              "Nom d'utilisateur : <code>admin</code><br>Mot de passe : <code>admin</code>",
            validation: { type: 'evenement', nom: 'ssh-connecte' },
            indice: 'La commande a la forme <code>ssh utilisateur@machine</code>.',
          },
          {
            id: 'q2',
            titre: 'Passer en mode enable',
            points: 100,
            enonce:
              'Te voilà sur le routeur, en mode utilisateur (invite <code>&gt;</code>).<br>' +
              'Passe en <b>mode privilégié</b> (enable mode).<br>' +
              'Mot de passe : <code>admin</code>',
            validation: { type: 'evenement', nom: 'mode-enable' },
            indice: "La commande s'appelle comme le mode. L'invite devient <code>#</code>.",
          },
          {
            id: 'q3',
            titre: "Trouver l'adresse d'une interface",
            points: 150,
            enonce:
              "Quelle est l'adresse IP de l'interface <b>GigabitEthernet0/1</b> du routeur ?",
            validation: { type: 'reponse', reponses: ['10.0.12.1'] },
            indice: 'Essaie <code>show ip interface brief</code>.',
          },
        ],
      },
    ],
  },
];
