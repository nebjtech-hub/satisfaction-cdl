import { libelleTheme, libelleC2, libelleS1, libelleCanal } from './indicateurs'

const TZ = 'Africa/Libreville'
const vide = (x) => x === null || x === undefined || x === ''
const note = (x, nc = 'Non concerné') => (vide(x) ? '' : x === 0 ? nc : x)
const ouiNon = (x) => (x === true ? 'Oui' : x === false ? 'Non' : '')

const sousParcours = (r) =>
  r.parcours === 'consultation' ? 'Consultation'
    : r.nuitee === false ? 'Ambulatoire'
      : r.parcours === 'sejour' ? 'Séjour avec nuitée' : r.parcours || ''

const profilNps = (x) => (vide(x) ? '' : x >= 9 ? 'Promoteur' : x >= 7 ? 'Passif' : 'Détracteur')

// Moyenne des notes d'étapes renseignées (1 à 5), « Non concerné » exclu.
const moyenneEtapes = (r) => {
  const v = ['c1', 'c3', 'c4', 'c5', 'c6', 's2', 's3', 's4', 's5', 's6', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6']
    .map((k) => r[k]).filter((x) => x >= 1 && x <= 5)
  return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(2).replace('.', ',') : ''
}

const COLONNES = [
  // Identification
  ['ID réponse', (r) => r.id],
  ['Date', (r) => new Date(r.created_at).toLocaleDateString('fr-FR', { timeZone: TZ })],
  ['Heure', (r) => new Date(r.created_at).toLocaleTimeString('fr-FR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' })],
  ['Jour', (r) => new Date(r.created_at).toLocaleDateString('fr-FR', { timeZone: TZ, weekday: 'long' })],
  ['Vague', (r) => r.vague],
  ['Canal', (r) => libelleCanal(r.canal)],
  ['Parcours', (r) => sousParcours(r)],

  // Contact
  ['Nom du patient', (r) => r.nom || ''],
  ['Téléphone', (r) => r.telephone || ''],
  ['Accepte d’être recontacté (F5)', (r) => ouiNon(r.f5)],

  // Consultation
  ['C1 Accueil et formalités', (r) => note(r.c1)],
  ['C2 Temps d’attente', (r) => (r.c2 ? libelleC2(r.c2) : '')],
  ['C3 Explications du médecin', (r) => note(r.c3)],
  ['C4 Remise des résultats', (r) => note(r.c4, 'Pas d’examen')],
  ['C5 Propreté et confort des locaux', (r) => note(r.c5)],
  ['C6 Tarifs et facture', (r) => note(r.c6)],

  // Séjour
  ['Nuitée', (r) => (r.parcours === 'sejour' ? ouiNon(r.nuitee ?? true) : '')],
  ['S1 Type de séjour', (r) => (r.s1 ? libelleS1(r.s1) : '')],
  ['S2 Accueil et admission', (r) => note(r.s2)],
  ['S3 Écoute des soignants', (r) => note(r.s3)],
  ['S4 Explications des médecins', (r) => note(r.s4)],
  ['S5 Chambre', (r) => note(r.s5)],
  ['S6 Organisation de la sortie', (r) => note(r.s6)],

  // Ambulatoire
  ['A1 Accueil et admission', (r) => note(r.a1)],
  ['A2 Délai avant prise en charge', (r) => note(r.a2)],
  ['A3 Écoute de l’équipe soignante', (r) => note(r.a3)],
  ['A4 Explications des médecins', (r) => note(r.a4)],
  ['A5 Espace (box, fauteuil, repos)', (r) => note(r.a5)],
  ['A6 Organisation de la sortie', (r) => note(r.a6)],

  // Fin commune
  ['F1 Satisfaction globale (1-5)', (r) => r.f1 ?? ''],
  ['F1 Satisfait (4-5)', (r) => (vide(r.f1) ? '' : r.f1 >= 4 ? 'Oui' : 'Non')],
  ['F2 Recommandation (0-10)', (r) => r.f2 ?? ''],
  ['F2 Profil NPS', (r) => profilNps(r.f2)],
  ['F3 Priorité d’amélioration', (r) => (r.f3 ? libelleTheme(r.f3) : '')],
  ['F3 Autre (précision)', (r) => r.f3_autre || ''],
  ['F4 Une chose à changer', (r) => r.f4 || ''],
  ['Thème du commentaire (classement)', (r) => (r.theme_verbatim ? libelleTheme(r.theme_verbatim) : '')],

  // Analyse
  ['Moyenne des étapes (1-5)', moyenneEtapes],
  ['Durée de réponse (s)', (r) => r.duree_secondes ?? ''],
]

// Colonnes connues de la base : toute autre colonne ajoutée plus tard
// est exportée automatiquement à la fin, sous son nom technique.
const CONNUES = new Set(['id', 'created_at', 'vague', 'canal', 'parcours', 'nom', 'telephone', 'f5',
  'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'nuitee', 's1', 's2', 's3', 's4', 's5', 's6',
  'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'f1', 'f2', 'f3', 'f3_autre', 'f4', 'theme_verbatim', 'duree_secondes'])

const formatBrut = (v) => (vide(v) ? '' : typeof v === 'boolean' ? ouiNon(v) : typeof v === 'object' ? JSON.stringify(v) : v)

function colonnesCompletes(rows) {
  const extra = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((k) => !CONNUES.has(k))
  return [...COLONNES, ...extra.map((k) => [k, (r) => formatBrut(r[k])])]
}

const echapper = (v) => {
  let s = String(v ?? '')
  // Évite qu'Excel interprète un texte saisi par un patient comme une formule.
  if (/^[=+\-@]/.test(s) && !/^[+-]?\d/.test(s)) s = `'${s}`
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

// Séparateur « ; » et BOM UTF-8 : s'ouvre directement dans Excel en français.
export function exporterCsv(rows, nomFichier, colonnes) {
  const cols = colonnes || colonnesCompletes(rows)
  const entete = cols.map(([t]) => echapper(t)).join(';')
  const corps = rows.map((r) => cols.map(([, f]) => echapper(f(r))).join(';'))
  const blob = new Blob(['\uFEFF' + [entete, ...corps].join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = nomFichier
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

const col = (titre) => COLONNES.find(([t]) => t === titre)
export const COLONNES_VOLONTAIRES = [
  'ID réponse', 'Date', 'Heure', 'Canal', 'Parcours', 'Nom du patient', 'Téléphone',
  'F1 Satisfaction globale (1-5)', 'F2 Recommandation (0-10)', 'F3 Priorité d’amélioration', 'F4 Une chose à changer',
].map(col)
