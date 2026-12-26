{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), fr = (n, d = 1) => n.toLocaleString('fr-FR', { maximumFractionDigits: d });

// ============================ Contenu du manuel ============================
// clé : [vue, nom, explication, ancre (cm), direction visible]
const PARTS = {
  declencheur: ['dessus', 'Déclencheur', 'Un appui léger allume la cellule et les diodes du viseur. Un appui à fond prend la photo. Son filetage reçoit un déclencheur souple.', [-3.16, 7.2, -.15], [0, 1, 0]],
  vitesses: ['dessus', 'Barillet des vitesses', 'Il règle la durée pendant laquelle la lumière atteint le film. L’onglet <a href="#vitesses">Vitesses</a> détaille chaque position.', [-3.95, 6.95, .75], [0, 1, 0]],
  mode: ['dessus', 'Sélecteur de mode', 'A pour choisir le diaphragme, S pour choisir la vitesse, M pour tout régler vous-même. Commencez par A, et comparez les trois dans <a href="#exposer">Exposer</a>.', [-1.3, 6.8, -.95], [0, 1, 0]],
  levier: ['dessus', 'Levier d’armement', 'Après 30° de jeu pour y loger le pouce, une course de 130° avance le film d’une vue et arme l’obturateur.', [-3, 7, -2], [0, 1, 0]],
  compteur: ['dessus', 'Compteur de vues', 'Il part de S et compte les vues prises. Il revient seul à S quand on ouvre le dos.', [-6.42, 6.42, -.42], [0, 1, 0]],
  planfilm: ['dessus', 'Repère du plan du film', 'Le trait barrant le cercle indique où se trouve le film. Mesurez depuis lui en macrophotographie.', [-4.42, 6.42, -1], [0, 1, 0]],
  sensibilite: ['dessus', 'Sélecteur de sensibilité', 'De 12 à 3200 ASA. L’ASA d’hier est l’ISO d’aujourd’hui : reportez le chiffre imprimé sur la pellicule.', [5.3, 6.85, -1.5], [0, 1, 0]],
  verrouSensibilite: ['dessus', 'Verrou de sensibilité', 'Gardez-le enfoncé pour tourner le sélecteur de sensibilité.', [3.6, 6.7, -1.15], [0, 1, 0]],
  correcteur: ['dessus', 'Correcteur d’exposition', 'De −2 à +2 IL, avec un verrou sur 0. Pour un contre-jour ou la neige, allez vers le plus.', [3.7, 6.75, -.4], [0, 1, 0]],
  rembobinage: ['dessus', 'Bouton de rembobinage', 'Tirez-le pour ouvrir le dos. Dépliez sa manivelle pour rembobiner le film.', [5.3, 7.35, -.1], [0, 1, 0]],
  bagueDiaph: ['face', 'Bague des diaphragmes', 'De f/1,4 à f/16, avec des demi-crans à partir de f/2. Le 16 vert est la position à prendre en mode S.', [-.6, 5.95, 3.95], [0, 1, .3]],
  bagueAP: ['face', 'Bague de mise au point', 'Elle règle la distance du sujet, de 0,45 m à l’infini.', [-1, 5.7, 6], [0, 1, .5]],
  repere: ['face', 'Repères rouges de montage', 'Alignez le point rouge de l’objectif et celui de la monture, puis tournez jusqu’au clic.', [2.9, 5.1, 4.5], [0, .3, 1]],
  retardateur: ['face', 'Retardateur', 'Abaissez le levier à fond : la photo part environ 10 secondes après l’appui sur le déclencheur.', [-3.35, 2.4, 1.6], [0, 0, 1]],
  eclairage: ['face', 'Fenêtre d’éclairage', 'Elle éclaire les chiffres affichés sous l’image du viseur. Ne la masquez pas avec le doigt.', [-.05, 7.05, 2.85], [0, 0, 1]],
  deverrouillage: ['face', 'Déverrouillage de l’objectif', 'Enfoncez-le et tournez l’objectif dans le sens inverse des aiguilles d’une montre pour le retirer.', [4.25, 4.5, 2.25], [1, 0, .5]],
  testeur: ['face', 'Testeur de profondeur de champ', 'Il ferme le diaphragme à la valeur choisie : le viseur s’assombrit et montre ce qui sera net. À utiliser en A ou en M.', [4.3, 1.7, 2.2], [1, 0, .5]],
  courroie: ['face', 'Œillets de courroie', 'Un de chaque côté.', [-6.95, 4.3, .55], [0, 0, 1]],
  oculaire: ['dos', 'Oculaire du viseur', 'On y voit 94 % de l’image, avec diaphragme, vitesse et diodes de mesure autour du cadre.', [.7, 6, -2.05], [0, 0, -1]],
  volet: ['dos', 'Volet d’oculaire', 'Fermez-le quand l’appareil déclenche sans vous : la lumière entrant par l’arrière fausserait la mesure. Un point blanc confirme qu’il est fermé.', [2.72, 5.5, -2], [0, 0, -1]],
  temoin: ['dos', 'Témoin de chargement', 'La barre rouge apparaît à gauche quand le film est bien accroché, puis glisse vers la droite au fil des vues.', [-4.6, 5.72, -1.8], [0, 0, -1]],
  memo: ['dos', 'Porte-mémo et table DIN/ASA', 'Glissez-y le rabat de la boîte pour vous rappeler le film chargé.', [-1, 4.4, -1.95], [0, 0, -1]],
  dos: ['dos', 'Dos', 'Il s’ouvre en tirant le bouton de rembobinage. Jamais tant que le film n’est pas rembobiné.', [4.9, 1.6, -1.85], [0, 0, -1]],
  piles: ['dessous', 'Logement des piles', 'Deux piles SR44 de 1,5 V. Le couvercle se dévisse avec une pièce de monnaie.', [2.7, -.06, -.15], [0, -1, 0]],
  trepied: ['dessous', 'Filetage de trépied', 'Pour poser l’appareil au-delà de 1/60 s.', [.7, -.06, -.1], [0, -1, 0]],
  debrayage: ['dessous', 'Bouton de débrayage', 'Il libère le film avant le rembobinage. Il permet aussi de réarmer sans avancer, pour superposer deux vues.', [-2.35, -.15, -.2], [0, -1, 0]],
  moteur: ['dessous', 'Accouplement du moteur', 'Pour l’Auto Winder D, qui avance le film jusqu’à 2 vues par seconde.', [-4.3, -.06, -.2], [0, -1, 0]],
  lentilles: ['interieur', '7 lentilles', '', [.7, 4.5, 6.35], null], diaphragme: ['interieur', 'Diaphragme', '', [.7, 1.1, 4.9], null], miroir: ['interieur', 'Miroir', '', [.7, 2.45, 2.0], null], verre: ['interieur', 'Verre de visée', '', [.7, 4.86, 2.5], null],
  pentaprisme: ['interieur', 'Pentaprisme', '', [.7, 7.3, 1.9], null], cellule: ['interieur', 'Cellule de mesure', '', [.7, 7.35, -.2], null], obturateur: ['interieur', 'Obturateur', '', [.7, 1.4, -.8], null], film: ['interieur', 'Film', '', [.7, 2.2, -1.02], null],
  repereV: ['x', 'Repère blanc : la position active', '', [-1.5, 6.76, -.12], null], cartouche: ['x', 'Cartouche', '', [5.3, 3, -1.4], null], repereM: ['x', 'Repères rouges', '', [.7, 5.62, 3.45], null], objectif: ['x', 'Objectif', '', [.7, 5.9, 6.4], null]
};

// commandes à connaître en premier ; les autres viennent « pour aller plus loin »
const ESS = new Set(['declencheur', 'vitesses', 'mode', 'levier', 'compteur', 'sensibilite', 'verrouSensibilite', 'rembobinage', 'bagueDiaph', 'bagueAP', 'repere', 'deverrouillage', 'oculaire', 'temoin', 'dos', 'piles', 'debrayage']);

