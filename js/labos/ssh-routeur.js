// Labo « ssh-routeur » : un poste Linux d'où l'on se connecte en SSH à un
// routeur simulé (commandes de style Cisco IOS).
//
// Événements envoyés au jeu (voir catalogue.js) :
//   'ssh-connecte' : connexion SSH réussie sur routeur1
//   'mode-enable'  : passage en mode privilégié (#)
//
// Les mots de passe sont fictifs et n'existent que dans ce labo.
window.CTF = window.CTF || {};
CTF.labos = CTF.labos || {};

CTF.labos['ssh-routeur'] = function ({ emettre }) {
  // ---------- Données du labo ----------
  const POSTE = { utilisateur: 'stagiaire', nom: 'poste-labo' };
  const ROUTEUR = {
    nom: 'routeur1',
    adresses: ['routeur1', 'routeur1.labo.local', '192.168.1.1'],
    comptes: { admin: 'admin' },
    enable: 'admin',
    interfaces: [
      ['GigabitEthernet0/0', '192.168.1.1', 'up', 'up'],
      ['GigabitEthernet0/1', '10.0.12.1', 'up', 'up'],
      ['GigabitEthernet0/2', 'unassigned', 'administratively down', 'down'],
      ['Loopback0', '1.1.1.1', 'up', 'up'],
    ],
    // Adresses qui répondent au ping depuis le routeur
    voisins: ['192.168.1.1', '192.168.1.10', '10.0.12.1', '10.0.12.2', '1.1.1.1'],
  };
  const BANNIERE = [
    '',
    '****************************************************',
    '*  routeur1 - Accès réservé au personnel autorisé  *',
    '*  Toute connexion est enregistrée.                *',
    '****************************************************',
    '',
  ];

  // ---------- État ----------
  // mode : local | ssh-mdp | user | enable-mdp | enable
  let mode = 'local';
  let essais = 0;
  let sshUtilisateur = '';
  let term = null;
  const ecrire = (t, c) => term.ecrire(t, c);
  const erreur = (t) => ecrire(t, 'term-erreur');

  // ---------- Poste local (bash simplifié) ----------
  const COMMANDES_LOCALES = {
    help: () => {
      ['Commandes disponibles sur ce poste :',
        '  ssh [-l utilisateur] [utilisateur@]machine   se connecter à une machine',
        '  ping <adresse>                               tester la connexion',
        '  whoami, hostname, clear, help',
      ].forEach((l) => ecrire(l));
    },
    whoami: () => ecrire(POSTE.utilisateur),
    hostname: () => ecrire(POSTE.nom),
    clear: () => term.effacer(),
    exit: () => ecrire('Tu es sur ton poste : rien à quitter ici.'),
    ping: (args) => {
      const cible = args.find((a) => !a.startsWith('-'));
      if (!cible) return erreur('ping: usage error: Destination address required');
      const ip = ROUTEUR.adresses.includes(cible.toLowerCase()) ? '192.168.1.1' : null;
      if (!ip) return erreur(`ping: ${cible}: Name or service not known`);
      ecrire(`PING ${cible} (${ip}) 56(84) bytes of data.`);
      for (let i = 1; i <= 4; i++) {
        ecrire(`64 bytes from ${ip}: icmp_seq=${i} ttl=255 time=${(0.4 + Math.random() * 0.5).toFixed(2)} ms`);
      }
      ecrire(`--- ${cible} ping statistics ---`);
      ecrire('4 packets transmitted, 4 received, 0% packet loss');
    },
    ssh: (args) => {
      let utilisateur = POSTE.utilisateur;
      let machine = null;
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '-l') utilisateur = args[++i] || '';
        else if (a === '-p') i++; // port ignoré
        else if (a.startsWith('-')) continue;
        else if (a.includes('@')) [utilisateur, machine] = a.split('@');
        else machine = a;
      }
      if (!machine) {
        return ['usage: ssh [-l login_name] [-p port] destination',
          '       (exemple : ssh utilisateur@machine)'].forEach((l) => erreur(l));
      }
      if (!ROUTEUR.adresses.includes(machine.toLowerCase())) {
        return erreur(`ssh: Could not resolve hostname ${machine}: Name or service not known`);
      }
      sshUtilisateur = utilisateur;
      essais = 0;
      mode = 'ssh-mdp';
    },
  };

  function traiterLocal(ligne) {
    const [cmd, ...args] = ligne.trim().split(/\s+/);
    if (!cmd) return;
    const f = COMMANDES_LOCALES[cmd];
    if (f) f(args);
    else erreur(`bash: ${cmd}: command not found  (tape help)`);
  }

  function traiterMotDePasseSsh(mdp) {
    if (ROUTEUR.comptes[sshUtilisateur] === mdp) {
      BANNIERE.forEach((l) => ecrire(l));
      mode = 'user';
      emettre('ssh-connecte');
      return;
    }
    essais++;
    if (essais >= 3) {
      erreur(`${sshUtilisateur}@${ROUTEUR.nom}: Permission denied (publickey,password).`);
      mode = 'local';
    } else {
      erreur('Permission denied, please try again.');
    }
  }

  // ---------- Routeur (style Cisco IOS) ----------
  // Chaque nœud : sous-commandes, `_` = action si la commande s'arrête là,
  // `_arg` = action qui prend le reste en argument, `_aide` = description.
  const showIpIntBrief = () => {
    ecrire('Interface              IP-Address      OK? Method Status                Protocol');
    ROUTEUR.interfaces.forEach(([nom, ip, statut, proto]) => {
      ecrire(nom.padEnd(23) + ip.padEnd(16) + 'YES ' + (ip === 'unassigned' ? 'unset  ' : 'manual ') +
        statut.padEnd(22) + proto);
    });
  };

  const showVersion = () => {
    ['Cisco IOS Software, C2900 Software (C2900-UNIVERSALK9-M), Version 15.7(3)M8',
      'Copyright (c) 1986-2026 by Cisco Systems, Inc. (simulation de labo)',
      '',
      `${ROUTEUR.nom} uptime is 12 weeks, 3 days, 4 hours, 17 minutes`,
      'System image file is "flash0:c2900-universalk9-mz.SPA.157-3.M8.bin"',
      '',
      'cisco CISCO2911/K9 (revision 1.0) with 491520K/32768K bytes of memory.',
      '3 Gigabit Ethernet interfaces',
    ].forEach((l) => ecrire(l));
  };

  const showRun = () => {
    ['Building configuration...', '', 'Current configuration : 1342 bytes', '!',
      'version 15.7', '!', `hostname ${ROUTEUR.nom}`, '!',
      'enable secret 9 $9$labo$XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX', '!',
      'username admin privilege 1 secret 9 $9$labo$YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY', '!',
      'ip domain name labo.local', '!']
      .forEach((l) => ecrire(l));
    ROUTEUR.interfaces.forEach(([nom, ip, statut]) => {
      ecrire(`interface ${nom}`);
      if (ip === 'unassigned') ecrire(' no ip address');
      else ecrire(` ip address ${ip} ${nom.startsWith('Loop') ? '255.255.255.255' : '255.255.255.0'}`);
      if (statut.startsWith('admin')) ecrire(' shutdown');
      ecrire('!');
    });
    ['line vty 0 4', ' login local', ' transport input ssh', '!', 'end'].forEach((l) => ecrire(l));
  };

  const ping = (args) => {
    const cible = args[0];
    if (!cible) return erreur('% Incomplete command.');
    if (!/^\d+\.\d+\.\d+\.\d+$/.test(cible)) {
      return erreur(`% Unrecognized host or address, or protocol not running.`);
    }
    const ok = ROUTEUR.voisins.includes(cible);
    ecrire('Type escape sequence to abort.');
    ecrire(`Sending 5, 100-byte ICMP Echos to ${cible}, timeout is 2 seconds:`);
    ecrire(ok ? '!!!!!' : '.....');
    ecrire(ok ? 'Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms'
      : 'Success rate is 0 percent (0/5)');
  };

  const fermer = () => {
    ecrire(`Connection to ${ROUTEUR.nom} closed.`);
    mode = 'local';
  };

  const ARBRE_USER = {
    enable: { _aide: 'Passer en mode privilégié', _: () => { essais = 0; mode = 'enable-mdp'; } },
    exit: { _aide: 'Quitter la session', _: fermer },
    logout: { _aide: 'Quitter la session', _: fermer },
    ping: { _aide: 'Tester la connexion vers une adresse', _arg: ping, _: () => erreur('% Incomplete command.') },
    show: {
      _aide: "Afficher l'état du routeur",
      version: { _aide: 'Version du système', _: showVersion },
      clock: { _aide: 'Heure du routeur', _: () => ecrire('*' + new Date().toTimeString().slice(0, 8) + ' CET ' + new Date().toDateString()) },
      ip: {
        _aide: 'Informations IP',
        interface: {
          _aide: 'Interfaces IP',
          brief: { _aide: 'Résumé des interfaces', _: showIpIntBrief },
        },
      },
    },
  };

  const ARBRE_ENABLE = {
    ...ARBRE_USER,
    enable: { _aide: 'Déjà en mode privilégié', _: () => {} },
    disable: { _aide: 'Revenir au mode utilisateur', _: () => { mode = 'user'; } },
    configure: {
      _aide: 'Entrer en mode configuration',
      _: () => ecrire('% Ce labo ne permet pas encore la configuration.'),
      terminal: { _aide: 'Configurer depuis le terminal', _: () => ecrire('% Ce labo ne permet pas encore la configuration.') },
    },
    show: {
      ...ARBRE_USER.show,
      'running-config': { _aide: 'Configuration en cours', _: showRun },
    },
  };

  function sousCommandes(noeud) {
    return Object.keys(noeud).filter((k) => !k.startsWith('_'));
  }

  function afficherAide(noeud) {
    sousCommandes(noeud).forEach((k) => ecrire('  ' + k.padEnd(18) + (noeud[k]._aide || '')));
    if (noeud._ || noeud._arg) ecrire('  <cr>');
  }

  // Interprète une ligne IOS : les abréviations sont acceptées
  // (« sh ip int br », « en »…) tant qu'elles ne sont pas ambiguës.
  function traiterRouteur(ligne) {
    const arbre = mode === 'enable' ? ARBRE_ENABLE : ARBRE_USER;
    const brut = ligne.replace(/\s+$/, '');
    if (!brut.trim()) return;

    const aideDemandee = brut.endsWith('?');
    const jetons = brut.replace(/\?$/, '').trim().split(/\s+/).filter(Boolean);
    let noeud = arbre;
    let pos = 0; // position dans la ligne, pour le marqueur ^

    for (let i = 0; i < jetons.length; i++) {
      const jeton = jetons[i].toLowerCase();
      pos = ligne.indexOf(jetons[i], pos);
      const choix = sousCommandes(noeud);
      const exact = choix.find((k) => k === jeton);
      const candidats = exact ? [exact] : choix.filter((k) => k.startsWith(jeton));

      if (candidats.length === 1) {
        noeud = noeud[candidats[0]];
        pos += jetons[i].length;
        continue;
      }
      if (candidats.length > 1) {
        if (aideDemandee && i === jetons.length - 1) {
          return ecrire(candidats.join('  '));
        }
        return erreur(`% Ambiguous command:  "${jetons.slice(0, i + 1).join(' ')}"`);
      }
      if (noeud._arg) return noeud._arg(jetons.slice(i));
      if (i === 0) {
        ecrire(`Translating "${jetons[0]}"...domain server (255.255.255.255)`);
        return erreur('% Unknown command or computer name, or unable to find computer address');
      }
      erreur(' '.repeat(invite().length + pos) + '^');
      return erreur("% Invalid input detected at '^' marker.");
    }

    if (aideDemandee) return afficherAide(noeud);
    if (noeud._) return noeud._();
    erreur('% Incomplete command.');
  }

  function traiterMotDePasseEnable(mdp) {
    if (mdp === ROUTEUR.enable) {
      mode = 'enable';
      emettre('mode-enable');
      return;
    }
    essais++;
    if (essais >= 3) {
      erreur('% Bad secrets');
      mode = 'user';
    }
  }

  // ---------- Interface pour le terminal ----------
  function invite() {
    switch (mode) {
      case 'local': return `${POSTE.utilisateur}@${POSTE.nom}:~$ `;
      case 'ssh-mdp': return `${sshUtilisateur}@${ROUTEUR.nom}'s password: `;
      case 'user': return `${ROUTEUR.nom}>`;
      case 'enable-mdp': return 'Password: ';
      case 'enable': return `${ROUTEUR.nom}#`;
    }
  }

  return {
    invite,
    masque: () => mode === 'ssh-mdp' || mode === 'enable-mdp',
    traiter(ligne) {
      if (mode === 'local') traiterLocal(ligne);
      else if (mode === 'ssh-mdp') traiterMotDePasseSsh(ligne);
      else if (mode === 'enable-mdp') traiterMotDePasseEnable(ligne);
      else traiterRouteur(ligne);
    },
    demarrer(terminal) {
      term = terminal;
      ecrire('Poste de labo - tape help pour voir les commandes.', 'term-info');
      ecrire('');
    },
  };
};
