// Petits « ? » : à quoi sert chaque réglage et sur quoi il agit.
(() => {
  'use strict';
  // nom du réglage : [ce que ça fait, sur quoi ça agit]
  const H = {
    'Effet d’entrée': ['La façon dont les mots arrivent. « Automatique » (titres) garde l’animation prévue par l’appli.', 'Ce titre ou ce texte seulement.'],
    'Effet de sortie': ['La façon dont les mots disparaissent.', 'Ce titre ou ce texte seulement.'],
    'Inclinaison': ['Penche les mots vers la gauche ou la droite. 0° = bien droit.', 'Ce titre ou ce texte seulement.'],
    'Taille du texte': ['Agrandit ou réduit les lettres. Un texte long reste limité à la largeur de l’image.', 'Ce titre ou ce texte seulement.'],
    'Couleur du texte': ['La couleur des lettres. La dernière case ouvre toutes les couleurs.', 'Ce titre ou ce texte seulement.'],
    'Gras et italique': ['Épaissit ou penche les lettres. Un bouton coloré est activé.', 'Ce titre ou ce texte seulement.'],
    'Écriture': ['La forme des lettres. Un aperçu s’affiche juste en dessous.', 'Ce titre ou ce texte seulement.'],
    'Texte à l’écran': ['Un texte écrit par-dessus l’image, jusqu’à 3 lignes.', 'Ce plan seulement.'],
    'Emplacement': ['La hauteur à laquelle le texte apparaît.', 'Le texte de ce plan.'],
    'Temps d’affichage': ['Combien de temps le texte reste visible. Il peut continuer sur les plans suivants, jusqu’au prochain titre ou au prochain texte au même emplacement.', 'Ce texte, de ce plan aux suivants.'],
    'Style': ['Choisit l’ambiance du montage : rythme des coupes, effets, couleurs et transitions.', 'Tout le film. À choisir avant de créer le montage.'],
    'Musique': ['Ajoute un morceau de fond. « Automatique » en choisit un selon le style ; « Retirer » garde le son des vidéos.', 'La bande son de tout le film.'],
    'Durée': ['Longueur visée pour le film. « Auto » laisse le style décider, sans jamais dépasser la durée de la musique.', 'Le nombre de plans gardés. À choisir avant de créer le montage.'],
    'Titre du film': ['Le texte affiché sur l’écran titre. Facultatif.', 'L’écran titre du film.'],
    'Apparence': ['Change le look de l’application.', 'Seulement l’écran de l’appli, pas ta vidéo.'],
    'Utiliser Gemini pour le scénario (IA en ligne)': ['Une IA choisit et ordonne les plans. Désactivé, le montage suit des règles et rien n’est envoyé.', 'Le choix et l’ordre des plans des prochains montages.'],
    'Décris l\'événement (pour Gemini)': ['Quelques mots sur ce que montrent tes images. Gemini ne les devine pas sans vignettes.', 'Le titre et les textes entre les plans, quand Gemini est activé.'],
    'Changer de style': ['Refait le montage avec un autre style, avec les mêmes fichiers.', 'Tout le montage. Les retouches faites à la main sont perdues.'],
    'Clé API Gemini (gratuite)': ['Ton code personnel gratuit pour utiliser Gemini.', 'La connexion à l’IA. Sans clé, le montage se fait sans IA.'],
    'Modèle Gemini': ['La version de l’IA utilisée. En cas de doute, ne change rien.', 'Le scénario proposé par l’IA.'],
    'Envoyer de petites vignettes à Gemini (meilleur choix des plans)': ['L’IA voit des miniatures de tes images pour mieux choisir. Décoché, elle ne reçoit que du texte.', 'La pertinence du choix des plans et ce qui sort de ton appareil.'],
    'Résolution': ['La finesse de l’image. 1080p est plus net, 720p est plus rapide et plus léger.', 'La netteté et le poids de la vidéo créée.'],
    'Qualité': ['« Maximale » garde plus de détails mais le rendu est plus long.', 'La netteté, le poids du fichier et le temps de création.'],
    'Retouches': ['Pour chaque plan : ↑ ↓ le déplacent, ✕ le supprime, 🔊/🔇 garde ou coupe son son, ✨ ouvre ses effets, 🏷️ corrige le texte de son filigrane. Touche l’image d’un plan pour la voir en grand. Sur un titre, tu changes le texte, sa durée et son écran.', 'Le plan concerné. Touche ensuite « Appliquer les retouches ».'],
    'Entrée': ['L’animation avec laquelle le plan arrive.', 'Le début de ce plan seulement.'],
    'Filigrane': ['Une décoration animée posée par-dessus l’image (confettis, étincelles…).', 'Ce plan seulement.'],
    'Lumière': ['Un voile de lumière colorée, comme un reflet de soleil.', 'Les couleurs de ce plan seulement.'],
    'Effet': ['Un effet visuel (polaroïd, triptyque, VHS…) : écran divisé en 4 ou miroir.', 'L’image de ce plan seulement.'],
    'Transition suivante': ['La façon de passer à l’image d’après. « Coupe franche » = sans effet.', 'Le passage entre ce plan et le suivant.'],
    'Filtre couleur': ['Change l’ambiance des couleurs (chaud, doux, noir et blanc…).', 'Les couleurs du film.'],
    'Générique de fin': ['Choisit la présentation du dernier écran.', 'Le carton de fin du film.'],
    'Texte du carton de fin': ['Le texte écrit sur le dernier écran (3 lignes maximum).', 'Le carton de fin du film.'],
    'Temps d’affichage': ['Combien de temps ce plan reste à l’écran. Le montage ne sera alors plus raccourci pour suivre la musique.', 'Ce plan, et la durée totale du film.'],
    'Signature de fin': ['L’animation de ta signature (nom ou logo). « Aucune » la retire de la fin.', 'Les dernières secondes du film.'],
    'Style du logo': ['La forme dessinée à côté de ton texte : badge, anneau ou rien (texte seul).', 'La signature de fin et le logo discret.'],
    'Texte de la signature': ['Le nom écrit dans ta signature.', 'La signature de fin et le logo discret.'],
    'Position': ['L’endroit de l’image où se place la signature.', 'La signature de fin et le logo discret.'],
    'Taille': ['Agrandit ou réduit la signature.', 'La signature de fin et le logo discret.'],
    'Opacité': ['Plus la valeur est basse, plus la signature est transparente.', 'La signature de fin et le logo discret.'],
    'Durée signature': ['Combien de temps dure l’animation de la signature.', 'La signature de fin uniquement.'],
    'Logo discret pendant tout le film': ['Affiche ta signature en petit pendant le film.', 'Les plans du film, hors écrans titres.'],
    'Écran titre': ['La mise en page et l’animation de l’écran titre (affiche, polaroid, rideau, néon…). L’aperçu juste au-dessus montre le résultat.', 'Ce titre seulement.'],
    'Effet sur le texte': ['Un effet qui dure tant que le texte est affiché : néon, doré, arc-en-ciel, vague, battement…', 'Ce titre ou ce texte seulement.'],
    'Texte du filigrane': ['Le texte écrit par le filigrane (date, coordonnées, annotation, chapitre…). Corrige-le s’il est faux, ou vide-le pour ne rien écrire.', 'Le filigrane de ce plan.'],
    'Texte 1': ['Premier texte écrit par le filigrane. Vide = rien n’est écrit.', 'Le filigrane de ce plan.'],
    'Texte 2': ['Deuxième texte écrit par le filigrane. Vide = rien n’est écrit.', 'Le filigrane de ce plan.'],
    'Texte 3': ['Troisième texte écrit par le filigrane. Vide = rien n’est écrit.', 'Le filigrane de ce plan.'],
    'Texte 4': ['Quatrième texte écrit par le filigrane. Vide = rien n’est écrit.', 'Le filigrane de ce plan.'],
    '🎬 Titre cinéma': ['Remplace l’écran titre par une séquence de cinéma animée. L’aperçu juste en dessous montre le résultat.', 'Ce titre seulement, quel que soit le style du montage.'],
    'Usage': ['Introduction, intertitre ou générique final : l’animation change. « Automatique » suit la place du titre dans le film.', 'Ce titre cinéma.'],
    'Sous-titre': ['Une seconde ligne, plus petite.', 'Ce titre cinéma.'],
    'Informations secondaires': ['Une ligne par information. « Rôle : Nom » s’affiche comme au générique. Sur l’Odyssée en introduction, ces lignes défilent en perspective.', 'Ce titre cinéma.'],
    'Couleur du modèle': ['La couleur principale du décor et des lettres.', 'Ce titre cinéma.'],
    'Durée du filigrane': ['Combien de temps le filigrane reste à l’écran, dans la limite de la durée du plan.', 'Le filigrane de ce plan.'],
  };

  const css = document.createElement('style');
  css.textContent = `
.q-host { position: relative; }
.q-btn { flex: none; width: 22px; height: 22px; min-height: 0; padding: 0; margin: 0; border-radius: 50%; border: 1px solid var(--line-2); background: var(--panel-2); color: var(--text); font: 700 13px/1 sans-serif; cursor: pointer; }
label.q-host:not(.check):not(.nvz-range) > .q-btn { position: absolute; top: -5px; right: 0; }
label.check > .q-btn { margin-left: auto; }
.nvz-hab .nvz-range.q-host { grid-template-columns: auto 1fr auto auto; }
h2 > .q-btn { display: inline-block; margin-left: 8px; vertical-align: middle; }
#q-pop { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: flex-end; justify-content: center; padding: 16px; background: rgba(0,0,0,.55); }
#q-pop > div { width: min(440px, 100%); padding: 16px; border-radius: 16px; border: 1px solid var(--line-2); background: var(--panel-2); color: var(--text); font-size: 14px; line-height: 1.45; text-transform: none; letter-spacing: 0; }
#q-pop h3 { margin: 0 0 8px; font-size: 16px; }
#q-pop p { margin: 0 0 8px; }
#q-pop button { width: 100%; margin-top: 6px; }`;
  document.head.append(css);

  function show(key) {
    const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
    const pop = el('div', ''), card = el('div', ''), on = el('p', ''), ok = el('button', 'Compris');
    const close = () => { pop.remove(); removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    pop.id = 'q-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true');
    ok.className = 'btn primary small'; ok.type = 'button'; ok.onclick = close;
    pop.onclick = (e) => { if (e.target === pop) close(); };
    on.append(el('b', 'Agit sur : '), H[key][1]);
    card.append(el('h3', key === 'Durée signature' ? 'Durée' : key), el('p', H[key][0]), on, ok);
    pop.append(card); document.body.append(pop); addEventListener('keydown', esc); ok.focus();
  }

  function nameOf(host) {
    if (host.matches('h2')) return [...host.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    const span = host.classList.contains('nvz-range') && host.querySelector('span');
    const name = span ? span.textContent : [...host.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('');
    const key = name.trim();
    return span && key === 'Durée' ? 'Durée signature' : key;
  }

  function scan() {
    for (const host of document.querySelectorAll('label:not(.q-host), h2:not(.q-host), .nvz-field:not(.q-host)')) {
      const key = nameOf(host);
      if (!H[key]) continue;
      host.classList.add('q-host');
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'q-btn', textContent: '?' });
      b.setAttribute('aria-label', 'Aide : ' + key.replace(' signature', ''));
      b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); show(key); };
      host.append(b); // en dernier : le champ reste celui que le libellé active
    }
  }
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();