const pileV = { th: 14, el: -30, x: 1.6, y: .2, z: 0, hw: 6.6, hh: 5.2 }, objV = { th: 38, el: 24, x: .8, y: 3.4, z: 5.2, hw: 9, hh: 6 };
const dosV = { th: 158, el: 24, x: -3, y: 3.4, z: -2, hw: 12.4, hh: 7.5 };
// lvl 0 : pour commencer ; lvl 1 : pour aller plus loin. c : vue affichée au compteur
const PROCS = [
    { id: 'film', lvl: 0, n: 'Film', s: [
      { t: 'Ouvrir le dos', p: 'À l’ombre, tirez le bouton de rembobinage vers le haut jusqu’à ce que le dos s’ouvre.', at: 'rembobinage', v: dosV, q: { knob: 1, back: 1 } },
      { t: 'Poser la cartouche', p: 'Le bout saillant de la bobine va vers le bas. Repoussez ensuite le bouton, en le tournant un peu s’il résiste.', at: 'cartouche', v: dosV, q: { cart: 1, knob: 0 } },
      { t: 'Accrocher l’amorce', p: 'Glissez l’extrémité du film dans une fente de la bobine réceptrice : la dent doit entrer dans une perforation. L’amorce ne doit pas ressortir par une autre fente.', at: 'film', v: dosV, q: { leader: 1 } },
      { t: 'Tendre le film', p: 'Actionnez lentement le levier jusqu’à ce que le film s’enroule fermement et que les dents prennent les perforations des deux bords. Si le levier bute, déclenchez et continuez.', at: 'levier', v: dosV, q: { spool: 1.4, leader: 1 }, wind: 1 },
      { t: 'Fermer le dos', p: 'Appuyez jusqu’au clic. Un S rouge s’affiche dans la fenêtre du compteur.', at: 'compteur', v: { th: 172, el: 52, x: -1, y: 5, z: 0, hw: 10.5, hh: 6 }, q: { back: 0 } },
      { t: 'Avancer jusqu’à la vue 1', p: 'Armez et déclenchez à vide jusqu’à ce que le compteur indique 1 : les premiers centimètres ont vu le jour.', at: 'compteur', v: 'dessus', q: { spool: 4.2, turn: 3 }, wind: 2, c: '1' },
      { t: 'Vérifier le témoin rouge', p: 'La barre rouge doit être visible tout à gauche de sa fenêtre : le film avance. Absente ou déjà à droite ? Recommencez le chargement.', at: 'temoin', v: 'dos', q: { safe: .03 }, c: '1' }] },
    { id: 'sensibilite', lvl: 0, n: 'Sensibilité', c: '1', s: [
      { t: 'Mettre le correcteur sur 0', p: 'Vérifiez que l’index du correcteur est verrouillé sur 0 avant de toucher à la sensibilité.', at: 'correcteur', v: 'dessus', q: {} },
      { t: 'Presser le verrou et tourner', p: 'Gardez le petit bouton enfoncé et tournez le sélecteur jusqu’à la valeur de votre film, 400 ici. Les points entre deux chiffres sont les valeurs intermédiaires.', at: 'verrouSensibilite', v: 'dessus', q: { asaBtn: 1, asaTurn: .8 }, a: '400' },
      { t: 'Garder une trace', p: 'Glissez le rabat de la boîte dans le porte-mémo. Vous saurez encore dans trois mois ce qu’il y a dedans.', at: 'memo', v: 'dos', q: { asaBtn: 0 }, a: '400' }] },
    { id: 'photo', lvl: 0, n: 'Première photo', c: '1', s: [
      { t: 'Mettre le sélecteur sur A', p: 'Vous choisissez le diaphragme, l’appareil trouve la vitesse. C’est le mode le plus simple pour débuter.', at: 'mode', v: 'dessus', q: { mode: 1 } },
      { t: 'Régler la bague sur f/8', p: 'Une valeur passe-partout dehors. À l’intérieur, ouvrez à f/2,8 ou f/2 pour laisser entrer plus de lumière.', at: 'bagueDiaph', v: 'face', q: { ap: 5 } },
      { t: 'Armer', p: 'Poussez le levier à fond avec le pouce et laissez-le revenir. Le film avance d’une vue.', at: 'levier', v: 'dessus', q: {}, wind: 1, c: '2' },
      { t: 'Faire la mise au point', p: 'Dans le viseur, tournez la bague jusqu’à ce que les deux moitiés du cercle central se rejoignent sans cassure.', at: 'bagueAP', v: 'face', q: { focus: .1 }, c: '2' },
      { t: 'Lire la diode', p: 'Un appui léger sur le déclencheur allume une diode en face de la vitesse choisie. À 60 ou moins, ouvrez le diaphragme ou calez-vous contre un appui. Si la flèche du haut s’allume, fermez-le.', at: 'declencheur', v: 'dessus', q: { press: .5 }, c: '2' },
      { t: 'Déclencher en douceur', p: 'Expirez, puis pressez lentement jusqu’au bout. Un geste brusque fait bouger l’image.', at: 'declencheur', v: 'dessus', q: { press: 0 }, press: 1, c: '2' }] },
    { id: 'rembobiner', lvl: 0, n: 'Rembobiner', s: [
      { t: 'Reconnaître la fin du film', p: 'Le levier d’armement se bloque avant la fin de sa course. N’insistez pas : le film se déchirerait.', at: 'levier', v: 'dessus', q: { cart: 1, leader: 1, lever: .45, safe: .95 }, c: '36' },
      { t: 'Presser le débrayage', p: 'Sous l’appareil, enfoncez le bouton de débrayage. Le film peut alors repartir en arrière.', at: 'debrayage', v: 'dessous', q: { free: 1, lever: 0 }, c: '36' },
      { t: 'Tourner la manivelle', p: 'Dépliez-la et tournez dans le sens de la flèche. La barre rouge sort de sa fenêtre par la gauche, la tension monte, puis cède : la manivelle tourne à vide.', at: 'rembobinage', v: { th: 158, el: 42, x: 1.5, y: 5, z: 0, hw: 10.5, hh: 6 }, q: { crank: 1, turn: 38, safe: .0 }, c: '36' },
      { t: 'Ouvrir et retirer la cartouche', p: 'À l’ombre, tirez le bouton de rembobinage. Le compteur revient à S.', at: 'cartouche', v: dosV, q: { crank: 0, knob: 1, back: 1, cart: .55, leader: 0, safe: -1, free: 0 } }] },
    { id: 'objectif', lvl: 0, n: 'Objectif', s: [
      { t: 'Aligner les points rouges', p: 'Retirez les bouchons. Présentez l’objectif, son point rouge face à celui de la monture.', at: 'repereM', v: objV, q: { lens: .75 } },
      { t: 'Tourner jusqu’au clic', p: 'Emboîtez la baïonnette, puis tournez dans le sens des aiguilles d’une montre, vu de face. Le MD Rokkor 50 mm f/1,4 ouvre droit aux trois modes, S compris.', at: 'objectif', v: objV, q: { lens: 0 } },
      { t: 'Pour le retirer', p: 'Enfoncez le bouton de déverrouillage, tournez dans l’autre sens et tirez droit.', w: 'Posé sans bouchon arrière, l’objectif doit reposer sur sa lentille avant : le levier du diaphragme, à l’arrière, est fragile.', at: 'deverrouillage', v: objV, q: { lens: .75, lensBtn: 1 } }] },
    { id: 'contrejour', lvl: 1, n: 'Contre-jour', c: '7', s: [
      { t: 'Reconnaître la situation', p: 'Votre sujet est devant une fenêtre, un ciel clair ou de la neige. La cellule voit surtout ce fond lumineux, et le sujet sortirait trop sombre.', at: 'oculaire', v: 'dos', q: {} },
      { t: 'Pousser le correcteur vers le +', p: 'Appuyez sur l’index pour le libérer du 0, puis placez-le entre +1/2 et +2. Sur +1, le film reçoit deux fois plus de lumière.', at: 'correcteur', v: 'dessus', q: { comp: 1 } },
      { t: 'Dans le cas inverse, aller vers le −', p: 'Un visage éclairé devant un fond noir sortirait trop clair. Placez l’index entre −1 et −2.', at: 'correcteur', v: 'dessus', q: { comp: -1 } },
      { t: 'Revenir sur 0', p: 'Faites-le aussitôt la photo prise. Un correcteur oublié fausse toutes les suivantes.', at: 'correcteur', v: 'dessus', q: { comp: 0 } }] },
    { id: 'retardateur', lvl: 1, n: 'Retardateur', c: '7', s: [
      { t: 'Armer l’obturateur', p: 'Avancez d’abord le film avec le levier, comme pour une photo normale.', at: 'levier', v: 'dessus', q: {}, wind: 1 },
      { t: 'Abaisser le levier du retardateur', p: 'Tournez-le à fond dans le sens inverse des aiguilles d’une montre.', at: 'retardateur', v: 'face', q: { timer: 1 } },
      { t: 'Fermer le volet d’oculaire', p: 'En A et en S, la lumière qui entre par l’arrière fausserait la mesure. Un point blanc apparaît dans l’oculaire.', at: 'volet', v: 'dos', q: { blind: 1 } },
      { t: 'Déclencher', p: 'Appuyez à fond. Vous avez environ 10 secondes pour rejoindre le groupe.', at: 'retardateur', v: 'face', q: { timer: 0 }, press: 1 }] },
    { id: 'surimpression', lvl: 1, n: 'Surimpression', c: '7', s: [
      { t: 'Prendre la première vue', p: 'Pour deux images superposées, réglez d’abord le correcteur sur −1 : chacune recevra la moitié de la lumière.', at: 'correcteur', v: 'dessus', q: { comp: -1 }, press: 1 },
      { t: 'Presser le débrayage, puis relâcher', p: 'Une pression suffit. Ne gardez pas le doigt dessus pendant l’armement.', at: 'debrayage', v: 'dessous', q: { free: 1 } },
      { t: 'Réarmer', p: 'Le levier arme l’obturateur, mais le film ne bouge pas et le compteur non plus.', at: 'levier', v: 'dessus', q: { free: 0 }, wind: 1 },
      { t: 'Prendre la seconde vue', p: 'Répétez les étapes 2 et 3 pour en ajouter d’autres. Terminez en avançant normalement, et ramenez le correcteur sur 0.', at: 'declencheur', v: 'dessus', q: { comp: 0 }, press: 1 }] },
    { id: 'pose', lvl: 1, n: 'Pose B', c: '7', s: [
      { t: 'Poser l’appareil', p: 'Vissez-le sur un trépied et fixez un déclencheur souple dans le filetage du déclencheur.', at: 'trepied', v: 'dessous', q: {} },
      { t: 'Mettre le barillet sur B', p: 'B est mécanique : une pose de plusieurs heures ne consomme pas les piles.', at: 'vitesses', v: 'dessus', q: { speed: 12 } },
      { t: 'Fermer le volet et déclencher', p: 'L’obturateur reste ouvert tant que le déclencheur est enfoncé.', at: 'volet', v: 'dos', q: { blind: 1, press: 1 } }] },
    { id: 'piles', lvl: 1, n: 'Piles', c: '7', s: [
      { t: 'Dévisser le couvercle', p: 'Retournez l’appareil et tournez le couvercle avec une pièce de monnaie, dans le sens inverse des aiguilles d’une montre.', at: 'piles', v: pileV, q: { batt: .55 } },
      { t: 'Placer deux piles SR44', p: 'Essuyez les contacts, tenez les piles par la tranche et glissez-les dans le couvercle, face + vers l’extérieur.', w: 'N’utilisez pas de piles au mercure de 1,3 V : elles ont la même forme, mais pas la bonne tension.', at: 'piles', v: pileV, q: { batt: 1, cells: 1 } },
      { t: 'Revisser à fond', p: 'Le contact ne se fait que si le couvercle est complètement vissé.', at: 'piles', v: pileV, q: { batt: 0, cells: 0 } },
      { t: 'Contrôler dans le viseur', p: 'Appuyez légèrement sur le déclencheur en regardant dans le viseur. Une diode s’allume à droite ? Les piles sont bonnes. Si elle est pâle, changez-les. Un jeu dure environ un an.', at: 'declencheur', v: 'dessus', q: { press: .5 } }] },
    { id: 'secours', lvl: 1, n: 'Sans piles', c: '7', s: [
      { t: 'Mettre le barillet sur O', p: 'O donne 1/100 s de façon purement mécanique, dans tous les modes. Visée, déclenchement et avance du film fonctionnent sans électricité.', at: 'vitesses', v: 'dessus', q: { speed: 13 } },
      { t: 'Estimer le diaphragme', p: 'La cellule ne mesure plus rien. En plein soleil avec un film 100 ASA, partez de f/16, puis ouvrez d’un cran quand le ciel se voile, de deux ou trois s’il est couvert.', at: 'bagueDiaph', v: 'face', q: { ap: 7 } }] }
];
const MODES = {
  M: 'Vous réglez vitesse et diaphragme. La diode montre la vitesse conseillée : tournez la bague jusqu’à ce qu’elle rejoigne le chiffre affiché sous l’image.',
  A: 'Le mode conseillé pour débuter. Vous réglez le diaphragme, donc la profondeur de champ. L’appareil choisit la vitesse, sans crans, entre 1/1000 s et 1 s. La diode la montre.',
  S: 'Vous réglez la vitesse, donc le rendu du mouvement. Bague sur le 16 vert, l’appareil choisit le diaphragme. S’il ne suffit pas, il corrige aussi la vitesse.'
};
// positions du barillet : [titre, explication, à la main ?, lumière de la scène d'exemple]
const POS = [
  ['Figer l’action', 'Sport, oiseaux, éclaboussures : tout s’arrête net. Il faut beaucoup de lumière ou un film sensible.', 'Sans risque', 14],
  ['Figer un mouvement rapide', 'Un cycliste, un enfant qui court. Facile à utiliser par beau temps.', 'Sans risque', 14],
  ['Marche et plein soleil', 'Assez rapide pour des gens qui marchent. Un bon choix dehors par temps clair.', 'Sans risque', 14],
  ['Le réglage de départ', 'Il convient à la plupart des sujets calmes. Il est marqué en vert parce que Minolta le conseille pour débuter en mode S.', 'Oui', 13],
  ['La limite à main levée', 'Encore net si vous vous calez bien, coudes contre le corps. Un sujet qui bouge commence à devenir flou.', 'En se calant', 12],
  ['Intérieur près d’une fenêtre', 'Pour un sujet immobile. Appuyez-vous contre un mur ou posez les coudes sur une table.', 'Avec un appui', 10],
  ['Intérieur le soir', 'Le sujet doit rester immobile, et l’appareil aussi.', 'Non, trépied', 9],
  ['Premiers effets de mouvement', 'Sur trépied, le décor reste net et les passants deviennent des traînées.', 'Non, trépied', 8],
  ['Lumière faible', 'Un quart de seconde. Attention à la lecture : 4 veut dire 1/4 s, pas 4 secondes.', 'Non, trépied', 7],
  ['Rue éclairée la nuit', 'Une demi-seconde. Utilisez le retardateur ou un déclencheur souple pour ne pas toucher l’appareil.', 'Non, trépied', 6],
  ['Une seconde entière', 'La plus lente des vitesses chiffrées. L’eau d’une rivière devient lisse comme un voile.', 'Non, trépied', 5],
  ['Une position à part', 'X donne 1/100 s fixe et sert au flash : laissez-la de côté pour l’instant. Un usage à retenir quand même : si le miroir reste relevé, passez sur X puis revenez à votre vitesse, il redescendra.', 'Oui', 13],
  ['Pose aussi longue que vous voulez', 'L’obturateur reste ouvert tant que vous appuyez : feux d’artifice, étoiles, phares la nuit. L’exemple montre une pose de 8 secondes. B fonctionne sans piles.', 'Non, trépied', 3],
  ['Le secours sans piles', 'O donne 1/100 s de façon mécanique. L’appareil marche alors même piles vides, mais la cellule ne mesure plus : réglez le diaphragme à l’estime.', 'Oui', 13]
];
const TIMES = [
  [0, 'Visée', 'La lumière traverse l’objectif grand ouvert, monte sur le miroir, forme l’image sur le verre de visée et ressort redressée par le pentaprisme.'],
  [.1, 'Fermeture du diaphragme', 'Au déclenchement, les lamelles se referment jusqu’à la valeur choisie. En mode S, c’est l’appareil qui les arrête au bon moment.'],
  [.27, 'Contrôle final', 'Miroir encore baissé, la cellule mesure la lumière une dernière fois à travers le diaphragme réel, puis fixe la vitesse. Minolta reprendra ce principe sur le X-700.'],
  [.4, 'Le miroir se lève', 'Il libère le passage vers le film. Le viseur devient noir pendant la pose.'],
  [.52, 'Exposition', 'Un premier rideau de lamelles métalliques découvre le film, un second le recouvre. L’écart entre les deux fait la vitesse.'],
  [.82, 'Retour au repos', 'Le miroir redescend, amorti par un piston pneumatique, et le diaphragme se rouvre. Il reste à armer pour la vue suivante.']
];
const SLITS = [
  [.04, 'Le second rideau part juste derrière le premier : une fente étroite balaie le film. À aucun moment l’image entière n’est découverte.'],
  [.1, 'Le premier rideau a fini sa course avant que le second ne parte. Toute l’image est dégagée un court instant. C’est la vitesse la plus rapide où cela arrive.'],
  [.17, 'L’image reste dégagée bien plus longtemps. Le mouvement, du sujet ou de vos mains, commence à se voir.']
];

