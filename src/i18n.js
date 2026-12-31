'use strict';
// OpenAccess Phase 6 — localisation structure.
// Locales: en (English), ar (Arabic, RTL), fr (French),
// easy (Easy-Read English: short sentences, common words, one idea per line).
// Audit rule messages for en/ar live in audit.js (original Phase 1);
// fr/easy messages live here. UI strings for all locales live here so new
// languages are added in ONE place: add a locale entry + rule messages.

const LOCALES = {
  en: { code: 'en', name: 'English', dir: 'ltr', htmlLang: 'en' },
  ar: { code: 'ar', name: 'العربية', dir: 'rtl', htmlLang: 'ar' },
  fr: { code: 'fr', name: 'Français', dir: 'ltr', htmlLang: 'fr' },
  easy: { code: 'easy', name: 'Easy-Read English', dir: 'ltr', htmlLang: 'en' },
};

function resolveLang(lang) {
  const l = String(lang || 'en').toLowerCase();
  if (l === 'easy-read' || l === 'easyread') return 'easy';
  return LOCALES[l] ? l : 'en';
}

const UI = {
  en: {
    report: 'OpenAccess report', score: 'Score', issues: 'issues',
    serious: 'serious', moderate: 'moderate', minor: 'minor',
    why: 'Why it matters', fix: 'Fix', line: 'line',
    none: 'No issues detected by this partial automated check.',
    note: 'Partial automated check only: this does not prove WCAG compliance; human testing with disabled users is essential.',
  },
  ar: {
    report: 'تقرير OpenAccess', score: 'النتيجة', issues: 'مشكلة',
    serious: 'خطيرة', moderate: 'متوسطة', minor: 'بسيطة',
    why: 'لماذا يهم', fix: 'الإصلاح', line: 'سطر',
    none: 'لم تُرصد مشاكل في هذا الفحص الآلي الجزئي.',
    note: 'فحص آلي جزئي فقط: لا يثبت مطابقة WCAG، والاختبار البشري مع ذوي الإعاقة ضروري.',
  },
  fr: {
    report: 'Rapport OpenAccess', score: 'Score', issues: 'problèmes',
    serious: 'grave', moderate: 'moyen', minor: 'mineur',
    why: "Pourquoi c'est important", fix: 'Correction', line: 'ligne',
    none: 'Aucun problème détecté par ce contrôle automatique partiel.',
    note: "Contrôle automatique partiel seulement : il ne prouve pas la conformité WCAG ; des tests avec des personnes handicapées sont essentiels.",
  },
  easy: {
    report: 'OpenAccess report (easy words)', score: 'Score', issues: 'problems',
    serious: 'big problem', moderate: 'problem', minor: 'small problem',
    why: 'Why this is a problem', fix: 'How to fix it', line: 'line',
    none: 'The computer found no problems. People still need to test the page.',
    note: 'A computer checked only part of the page. This does not prove the page follows WCAG. Disabled people must test it too.',
  },
};