const nb = s => s.replace(/ ([:;?!%])/g, '\u00a0$1').replace(/(\d) (s|m|V|g|mm|cm|ASA|IL|vues|secondes|heures)(?![\wéè])/g, '$1\u00a0$2').replace(/ (\d+ ?[×x])/g, ' $1');
for (const k in PARTS) PARTS[k][2] = nb(PARTS[k][2]);
PROCS.forEach(p => p.s.forEach(s => { s.p = nb(s.p); if (s.w) s.w = nb(s.w); }));
POS.forEach(p => { p[1] = nb(p[1]); });
for (const k in MODES) MODES[k] = nb(MODES[k]);
TIMES.forEach(t => t[2] = nb(t[2])); SLITS.forEach(t => t[1] = nb(t[1]));

// ============================ État ============================
const ASA = [12, 16, 20, 25, 32, 40, 50, 64, 80, 100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200];
const SPT = [1000, 500, 250, 125, 60, 30, 15, 8, 4, 2, 1].map(v => 1 / v), SPN = ['1/1000 s', '1/500 s', '1/250 s', '1/125 s', '1/60 s', '1/30 s', '1/15 s', '1/8 s', '1/4 s', '1/2 s', '1 s', 'X · 1/100 s', 'B · pose', 'O · 1/100 s'];
const APN = ['1,4', '2', '2,8', '4', '5,6', '8', '11', '16'], AF = i => 1.4142 * 2 ** (i / 2), apn = v => v % 1 ? ['', '2,4', '3,4', '4,8', '6,7', '9,5', '13'][Math.floor(v)] : APN[v];
// réglages de départ du simulateur : mode A, f/16, 2 m, plein soleil IL 14, 400 ASA, correction 0
const DEF = { m: 'A', sp: 3, ap: 7, fo: .775, ev: 14, asa: 15, co: 0 };
let S = { ch: 'appareil', view: 'face', part: null, proc: 'film', step: {}, dial: { i: 3, hand: true }, t: 0, slit: 0, sim: { ...DEF, n: 1 } };
const chapters = ['appareil', 'gestes', 'vitesses', 'exposer', 'interieur'];

// ============================ Scène 3D ============================
let bare = false, X = null, P = null, Q = null, invalidate = () => {}, playing = false;
const cam = { th: 28, el: 16, r: 60, x: .3, y: 3.9, z: 1 }, goal = { ...cam }; let zoom = 1;
const VIEWS = {
  face: { th: 5, el: 17, x: .2, y: 3.9, z: 2.2, hw: 8.4, hh: 5.8 }, dessus: { th: 180, el: 72, x: 0, y: 6, z: 1.6, hw: 8.4, hh: 6.4 },
  dos: { th: 193, el: 12, x: -.1, y: 4, z: -1, hw: 8.4, hh: 5.4 }, dessous: { th: 8, el: -58, x: 0, y: 1.6, z: 1.4, hw: 8.4, hh: 6 },
  vitesses: { th: 180, el: 68, x: -2.95, y: 6.75, z: -.15, hw: 2.35, hh: 1.8 }, interieur: { th: 68, el: 10, x: .7, y: 4.1, z: 2, hw: 6.3, hh: 4.9 }, rideaux: { th: 30, el: 10, x: .9, y: 3.2, z: -.4, hw: 4.4, hh: 3.7 }
};
const stage = $('#stage'), wide = () => stage.clientWidth >= 620;
const FOV = 24, tan = Math.tan(FOV / 2 * Math.PI / 180);
let lastView = null;
function look(v, at, z = 1) {
  const o = typeof v === 'string' ? VIEWS[v] : v; lastView = [v, at, z];
  const asp = stage.clientWidth / Math.max(1, stage.clientHeight), lab = wide() && labelSet().length > 1 && !(S.ch === 'appareil' && S.part) ? Math.max(1.1, .79 * stage.clientWidth / (stage.clientWidth - 290)) : 1.06;
  const r = Math.max(o.hw * lab / (tan * asp), o.hh * 1.14 / tan) * z;
  Object.assign(goal, { th: o.th, el: o.el, r, x: o.x, y: o.y, z: o.z }); zoom = 1;
  if (at) { const a = PARTS[at][3]; goal.x += (a[0] - goal.x) * .4; goal.y += (a[1] - goal.y) * .4; goal.z += (a[2] - goal.z) * .4; }
  while (goal.th - cam.th > 180) goal.th -= 360; while (goal.th - cam.th < -180) goal.th += 360;
  if (calm) Object.assign(cam, goal); invalidate();
}

let tokens = []; const later = (ms, f) => tokens.push(setTimeout(f, calm ? 0 : ms)), stopAll = () => { tokens.forEach(clearTimeout); tokens = []; };
const FAST = { mirror: 30, c1: 26, c2: 26, stop: 24, press: 18, lever: 9, turn: 2.2, spool: 3 };

function init3D() {
  const T = window.THREE; if (!T) throw 0;
  const R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  stage.prepend(R.domElement);
  const sc = new T.Scene(), C = new T.PerspectiveCamera(FOV, 1, 4, 260);
  // reflets : lampes de studio autour de la table, presque neutres
  { const b = Uint8Array.from(atob(STUDIO_ENV), c => c.charCodeAt(0)), d = new Uint16Array(b.length); for (let i = 0; i < b.length; i += 4) { const k = 2 ** (b[i + 3] - 136), y = .3 * b[i] + .6 * b[i + 1] + .1 * b[i + 2]; for (let c = 0; c < 3; c++) d[i + c] = T.DataUtils.toHalfFloat((y + (b[i + c] - y) * .15) * k); d[i + 3] = 15360; }
    const t = new T.DataTexture(d, 128, 64, T.RGBAFormat, T.HalfFloatType); t.mapping = T.EquirectangularReflectionMapping; t.magFilter = t.minFilter = T.LinearFilter; t.colorSpace = T.LinearSRGBColorSpace; t.needsUpdate = true; sc.environment = new T.PMREMGenerator(R).fromEquirectangular(t).texture; }
  const sun = new T.DirectionalLight(0xfff4e4, 1.45); sun.position.set(-6.2, 22, 9.8); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 4, far: 50 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; sc.add(sun, new T.AmbientLight(0xbfcaff, .25));
  const back = new T.DirectionalLight(0xffffff, .7); back.position.set(6, 12, -18); sc.add(back);
  const under = new T.DirectionalLight(0xe6ebff, 1.3); under.position.set(2, -18, 8); sc.add(under);
  // table en noyer, posée sous l'appareil ; ses bords se fondent dans le flou
  const fade = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f((x + .5) / w, (y + .5) / h) * 255; d.data.set([v, v, v, 255], (y * w + x) * 4); } g.putImageData(d, 0, 0); return new T.CanvasTexture(c); }, ss = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const tableM = new T.MeshStandardMaterial({ roughness: .52, metalness: 0, envMapIntensity: .6, transparent: true, opacity: 0, alphaMap: fade(256, 160, (x, y) => ss((.5 - Math.abs(x - .5)) * 14) * ss((.5 - Math.abs(y - .5)) * 11)) });
  const table = new T.Mesh(new T.PlaneGeometry(62, 36), tableM); table.rotation.x = -Math.PI / 2; table.position.set(0, -.04, 1.5); table.receiveShadow = true; table.renderOrder = -2; sc.add(table);
  const contactM = new T.MeshBasicMaterial({ color: 0x0a0503, transparent: true, opacity: 0, depthWrite: false, alphaMap: fade(256, 128, (x, y) => { const q = (v, h, f) => Math.max(0, Math.abs(v) - h) / f, X = (x - .5) * 22, Y = (y - .5) * 11; return .92 * Math.exp(-((q(X, 6.5, 1.5) ** 2 + q(Y, 1.3, 1.5) ** 2) * 1.6)); }) });
  const contact = new T.Mesh(new T.PlaneGeometry(22, 11), contactM); contact.rotation.x = -Math.PI / 2; contact.position.set(0, -.03, -.1); contact.renderOrder = -1; sc.add(contact);
  let seen = 0, seenGoal = 0; // apparition de la table, une fois sa texture chargée
  (async () => { const b = await (await fetch('table.jpg')).blob(), im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); const t = new T.Texture(im); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; tableM.map = t; tableM.needsUpdate = true; })().catch(() => tableM.color.set(0x5a3d2a)).then(() => { seenGoal = 1; invalidate(); });
  X = buildXD7(T); sc.add(X.root, X.deck); P = { ...X.REST }; Q = { ...X.REST };
  Object.entries(X.parts).forEach(([k, a]) => a.flat().forEach(o => o.userData.k = k));
  $('#load').remove();

  // mise en évidence d'une pièce
  let lit = [], litK = null;
  const light = k => {
    if (k === litK) return; lit.forEach(([m, o]) => { m.material.dispose(); m.material = o; }); lit = []; litK = k;
    if (!['temoin', 'film', 'cartouche', 'oculaire', 'objectif', 'dos', 'memo', 'piles', 'repereM'].includes(k)) (X.parts[k] || []).flat().forEach(o => o.traverse(m => { if (!m.isMesh || !m.material.emissive || m.material.decal) return; const c = m.material.clone(); c.emissive.set(0xff3a12); c.emissiveIntensity = m.material.metalness > .6 ? .2 : .32; lit.push([m, m.material]); m.material = c; }));
  };

  // orbite, zoom, toucher
  const cv = R.domElement, pts = new Map(); let moved = 0, pinch = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; pinch = 0; });
  cv.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom = clamp(zoom * pinch / d, .35, 1.8); pinch = d; moved = 99; }
    else { moved += Math.abs(dx) + Math.abs(dy); if (moved > 5) { goal.th -= dx * .42; goal.el = clamp(goal.el + dy * .36, -86, 86); cam.th = goal.th; cam.el = goal.el; } }
    invalidate();
  });
  const ray = new T.Raycaster();
  const end = e => {
    if (!pts.delete(e.pointerId) || moved > 5 || e.type !== 'pointerup') return;
    const b = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), C);
    for (const h of ray.intersectObjects([X.root, X.deck], true)) { let o = h.object, vis = true, k; for (let q = o; q; q = q.parent) { if (!q.visible) vis = false; k ||= q.userData.k; } if (!vis || !h.object.isMesh || (P.ghost > .4 && !k)) continue; if (k) pick(k); break; }
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom * Math.exp(e.deltaY * .0012), .35, 1.8); invalidate(); }, { passive: false });

  let W = 0, H = 0, dirty = 3, last = 0;
  const v = new T.Vector3(), n = new T.Vector3();
  const size = () => { W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return; R.setSize(W, H, false); C.aspect = W / H; C.updateProjectionMatrix(); if (lastView) look(...lastView); Object.assign(cam, { r: goal.r }); dirty = 3; };
  new ResizeObserver(size).observe(stage); invalidate = () => { dirty = 3; };

  function labels() {
    const set = labelSet(), sel = selected(), big = W >= 620, box = $('#tags'), wires = $('#wires');
    const solo = S.ch === 'appareil' && !!S.part, dotted = k => solo ? k !== sel : S.ch === 'appareil' && !ESS.has(k), key = set.join() + big + (solo ? sel : ''); if (box.dataset.k !== key) {
      box.dataset.k = key; box.innerHTML = set.map(k => `<button data-k="${k}" aria-label="${PARTS[k][1]}" title="${PARTS[k][1]}"><span>${PARTS[k][1]}</span></button>`).join('');
      wires.innerHTML = set.map(k => `<g data-k="${k}"><path class="u"/><path/><circle r="3.5"/></g>`).join('');
      box.querySelectorAll('button').forEach(b => { b.onclick = () => pick(b.dataset.k); const rg = document.createRange(); rg.selectNodeContents(b.firstChild); if (big && !dotted(b.dataset.k)) b.style.width = Math.ceil(rg.getBoundingClientRect().width) + 17 + 'px'; b._w = b.offsetWidth; b._h = b.offsetHeight; });
    }
    const L = set.map((k, i) => { const p = PARTS[k]; v.set(...p[3]); const vis = !p[4] || n.set(...p[4]).normalize().dot(v.clone().sub(C.position).normalize()) < .12; v.project(C); return { k, i, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, vis }; });
    if (big) for (const side of [-1, 1]) {
      const c = L.filter(l => !dotted(l.k) && (l.x < W / 2 ? -1 : 1) === side).sort((a, b) => a.y - b.y), top = 18, bot = H - 84, gap = Math.min(48, (bot - top) / Math.max(1, c.length));
      c.forEach((l, i) => l.ly = Math.max(l.y, top + i * gap)); for (let i = c.length - 1, m = bot; i >= 0; i--, m -= gap) c[i].ly = Math.min(c[i].ly, m); for (let i = 1; i < c.length; i++) c[i].ly = Math.max(c[i].ly, c[i - 1].ly + gap * .9);
      c.forEach(l => l.side = side);
    }
    L.forEach(l => {
      const b = box.children[l.i], g = wires.children[l.i], on = l.k === sel; b.setAttribute('aria-pressed', on); g.setAttribute('class', on ? 'on' : ''); const tx = big && !dotted(l.k); b.classList.toggle('dot', !tx);
      const o = l.vis ? 1 : tx ? .25 : 0; b.style.opacity = g.style.opacity = o; b.style.pointerEvents = o ? '' : 'none';
      g.lastChild.setAttribute('cx', l.x); g.lastChild.setAttribute('cy', l.y); g.lastChild.setAttribute('r', on ? 6 : tx ? 3 : 5);
      if (tx) { const w = b._w || 120, bx = l.side < 0 ? 12 : W - w - 12, ex = l.side < 0 ? 12 + w : W - w - 12, kx = ex - l.side * 18; b.style.transform = `translate(${bx}px,${l.ly - (b._h || 28) / 2}px)`; for (const q of [g.children[0], g.children[1]]) q.setAttribute('d', `M${ex} ${l.ly}H${kx}L${l.x} ${l.y}`); }
      else { b.style.transform = `translate(${l.x}px,${l.y}px)`; b.style.setProperty('--sx', l.x < 90 ? '-20%' : l.x > W - 90 ? '-80%' : '-50%'); for (const q of [g.children[0], g.children[1]]) q.setAttribute('d', ''); }
    });
  }
  function frame(ms) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms;
    if (S.ch === 'exposer') return drawFinder(ms); // le viseur remplace la vue 3D
    if (playing) { S.t = Math.min(1, S.t + dt / 9); if (S.t >= 1) { playing = false; } mech(); }
    let live = S.ch === 'interieur' && !calm;
    for (const k in Q) { const d = Q[k] - P[k]; if (d) { P[k] = calm || Math.abs(d) < 1e-3 ? Q[k] : P[k] + d * (1 - Math.exp(-dt * (FAST[k] || 5))); live = true; } }
    const cg = { ...goal, r: goal.r * zoom }; for (const k in cam) { const d = cg[k] - cam[k]; if (Math.abs(d) > .004) { cam[k] += d * (calm ? 1 : 1 - Math.exp(-dt * 4.5)); live = true; } }
    if (seen !== seenGoal) { seen = calm ? seenGoal : Math.min(seenGoal, seen + dt * 1.6); live = true; }
    if (live) dirty = Math.max(dirty, 1); if (!dirty || !W) return; dirty--;
    const sh = X.pose(P, ms / 1000); if (sun.castShadow !== sh) sun.castShadow = sh; const real = seen * (1 - P.ghost), under0 = clamp((cam.el + 5) / 8, 0, 1); tableM.opacity = real * under0; contactM.opacity = real * under0 * .85; const lone = S.ch === 'vitesses'; X.lone(lone); table.visible = contact.visible = !lone && real * under0 > .01; light(S.ch === 'interieur' ? null : selected());
    X.cell.emissiveIntensity = S.ch === 'interieur' && S.t > .27 && S.t < .4 ? 1.6 : .25;
    const a = cam.th * Math.PI / 180, e = cam.el * Math.PI / 180; C.position.set(cam.x + cam.r * Math.sin(a) * Math.cos(e), cam.y + cam.r * Math.sin(e), cam.z + cam.r * Math.cos(a) * Math.cos(e)); C.lookAt(cam.x, cam.y, cam.z); C.updateMatrixWorld();
    R.render(sc, C); labels();
  }
  size(); requestAnimationFrame(frame);
  document.fonts?.load('600 40px Jost').then(() => { X.textures.forEach(t => t === X.asaTex || t === X.cTex || t.redraw()); X.asaTex.redraw('100'); dirty = 3; }).catch(() => {});
  document.fonts?.ready.then(() => { $('#tags').dataset.k = ''; dirty = 3; });
}