// [title, why, fix] per rule — French.
const FR = {
  'html-lang': ["La langue de la page n'est pas déclarée", "Le lecteur d'écran peut prononcer la page dans la mauvaise langue.", 'Ajoutez lang à la balise <html>, par exemple <html lang="fr">.'],
  'doc-title': ["La page n'a pas de titre", "Le titre est la première chose annoncée par le lecteur d'écran et nomme l'onglet.", 'Ajoutez un <title> court et descriptif dans <head>.'],
  'img-alt': ["Image sans texte alternatif", "Les personnes aveugles n'entendent rien sur cette image, ou seulement un nom de fichier.", 'Ajoutez alt="courte description", ou alt="" si l\'image est seulement décorative.'],
  'form-label': ["Champ de formulaire sans étiquette", "On ne sait pas quoi écrire, et cliquer l'étiquette ne place pas le curseur dans le champ.", 'Ajoutez <label for="id-du-champ">, ou aria-label. Un placeholder seul ne suffit pas.'],
  'button-name': ["Bouton sans nom compréhensible", 'Le lecteur d\'écran dit seulement « bouton », sans dire à quoi il sert.', "Mettez un texte visible dans le bouton, ou ajoutez aria-label."],
  'link-text': ["Texte de lien vide ou vague", "« Cliquez ici » ne dit à personne où mène le lien.", 'Écrivez un texte qui décrit la destination, par exemple « Télécharger la liste des prix (PDF) ».'],
  'heading-h1': ["Pas de titre principal (h1)", "Les titres aident beaucoup de personnes à parcourir et comprendre la page.", 'Ajoutez un seul <h1> qui nomme le sujet de la page.'],
  'heading-multiple-h1': ["Plusieurs titres principaux h1", "Plusieurs titres principaux rendent la structure de la page confuse.", 'Gardez un seul <h1> ; transformez les autres en <h2>.'],
  'heading-skip': ["Les niveaux de titre sautent (par exemple h2 puis h4)", "Les sauts suggèrent des sections manquantes et cassent la navigation par titres.", 'Utilisez les titres dans l\'ordre : h1, puis h2, puis h3.'],
  'contrast': ["Le contraste du texte est peut-être trop faible", "Un texte peu contrasté est difficile ou impossible à lire pour les personnes malvoyantes.", "Visez un contraste d'au moins 4,5:1 pour le texte normal (WCAG AA)."],
  'focus-tabindex': ["tabindex positif trouvé", "Un tabindex supérieur à 0 casse l'ordre naturel du clavier.", 'Retirez tabindex, ou utilisez seulement "0" ou "-1".'],
  'focus-outline': ["Le contour de focus est supprimé en CSS", "Les personnes au clavier ne voient plus où elles sont sur la page.", "Ne supprimez jamais outline sans un style de focus visible de remplacement."],
  'viewport-zoom': ["Le zoom est désactivé", "Bloquer le zoom empêche les personnes malvoyantes d'agrandir le texte.", 'Retirez user-scalable=no et maximum-scale inférieur à 2 de la balise viewport.'],
  'duplicate-id': ["Attribut id en double", "Les id en double cassent les étiquettes, les liens et les références des technologies d'assistance.", 'Rendez chaque id unique sur la page.'],
  'iframe-title': ["Iframe sans titre", "Le lecteur d'écran ne peut pas dire ce que contient le cadre intégré.", "Ajoutez un attribut title descriptif à l'<iframe>."],
  'video-captions': ["Vidéo sans sous-titres", "Les personnes sourdes et malentendantes ne peuvent pas suivre la parole.", 'Ajoutez <track kind="captions"> avec un fichier de sous-titres.'],
};

// [title, why, fix] per rule — Easy-Read English. Short sentences.
const EASY = {
  'html-lang': ['The page does not say its language', 'A screen reader may say the words wrong.', 'Add lang to the html tag. Example: <html lang="en">.'],
  'doc-title': ['The page has no title', 'The title is the first thing a screen reader says.', 'Add a short title in the head of the page.'],
  'img-alt': ['A picture has no words', 'Blind people cannot see the picture. They hear nothing.', 'Add alt words that say what the picture shows. If the picture is only for looks, use alt="".'],
  'form-label': ['A box has no label', 'People do not know what to write in the box.', 'Add a label for the box. Words inside the box are not a label.'],
  'button-name': ['A button has no name', 'A screen reader only says "button". People do not know what it does.', 'Put words in the button. Or add aria-label.'],
  'link-text': ['A link does not say where it goes', '"Click here" does not tell people where the link goes.', 'Write words that say where the link goes. Example: "Price list (PDF)".'],
  'heading-h1': ['The page has no main title', 'Titles help people find things on the page.', 'Add one h1 title. It must say what the page is about.'],
  'heading-multiple-h1': ['The page has too many main titles', 'Many main titles make the page hard to understand.', 'Keep one h1. Make the other titles h2.'],
  'heading-skip': ['Titles jump over a step', 'Example: h2 then h4. This makes the page hard to follow.', 'Use titles in order: h1, then h2, then h3.'],
  'contrast': ['The words may be hard to see', 'Light words on a light page are hard to read.', 'Make the words much darker than the page. Aim for 4.5 to 1.'],
  'focus-tabindex': ['Keyboard order may break', 'A big tabindex number changes the Tab key order.', 'Take out tabindex. Or use only 0 or -1.'],
  'focus-outline': ['You cannot see where the keyboard is', 'People who use a keyboard need to see the box around links and buttons.', 'Do not take away the outline. Or add a clear new outline.'],
  'viewport-zoom': ['People cannot make the page bigger', 'Some people need big words to read.', 'Take out user-scalable=no. Let people zoom.'],
  'duplicate-id': ['Two things have the same id name', 'Same names break labels and links.', 'Give each thing its own id name.'],
  'iframe-title': ['A frame has no title', 'A screen reader cannot say what is in the frame.', 'Add a title to the iframe. Say what is inside.'],
  'video-captions': ['A video has no captions', 'Deaf people cannot hear the words in the video.', 'Add captions. Captions show the words on the screen.'],
};

module.exports = { LOCALES, UI, FR, EASY, resolveLang };