// ============================ Étapes et pièces ============================
const curProc = () => PROCS.find(p => p.id === S.proc) || PROCS[0];
const curStep = () => { const p = curProc(); return clamp(S.step[p.id] || 0, 0, p.s.length - 1); };
function labelSet() {
  if (S.ch === 'appareil') return Object.keys(PARTS).filter(k => PARTS[k][0] === S.view);
  if (S.ch === 'interieur') return bare ? ['obturateur', 'film'] : Object.keys(PARTS).filter(k => PARTS[k][0] === 'interieur');
  if (S.ch === 'vitesses') return ['repereV'];
  if (S.ch === 'gestes') return [curProc().s[curStep()].at];
  return [];
}
const selected = () => S.ch === 'appareil' ? S.part : S.ch === 'gestes' ? curProc().s[curStep()].at : S.ch === 'interieur' ? ['pentaprisme', 'diaphragme', 'cellule', 'miroir', 'obturateur', 'miroir'][stageOf(S.t)] : null;
function pick(k) {
  if (S.ch === 'vitesses') { if (['vitesses', 'declencheur', 'repereV'].includes(k)) { S.dial.i = (S.dial.i + 1) % 14; speeds(); } return; }
  if (S.ch !== 'appareil' || !PARTS[k] || !VIEWS[PARTS[k][0]] || PARTS[k][0] === 'interieur') return;
  S.part = S.part === k ? null : k; S.view = PARTS[k][0]; tour(true);
}
function tour(scroll) {
const list = ks => `<ul>${ks.map(k => `<li><button data-k="${k}" aria-expanded="${k === S.part}">${PARTS[k][1]}</button>${k === S.part ? `<p>${PARTS[k][2]}</p>` : ''}</li>`).join('')}</ul>`, all = Object.keys(PARTS).filter(k => PARTS[k][0] === S.view);
  $('#parts').innerHTML = `<h3>L’essentiel</h3>${list(all.filter(k => ESS.has(k)))}<h3>Pour aller plus loin</h3>${list(all.filter(k => !ESS.has(k)))}`;
  $$('#parts button').forEach(b => b.onclick = () => { const k = b.dataset.k; pick(k); $(`#parts [data-k="${k}"]`)?.focus({ preventScroll: true }); });
  $$('#views button').forEach(b => b.setAttribute('aria-pressed', S.ch === 'appareil' && b.dataset.v === S.view));
  look(S.view, S.part, S.part ? .74 : 1); if (scroll && S.part) $(`#parts [data-k="${S.part}"]`)?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); keep();
}
function wind(n, done) { for (let i = 0; i < n; i++) { later(350 + i * 1500, () => { Q.lever = 1; invalidate(); }); later(1050 + i * 1500, () => { Q.lever = 0; invalidate(); }); } later(400 + n * 1500, () => done?.()); }
function procs(focus) {
  const box = $('#procs'), p = curProc(), i = curStep(), s = p.s[i], last = i === p.s.length - 1, next = PROCS[PROCS.indexOf(p) + 1], more = next && next.lvl === p.lvl;
  const chips = l => `<div class="chips" role="group">${PROCS.filter(q => q.lvl === l).map(q => `<button data-p="${q.id}" aria-pressed="${q === p}">${q.n}</button>`).join('')}</div>`;
  box.innerHTML = `<div class="seg two" role="group" aria-label="Niveau">${['Pour commencer', 'Pour aller plus loin'].map((t, l) => `<button data-l="${l}" aria-pressed="${l === p.lvl}">${t}</button>`).join('')}</div>${chips(p.lvl)}<ol class="steps">${p.s.map((q, j) => `<li class="${j === i ? 'on' : j < i ? 'done' : ''}"><button data-i="${j}"${j === i ? ' aria-current="step"' : ''}>${q.t}</button>${j === i ? `<p>${q.p}</p>${q.w ? `<p class="warn">${q.w}</p>` : ''}` : ''}</li>`).join('')}</ol><div class="go"><button class="btn" data-go="-1"${i ? '' : ' disabled'}>Retour</button><button class="btn main" data-go="1">${!last ? 'Étape suivante' : more ? `Geste suivant\u00a0: ${next.n}` : 'Continuer\u00a0: les vitesses'}</button></div>`;
  const go = (id, n, f) => { S.proc = id; S.step[id] = n; procs(f); };
  box.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { if (+b.dataset.l !== p.lvl) go(PROCS.find(q => q.lvl === +b.dataset.l).id, 0, `[data-l="${b.dataset.l}"]`); });
  box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => go(b.dataset.p, 0, `[data-p=${b.dataset.p}]`));
  box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => go(p.id, +b.dataset.i, `[data-i="${b.dataset.i}"]`));
  box.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { const f = `[data-go="${b.dataset.go}"]`; if (b.dataset.go < 0) go(p.id, i - 1, f); else if (!last) go(p.id, i + 1, f); else if (more) go(next.id, 0, f); else location.hash = 'vitesses'; });
  if (focus) box.querySelector(focus)?.focus({ preventScroll: true });
  stopAll(); if (X) {
    Object.assign(Q, X.REST); for (let j = 0; j <= i; j++) Object.assign(Q, p.s[j].q);
    X.asaTex.redraw(s.a || '100'); const base = p.c || 'S', prev = p.s[i - 1]?.c || base, now = s.c || base; X.cTex.redraw(s.wind && s.c ? prev : now);
    if (s.wind) wind(s.wind, () => { X.cTex.redraw(now); invalidate(); });
    if (s.press) { later(700, () => { Q.press = 1; invalidate(); }); later(1100, () => { Q.press = 0; invalidate(); }); }
  }
  look(s.v, s.at, typeof s.v === 'string' && s.at !== 'objectif' ? .8 : 1); keep();
}

// ============================ Barillet des vitesses ============================
const speedName = i => i < 11 ? SPN[i] : ['X', 'B', 'O'][i - 11];
function speeds() {
  const { i, hand } = S.dial, [t, txt, grip] = POS[i];
  $$('#dial button, #dial2 button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
  $('#sp-n').textContent = `${speedName(i)}\u00a0: ${t[0].toLowerCase() + t.slice(1)}`; $('#sp-t').textContent = txt; $('#sp-g').textContent = grip;
  $$('#hand button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.h === '1') === hand));
  if (X) Object.assign(Q, X.REST, { mode: 2, speed: i }); invalidate(); example(); keep();
}
function example() { // la même scène, posée à la vitesse choisie
  const { i, hand } = S.dial, t = i === 12 ? 8 : i > 10 ? .01 : SPT[i], c = mk(), g = c.getContext('2d'), v = $('#vd').getContext('2d'), w = v.canvas.width, h = v.canvas.height;
  EV = POS[i][3]; g.drawImage(soft(backdrop(), 2.4, true), 0, 0); g.drawImage(toy(.2, Math.min(6.4, t * 10)), 0, 0);
  const amp = hand ? Math.min(64, t * 55) : 0, n = clamp(Math.ceil(amp * 1.4), 1, 64);
  for (let k = 0; k < n; k++) { const u = n > 1 ? k / (n - 1) : .5; v.globalAlpha = 1 / (k + 1); v.drawImage(c, 36 - amp * (u - .5) - 6 * Math.min(1, amp / 20) * Math.sin(u * 9), 24 - amp * .4 * Math.sin(u * 3.1 + .4), SW - 72, SH - 48, 0, 0, w, h); } v.globalAlpha = 1;
}

// ============================ Mécanisme ============================
const stageOf = t => TIMES.reduce((a, s, i) => t >= s[0] ? i : a, 0);
function mech() {
  const t = S.t, r = (a, b) => clamp((t - a) / (b - a), 0, 1), g = SLITS[S.slit][0];
  if (X) { const q = { ...X.REST, ghost: 1, bare: bare ? 1 : 0, leader: 1, ap: 5, stop: r(.1, .24) - r(.86, .96), mirror: r(.4, .5) - r(.84, .94), c1: r(.56, .65), c2: r(.56 + g, .65 + g), press: t > .04 && t < .9 ? 1 : 0 }; P.bare = q.bare; for (const k of ['stop', 'mirror', 'c1', 'c2']) P[k] = q[k]; Object.assign(Q, q); invalidate(); }
  $('#i-t').value = t; const i = stageOf(t); if ($('#times').dataset.i !== '' + i) { $('#times').dataset.i = i; $$('#times li').forEach((l, j) => { l.classList.toggle('on', i === j); }); }
  $('#play').textContent = playing ? 'Pause' : t >= 1 ? 'Rejouer' : 'Lancer';
}

// ============================ Simulateur d'exposition ============================
const spd = t => { const q = SPT.findIndex(s => Math.abs(Math.log2(s / t)) < .12); return q >= 0 ? SPN[q] : t >= .7 ? `${fr(t)} s` : `1/${fr(1 / t > 300 ? Math.round(1 / t / 50) * 50 : 1 / t > 90 ? Math.round(1 / t / 10) * 10 : 1 / t > 20 ? Math.round(1 / t / 5) * 5 : Math.round(1 / t), 0).replace(/\s/g, '')} s`; };
const fN = N => { const i = Math.round(2 * Math.log2(N / 1.4142)); return Math.abs(N / AF(i) - 1) < .05 && APN[i] ? APN[i] : fr(N, N < 9.5 ? 1 : 0); };
function expo(hold) {
  const m = S.sim, L = 2 ** m.ev * ASA[m.asa] / 100, k = 2 ** m.co, r = { N: AF(m.ap), leds: [], over: false, under: false };
  const need = N => N * N / L * k, rows = p => { const f = p - Math.floor(p); return f > .32 && f < .68 ? [Math.floor(p), Math.ceil(p)] : [Math.round(p)]; };
  if (m.sp > 10) { r.t = m.sp === 12 ? hold || 1 : .01; r.over = true; r.fixed = true; }
  else if (m.m === 'S') {
    const want = Math.sqrt(SPT[m.sp] * L / k); r.N = clamp(want, 1.4142, AF(m.ap)); r.over = want > AF(m.ap) * 1.09; r.under = want < 1.4142 * .92; r.t = r.over || r.under ? clamp(need(r.N), .001, 8) : SPT[m.sp]; r.green = m.ap === 7;
    if (!r.green) { r.over = want > AF(m.ap) || want > 4; r.under = !r.over; } else if (!r.over && !r.under) r.leds = rows(10 - 2 * Math.log2(r.N));
  } else {
    const t = need(r.N), p = Math.log2(t * 1000); r.want = t; r.over = p < -.35; r.under = p > 10.35; if (!r.over && !r.under) r.leds = rows(clamp(p, 0, 10));
    r.t = m.m === 'M' ? SPT[m.sp] : clamp(t, .001, 8);
  }
  r.err = Math.log2(r.t * L / r.N ** 2); return r;
}
const dist = () => { const f = 1 - S.sim.fo; return f < .012 ? 1e5 : .45 / f; };
const coc = (N, d) => { const s = dist() * 1000; d *= 1000; return 2500 / N * Math.abs(d - s) / (d * (s - 50)); };
const sharp = N => { const s = dist() * 1000, H = 2500 / (N * .03) + 50; return [s * (H - 50) / (H + s - 100) / 1000, s >= H ? 1 / 0 : s * (H - 50) / (H - s) / 1000]; };
const LIGHTS = [[16.5, 'Neige au soleil'], [14, 'Plein soleil'], [12.5, 'Soleil voilé'], [11, 'Ciel couvert'], [9, 'Crépuscule'], [6.5, 'Intérieur éclairé'], [4, 'Rue la nuit'], [0, 'Pénombre']];

// --- la scène photographiée : un moulinet devant un port
const SW = 776, SH = 517, mk = (w = SW, h = SH) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
let EV = 14; // lumière de la scène en cours de dessin
const tone = (d, u, n) => { const e = EV; return e > 9 ? mix(u, d, clamp((e - 9) / 3, 0, 1)) : mix(n, u, clamp((e - 5) / 4, 0, 1)); };
function backdrop() {
  const c = mk(), g = c.getContext('2d'), sky = g.createLinearGradient(0, 0, 0, 300), night = clamp((9.5 - EV) / 3, 0, 1); let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  sky.addColorStop(0, tone('#5aa5e0', '#5b5f9e', '#0b1236')); sky.addColorStop(1, tone('#d9ecf7', '#ffb27a', '#243066')); g.fillStyle = sky; g.fillRect(0, 0, SW, SH);
  g.fillStyle = tone('#ffffff', '#ffd9b0', '#3a4680'); for (const [x, y, w] of [[120, 80, 90], [170, 66, 70], [560, 110, 110], [630, 96, 70], [330, 50, 60]]) { g.beginPath(); g.ellipse(x, y, w, 17, 0, 0, 7); g.fill(); }
  const hill = (y, a, f, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, SH); for (let x = 0; x <= SW; x += 8) g.lineTo(x, y - a * Math.sin(x / f) - a * .5 * Math.sin(x / f * 2.3 + 1)); g.lineTo(SW, SH); g.fill(); };
  hill(262, 26, 150, tone('#8fb3c9', '#7d6f9b', '#1a2450')); hill(290, 18, 95, tone('#5f8f86', '#5b5480', '#131b3e'));
  for (let i = 0; i < 15; i++) { const x = i * 54 - 10, h = 44 + rnd() * 48, w = 48, y = 338 - h; g.fillStyle = tone(['#f1e3cf', '#e8b48e', '#f6f0e6', '#d98d72', '#e9cf9a'][i % 5], ['#c08a7a', '#9a5f68', '#b99a96'][i % 3], '#222b52'); g.fillRect(x, y, w, h); g.fillStyle = tone('#b4553d', '#73424f', '#161d3e'); g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + w / 2, y - 20); g.lineTo(x + w + 4, y); g.fill(); for (let q = 0; q < 6; q++) { g.fillStyle = rnd() < .75 * night ? '#ffd36b' : tone('#5d7f95', '#5a4a6a', '#141a38'); g.fillRect(x + 8 + q % 3 * 13, y + 11 + (q / 3 | 0) * 21, 7, 12); } }
  const sea = g.createLinearGradient(0, 336, 0, SH); sea.addColorStop(0, tone('#4a93b8', '#a8788a', '#17204a')); sea.addColorStop(1, tone('#1f5c86', '#4a4775', '#0a1030')); g.fillStyle = sea; g.fillRect(0, 336, SW, SH);
  for (let i = 0; i < 150; i++) { g.fillStyle = night > .5 && i % 3 === 0 ? '#ffd36b88' : tone('#ffffff', '#ffd0a0', '#4d5c9a') + '66'; const y = 342 + rnd() * 170; g.fillRect(rnd() * SW, y, 6 + (y - 336) / 7, 1.6); }
  for (const [x, y, k, col] of [[90, 392, 1, '#e2452c'], [650, 402, 1.15, '#2a5fc4'], [255, 366, .7, '#f0c040'], [540, 368, .7, '#ffffff']]) { g.fillStyle = tone(col, mix(col, '#5b4a70', .5), mix(col, '#0b1236', .72)); g.beginPath(); g.moveTo(x - 46 * k, y); g.lineTo(x + 50 * k, y); g.lineTo(x + 36 * k, y + 20 * k); g.lineTo(x - 36 * k, y + 20 * k); g.fill(); g.fillStyle = tone('#f6f2ea', '#c9a7a3', '#2b355f'); g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y - 96 * k); g.lineTo(x + 40 * k, y - 6); g.fill(); g.fillRect(x - 3, y - 100 * k, 2.5, 100 * k); }
  if (night > .2) for (let i = 0; i < 16; i++) { g.fillStyle = ['#ffd36b', '#ff9d5c', '#fff2c4'][i % 3]; g.globalAlpha = night; g.beginPath(); g.arc(24 + i * 49, 246 + 14 * Math.sin(i), 4.6, 0, 7); g.fill(); g.globalAlpha = 1; }
  return c;
}
function wheel(g, a) {
  const cols = [['#f0401f', '#b32a10'], ['#ffffff', '#c9d0e6'], ['#ffc02e', '#cf8d0c'], ['#2f62e0', '#1b3f9e']], R = 118, sh = tone('#000000', '#1a1030', '#040818');
  g.save(); g.translate(SW / 2, 178); g.rotate(a);
  for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); const [p, q] = cols[i % 4]; g.fillStyle = mix(p, sh, EV < 8 ? .38 : 0); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R); g.quadraticCurveTo(54, -R * .92, 58, -R * .5); g.closePath(); g.fill(); g.fillStyle = mix(q, sh, EV < 8 ? .38 : 0); g.beginPath(); g.moveTo(0, 0); g.lineTo(58, -R * .5); g.lineTo(26, -R * .28); g.closePath(); g.fill(); g.restore(); }
  g.fillStyle = '#17181b'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.restore();
}
const T1 = mk(), T2 = mk();
function toy(a, sweep, c = mk()) { // moulinet, moyenné sur l'angle parcouru pendant la pose
  const g = c.getContext('2d'); g.clearRect(0, 0, SW, SH); g.fillStyle = mix('#c98d52', '#0a0f28', EV < 8 ? .4 : 0); g.fillRect(SW / 2 - 6, 178, 12, SH); g.fillStyle = '#00000030'; g.fillRect(SW / 2 + 1, 178, 5, SH);
  const n = clamp(Math.ceil(sweep / .035), 1, 72), t = n > 1 ? mk() : null, tg = t?.getContext('2d'), o = n > 1 ? mk() : null; for (let i = 0; i < n; i++) { if (n === 1) { wheel(g, a); break; } const og = o.getContext('2d'); og.clearRect(0, 0, SW, SH); wheel(og, a + sweep * i / n); tg.globalAlpha = 1 / (i + 1); tg.globalCompositeOperation = 'source-over'; if (i) { tg.globalCompositeOperation = 'destination-out'; tg.fillRect(0, 0, SW, 330); tg.globalCompositeOperation = 'lighter'; } tg.drawImage(o, 0, 0); }
  if (n > 1) g.drawImage(t, 0, 0); return c;
}
const HAS = 'filter' in CanvasRenderingContext2D.prototype;
function soft(src, r, under, c = mk()) {
  if (r < .5) return src; const g = c.getContext('2d'); g.clearRect(0, 0, SW, SH); if (under) g.drawImage(src, 0, 0);
  if (HAS) { g.filter = `blur(${r}px)`; g.drawImage(src, 0, 0); g.filter = 'none'; return c; }
  const k = Math.max(1, r * .9), a = mk(Math.max(8, SW / k | 0), Math.max(6, SH / k | 0)), ag = a.getContext('2d'); ag.imageSmoothingQuality = 'high'; ag.drawImage(src, 0, 0, a.width, a.height); g.clearRect(0, 0, SW, SH); g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, SW, SH); return c;
}
const px = mm => mm / 36 * SW * .4;
let bg0 = null, bgK = '', bgB = null, bgBK = '', angle = .2, tick = 0, blackout = false;
function layers(N) { EV = S.sim.ev; const k = '' + EV; if (k !== bgK) { bgK = k; bg0 = backdrop(); bgBK = ''; } const b = px(coc(N, 60)), kk = k + b.toFixed(1); if (kk !== bgBK) { bgBK = kk; bgB = soft(bg0, b, true); } return bgB; }

const vf = $('#vf'), vg = vf.getContext('2d'); vg.scale(vf.width / 880, vf.width / 880);
function drawFinder(ms) {
  const dt = Math.min(60, ms - tick) / 1000; if (ms - tick < 30) return; tick = ms; EV = S.sim.ev; if (!calm) angle += dt * .9;
  const m = S.sim, N = 1.4142, e = expo(), g = vg, ox = 14, oy = 14; g.fillStyle = '#07070a'; g.fillRect(0, 0, 880, 600);
  if (!blackout) {
    g.save(); g.beginPath(); g.roundRect(ox, oy, SW, SH, 8); g.clip(); const b = layers(N); g.drawImage(b, ox, oy);
    const t0 = toy(angle, 0, T1), tb = soft(t0, px(coc(N, 2)), false, T2); g.drawImage(tb, ox, oy);
    const cx = ox + SW / 2, cy = oy + SH / 2, er = clamp((1 / dist() - .5) * 74, -46, 46), rr = 38;
    // couronne de microprismes : elle scintille tant que l'image n'est pas nette
    if (Math.abs(er) > 1.2) { g.save(); g.beginPath(); g.arc(cx, cy, 72, 0, 7); g.arc(cx, cy, rr, 0, 7, true); g.clip(); for (let y = -72; y < 72; y += 12) for (let x = -72; x < 72; x += 12) { const j = ((x + y) / 12) & 1 ? 1 : -1, d = j * Math.min(9, Math.abs(er) * .6); g.drawImage(b, SW / 2 + x + d, SH / 2 + y, 12, 12, cx + x, cy + y, 12, 12); g.drawImage(tb, SW / 2 + x + d, SH / 2 + y, 12, 12, cx + x, cy + y, 12, 12); } g.restore(); }
    for (const s of [-1, 1]) { g.save(); g.beginPath(); g.arc(cx, cy, rr, s < 0 ? Math.PI : 0, s < 0 ? 2 * Math.PI : Math.PI); g.clip(); g.drawImage(b, ox, oy); g.drawImage(t0, ox + s * er, oy); g.restore(); }
    g.strokeStyle = '#0009'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, 72, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.moveTo(cx - rr, cy); g.lineTo(cx + rr, cy); g.stroke();
    g.restore();
  }
  g.fillStyle = '#07070a'; g.beginPath(); g.moveTo(792, 70); g.lineTo(778, 86); g.lineTo(778, 452); g.lineTo(792, 468); g.fill();
  const sc = m.m === 'S' ? ['32', '22', '16', '11', '8', '5.6', '4', '2.8', '2', '1.4'] : ['1000', '500', '250', '125', '60', '30', '15', '8', '4', '2', '1'];
  const y0 = 118, st = (420 - 118) / (sc.length - 1); g.textBaseline = 'middle'; g.font = '600 25px "Libre Franklin",Arial,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#f4f4ee'; sc.forEach((s, i) => g.fillText(s, 842, y0 + i * st, 54));
  const led = (x, y, sh) => { g.shadowColor = '#ff2d1a'; g.shadowBlur = 18; g.fillStyle = '#ff3a24'; g.beginPath(); if (sh) { g.moveTo(x - 9, y + sh * 7); g.lineTo(x + 9, y + sh * 7); g.lineTo(x, y - sh * 9); } else g.arc(x, y, 7.5, 0, 7); g.fill(); g.shadowBlur = 0; };
  g.fillStyle = '#3c1512'; for (const s of [1, -1]) { const y = s > 0 ? 88 : 450; g.beginPath(); g.moveTo(792, y + s * 7); g.lineTo(810, y + s * 7); g.lineTo(801, y - s * 9); g.fill(); }
  sc.forEach((s, i) => { g.beginPath(); g.arc(801, y0 + i * st, 5, 0, 7); g.fill(); }); e.leds.forEach(i => led(801, y0 + i * st)); if (e.over) led(801, 88, 1); if (e.under) led(801, 450, -1);
  g.font = '600 34px "Libre Franklin",Arial,sans-serif'; g.fillStyle = m.ap === 7 ? '#58e07f' : '#f4f4ee'; g.save(); g.beginPath(); g.rect(334, 540, 136, 54); g.clip(); for (const i of [Math.floor(m.ap), Math.ceil(m.ap)]) { g.fillStyle = i === 7 ? '#58e07f' : '#f4f4ee'; g.fillText(X_AP[i], 402 + (i - m.ap) * 72, 567); } g.restore(); if (m.m !== 'A' || m.sp > 10) { g.fillStyle = '#f4f4ee'; g.fillText(X_SP[m.sp], 566, 567); }
}
const X_AP = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16'], X_SP = ['1000', '500', '250', '125', '60', '30', '15', '8', '4', '2', '1', 'X', 'B', 'O'];

// --- les commandes telles qu'on les verrait sur l'appareil
{ const C = [150, 92], at = (d, r) => [C[0] + r * Math.cos(d * Math.PI / 180), C[1] - r * Math.sin(d * Math.PI / 180)].map(v => v.toFixed(1)), arc = (r, a, b, s) => `${at(a, r)}A${r} ${r} 0 0 ${s} ${at(b, r)}`;
  $('#g-dial').innerHTML = `<path d="M${arc(86, 166, 248, 0)}L${arc(114, 248, 166, 1)}Z" fill="#0c0d10"/><rect x="40" y="86" width="22" height="11" rx="5.5" fill="#fff"/>${[['M', 199, '#fff'], ['A', 217, '#ffb032'], ['S', 235, '#45d36a']].map(([t, d, c]) => { const [x, y] = at(d, 100); return `<text x="${x}" y="${y}" fill="${c}" transform="rotate(${180 - d} ${x} ${y})">${t}</text>`; }).join('')}<g id="g-mode"><rect x="17" y="80" width="20" height="24" rx="5" fill="#0c0d10" stroke="#6d717c"/><circle cx="27" cy="92" r="5" fill="#fff"/></g><circle cx="150" cy="92" r="84" fill="#8f9298"/><circle cx="150" cy="92" r="79" fill="#0c0d10"/><g id="g-num">${X_SP.map((t, i) => { const d = 180 + (i - 3) * 21, [x, y] = at(d, 61); return `<text x="${x}" y="${y}" fill="${t === '125' ? '#45d36a' : t === 'X' ? '#ff5a3c' : '#fff'}" transform="rotate(${180 - d} ${x} ${y})">${t}</text>`; }).join('')}</g><circle cx="150" cy="92" r="33" fill="#c5c7cb"/><circle cx="150" cy="92" r="22" fill="#e6e7e9"/><circle cx="150" cy="92" r="6" fill="#33353b"/>`;
  $('#g-ring').innerHTML = `<rect width="420" height="50" rx="6" fill="#0c0d10"/><g id="g-ap">${X_AP.map((t, i) => `<text x="${210 + i * 58}" y="33" fill="${t === '16' ? '#45d36a' : '#fff'}">${t}</text>`).join('')}</g><path d="M210 0l7 11h-14z" fill="#fff"/>`; }
function gauges(e, focus) {
  const m = S.sim, free = m.m === 'A' && m.sp < 11, auto = ' <i>auto</i>', set = (id, v) => { $('#v-' + id).innerHTML = v; };
  $('#g-num').style.transform = `rotate(${(m.sp - 3) * 21}deg)`; $('#g-mode').style.transform = `rotate(${-19 - 18 * 'MAS'.indexOf(m.m)}deg)`; $('#g-ap').style.transform = `translateX(${-m.ap * 58}px)`; $('#g-num').style.opacity = free ? .4 : 1;
  set('m', `${m.m}, ${{ M: 'manuel', A: 'priorité diaphragme', S: 'priorité vitesse' }[m.m]}`); set('a', m.m === 'S' && !e.fixed ? `f/${fN(e.N)}${auto}` : 'f/' + apn(m.ap)); set('s', m.sp === 12 ? 'B, pose' : e.fixed ? `1/100 s (${X_SP[m.sp]})` : m.m === 'M' ? SPN[m.sp] : spd(e.t) + (m.m === 'A' || e.over || e.under ? auto : ''));
  set('f', focus); set('i', ASA[m.asa] + ' ASA'); set('c', $('#o-co').textContent);
}
function sim() {
  const m = S.sim, asa = ASA[m.asa], hi = Math.min(2, Math.floor(2 * Math.log2(asa / 12) + .15) / 2), lo = -Math.min(2, Math.floor(2 * Math.log2(3200 / asa) + .15) / 2); m.co = clamp(m.co, lo, hi);
  const e = expo(), N = e.N, set = (id, v) => { const i = $('#i-' + id); if (+i.value !== v) i.value = v; }, out = (id, t, c) => { const o = $('#o-' + id); o.textContent = t; o.className = c || ''; };
  set('ap', m.ap); set('sp', m.sp); set('fo', m.fo); set('ev', m.ev); set('as', m.asa); set('co', m.co);
  const d = dist(), [a, b] = sharp(m.m === 'S' && !e.fixed ? N : AF(m.ap)), dm = v => v > 50 ? 'l’infini' : fr(v, v < 3 ? 2 : 1) + ' m';
  out('ap', 'f/' + apn(m.ap), m.ap === 7 ? 'g' : ''); out('sp', m.m === 'A' && m.sp < 11 ? 'choisie par l’appareil' : SPN[m.sp], m.sp === 3 && m.m !== 'A' ? 'g' : ''); $('#r-sp').classList.toggle('off', m.m === 'A' && m.sp < 11);
  out('fo', d > 1e4 ? `∞, net dès ${dm(a)}` : `${dm(d)}, net de ${dm(a).replace(' m', '')} à ${dm(b)}`); out('ev', `${LIGHTS.find(l => m.ev >= l[0])[1]}, IL ${fr(m.ev)}`); out('as', asa + ' ASA'); out('co', (m.co > 0 ? '+' : m.co < 0 ? '−' : '') + fr(Math.abs(m.co)) + ' IL');
  $('#i-ev').setAttribute('aria-valuetext', $('#o-ev').textContent); $('#i-ap').setAttribute('aria-valuetext', 'f/' + apn(m.ap)); $('#i-sp').setAttribute('aria-valuetext', SPN[m.sp]); $('#i-as').setAttribute('aria-valuetext', asa + ' ASA');
  $$('#modes button').forEach(q => q.setAttribute('aria-pressed', q.dataset.m === m.m)); $('#modetxt').textContent = MODES[m.m];
  const err = e.err - m.co, gap = Math.abs(err), il = `${fr(Math.round(gap * 2) / 2)} IL`; let s;
  if (m.sp === 12) s = '<b>Pose B.</b> Gardez le bouton enfoncé : la pose dure aussi longtemps que votre appui.';
  else if (e.fixed) s = `<b>1/100 s fixe${m.sp === 13 ? ', sans piles' : ''}.</b> La cellule ne guide plus, la flèche du haut le rappelle. ${gap < .5 ? 'Ici, l’exposition tombe juste.' : `La photo serait ${err > 0 ? 'trop claire' : 'trop sombre'} de ${il}.`}`;
  else if (m.m === 'M') s = gap < .45 ? '<b>Exposition juste.</b> La diode est en face de votre vitesse.' : `<b>Photo trop ${err > 0 ? 'claire' : 'sombre'} de ${il}.</b> ${e.over || e.under ? 'La lumière sort de la plage de mesure.' : `La diode conseille ${spd(e.want)}.`} ${err > 0 ? 'Fermez le diaphragme ou accélérez.' : 'Ouvrez le diaphragme ou ralentissez.'}`;
  else if (m.m === 'A') s = e.over ? '<b>Trop de lumière,</b> même à 1/1000 s. Fermez le diaphragme.' : e.under ? `<b>Très peu de lumière :</b> la pose dépasse 1 s. Ouvrez le diaphragme ou posez l’appareil.` : `<b>L’appareil choisit ${spd(e.t)}.</b>`;
  else s = !e.green ? '<b>Ramenez la bague sur le 16 vert.</b> Sinon seules les flèches s’allument et l’appareil change votre vitesse à sa guise.' : e.over ? `<b>Trop de lumière à f/16.</b> L’appareil accélère à ${spd(e.t)}.` : e.under ? `<b>Trop sombre, même à f/1,4.</b> L’appareil ralentit à ${spd(e.t)}.` : `<b>L’appareil ferme à f/${fN(N)}.</b>`;
  if (m.sp !== 12 && e.t > 1 / 75 && !(m.m === 'A' && e.under)) s += ' Calez-vous : à cette vitesse, vos mains peuvent bouger.'; else if (m.m !== 'M' && !e.fixed && gap < .3 && e.t <= 1 / 400) s += ' Le mouvement du moulinet sera figé.';
  $('#say').innerHTML = nb(s); 
  gauges(e, d > 1e4 ? '∞' : dm(d)); keep();
}
let busy = false, held = 0;
function snap(e) {
  const c = mk(), g = c.getContext('2d'), N = e.N, m = S.sim; g.drawImage(soft(layers(1.4142) && bg0, px(coc(N, 60)), true), 0, 0);
  g.drawImage(soft(toy(angle, Math.min(6.4, e.t * 10)), px(coc(N, 2))), 0, 0);
  const x = e.err; if (x < 0) { g.fillStyle = `rgba(4,4,12,${1 - 2 ** (x * .85)})`; g.fillRect(0, 0, SW, SH); } else if (x > 0) { g.globalCompositeOperation = 'screen'; g.fillStyle = `rgba(255,252,244,${1 - 2 ** (-x * .75)})`; g.fillRect(0, 0, SW, SH); g.globalCompositeOperation = 'source-over'; }
  const o = mk(324, 216); o.getContext('2d').drawImage(c, 0, 0, 324, 216); const f = document.createElement('figure'), k = document.createElement('figcaption'), st = $('#strip'); f.append(o, k); k.textContent = `${m.n} · f/${fN(N)} · ${m.sp > 10 && m.sp !== 12 ? '1/100 s' : m.m === 'M' && m.sp < 11 ? SPN[m.sp] : spd(e.t)}`; st.querySelector('p')?.remove(); st.append(f); while (st.children.length > 12) st.firstChild.remove(); st.scrollLeft = 1e5;
}
function release(hold) {
  const m = S.sim; if (busy) return; busy = true; const e = expo(hold), T = hold ? 0 : clamp(e.t * 1000, 60, 1400);
  later(80, () => { blackout = true; }); later(330 + T, () => { blackout = false; snap(e); m.n = m.n % 36 + 1; busy = false; sim(); });
}

// ============================ Navigation ============================
const snapState = () => JSON.parse(JSON.stringify(S)), keep = () => window.claude?.hot?.snapshot?.(snapState);
function show() {
  const h = location.hash.slice(1).replace('preparer', 'gestes'); if (chapters.includes(h)) S.ch = h; stopAll(); busy = blackout = playing = false;
  $$('main>section').forEach(s => s.classList.toggle('on', s.id === 's-' + S.ch)); $$('#nav a').forEach(a => a.hash === '#' + S.ch ? (a.setAttribute('aria-current', 'page'), $('#nav').scrollTo({ left: a.offsetLeft - 60 })) : a.removeAttribute('aria-current'));
  const eye = S.ch === 'exposer'; stage.classList.toggle('eye', eye); stage.classList.toggle('lone', S.ch === 'vitesses'); document.body.classList.toggle('eye', eye); $('#hint').textContent = S.ch === 'vitesses' ? 'Touchez le barillet pour passer au cran suivant' : 'Glissez pour tourner, molette ou pincement pour zoomer';
  $('#panel').scrollTop = 0; if (X && S.ch !== 'interieur') { Object.assign(Q, X.REST); X.cTex.redraw('S'); X.asaTex.redraw('100'); } $$('#views button').forEach(b => b.setAttribute('aria-pressed', S.ch === 'appareil' && b.dataset.v === S.view));
  if (S.ch === 'appareil') tour(); else if (S.ch === 'gestes') procs(); else if (S.ch === 'vitesses') { look('vitesses'); speeds(); } else if (eye) sim(); else if (S.ch === 'interieur') { bare = false; look('interieur'); mech(); slits(); }
}
function whole() { if (bare) { bare = false; look('interieur'); } }
function slits() { $$('#slit button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === S.slit)); $('#slittxt').textContent = SLITS[S.slit][1]; }

const posBtn = i => `<button data-i="${i}" class="p${i}">${X_SP[i]}</button>`; $('#dial').innerHTML = SPT.map((_, i) => posBtn(i)).join(''); $('#dial2').innerHTML = [12, 13, 11].map(posBtn).join('');
$$('#dial button, #dial2 button').forEach(b => b.onclick = () => { S.dial.i = +b.dataset.i; speeds(); }); $$('#hand button').forEach(b => b.onclick = () => { S.dial.hand = b.dataset.h === '1'; speeds(); });
$('#times').innerHTML = TIMES.map(([t, n, p], i) => `<li><button data-t="${i}">${n}</button><p>${p}</p></li>`).join('');
$$('#times button').forEach(b => b.onclick = () => { playing = false; const i = +b.dataset.t; S.t = [0, .24, .33, .5, .605 + SLITS[S.slit][0] / 2, .97][i]; whole(); mech(); });
$('#play').onclick = () => { if (S.t >= 1) S.t = 0; playing = !playing; whole(); mech(); };
$('#i-t').oninput = e => { playing = false; S.t = +e.target.value; mech(); };
$$('#slit button').forEach(b => b.onclick = () => { S.slit = +b.dataset.s; slits(); playing = false; S.t = [.625, .655, .69][S.slit]; if (!bare) { bare = true; look('rideaux'); } mech(); });
$$('#views button').forEach(b => b.onclick = () => { if (S.ch === 'appareil') { S.view = b.dataset.v; S.part = null; tour(); } else look(b.dataset.v); });
$('#reset').onclick = () => { Object.assign(S.sim, DEF); sim(); };
$$('#modes button').forEach(b => b.onclick = () => { S.sim.m = b.dataset.m; if (b.dataset.m === 'S') S.sim.ap = 7; sim(); });
for (const [id, k] of [['ap', 'ap'], ['sp', 'sp'], ['fo', 'fo'], ['ev', 'ev'], ['as', 'asa'], ['co', 'co']]) $('#i-' + id).oninput = e => { let v = +e.target.value; if (k === 'ap' && v === .5) v = S.sim.ap < .5 ? 1 : 0; S.sim[k] = v; sim(); };
{ const f = $('#fire'), down = () => { if (S.sim.sp === 12 && !busy && !held) { held = performance.now(); blackout = true; return true; } }, upp = () => { if (!held) return false; const t = Math.max(.05, (performance.now() - held) / 1000); held = 0; release(t); return true; }; let skip = false;
  f.addEventListener('pointerdown', e => { if (down()) { f.setPointerCapture(e.pointerId); skip = true; } }); f.addEventListener('pointerup', upp); f.addEventListener('pointercancel', upp);
  f.addEventListener('keydown', e => { if (e.key === ' ' && !e.repeat && down()) { skip = true; } if (e.key === ' ' && skip) e.preventDefault(); }); f.addEventListener('keyup', e => { if (e.key === ' ' && upp()) { e.preventDefault(); skip = false; } });
  f.onclick = () => { if (skip) { skip = false; return; } if (S.sim.sp !== 12) release(); }; }
addEventListener('hashchange', show);
addEventListener('keydown', e => { if (S.ch === 'gestes' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !/INPUT/.test(e.target.tagName)) { const p = curProc(), i = curStep() + (e.key === 'ArrowRight' ? 1 : -1); if (i >= 0 && i < p.s.length) { S.step[p.id] = i; procs(); } } });

const start = d => {
  if (d && typeof d.proc !== 'string') delete d?.proc; if (d?.ch === 'preparer') d.ch = 'gestes'; if (d && !chapters.includes(d.ch)) delete d.ch;
  if (d && d.sim) S = { ...S, ...d, sim: { ...S.sim, ...d.sim } };
  if (!Q) { try { init3D(); } catch (e) { console.error(e); X = null; P = {}; Q = {}; const l = $('#load'); if (l) l.textContent = 'La vue 3D n’a pas pu démarrer sur ce navigateur. Le manuel et le simulateur, eux, fonctionnent.'; const loop = ms => { requestAnimationFrame(loop); if (S.ch === 'exposer') drawFinder(ms); if (playing) { S.t = Math.min(1, S.t + .002); if (S.t >= 1) playing = false; mech(); } }; requestAnimationFrame(loop); } }
  show();
};
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
if (location.hostname === '127.0.0.1') window.__xd = { expo, S: () => S, cam, goal, P: () => P, Q: () => Q, coc, sharp, set: o => { Object.assign(S.sim, o); return expo(); } };
}
