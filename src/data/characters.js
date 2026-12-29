import { abilityError, dndStats } from './dnd5e.js'
import { domains, patrons, spellFields, validSelection } from './dndSpells.js'

export const points = 40
export const attributes = [
  'Força',
  'Resistência',
  'Mana',
  'Agilidade',
  'Precisão',
  'Velocidade',
  'Inteligência',
  'Percepção',
  'Furtividade',
  'Carisma',
]

export const species = {
  Starcan: {
    element: 'Arcano',
    skill: 'Magia Inata',
    effect:
      'Um espaço extra para uma magia do elemento de nascimento. Uma vez por descanso curto, com 1 de energia negativa no nível I.',
  },
  Navir: {
    element: 'Vento',
    skill: 'Voar',
    effect:
      'Sobrevoo evita dano físico corpo a corpo. Sofrer dano encerra o voo e faz perder um turno.',
  },
  Furhi: {
    element: 'Terra',
    skill: 'Duplação',
    effect:
      'Uma vez por descanso curto, recebe Condicionado por 2 turnos para realizar uma ação extra ou obter vantagem em uma rolagem.',
  },
  Hitol: {
    element: 'Água',
    skill: 'Aquolismo',
    effect:
      'Recupera 5 PV nas três primeiras vezes que bebe água após um descanso curto. Em batalha, isso consome o turno.',
  },
  Mifrem: {
    element: 'Fogo',
    skill: 'Jato Quente',
    effect:
      'Uma vez por descanso curto, torna o alvo Vulnerável por 2 turnos. Ele recebe 2 pontos adicionais de dano.',
  },
  Vithron: {
    element: 'Areia',
    skill: 'Picada de Cauda',
    effect:
      'Uma vez por descanso curto, paralisa por 2 turnos. O alvo perde 2 espaços de movimento e reduz à metade os testes de Agilidade e Velocidade.',
  },
  Yanto: {
    element: 'Natureza',
    skill: 'Alquimose',
    effect:
      'Três vezes por descanso curto, transmite por toque o efeito de uma poção feita com os recursos em mãos.',
  },
  Draucar: {
    element: 'Eletricidade',
    skill: 'Impulsão',
    effect:
      'Após andar 4 espaços, pode ganhar Carga por 2 turnos e se impulsionar até 2 espaços em qualquer direção.',
  },
  Lofrav: {
    element: 'Gelo',
    skill: 'Cópia',
    effect:
      'Uma vez por descanso curto, pode repetir a última ação de um oponente se for capaz de executá-la.',
  },
  Kachina: {
    element: 'Metal',
    skill: 'Proteger',
    effect:
      'Três vezes por descanso curto, concede Vanguarda a um aliado a até 2 espaços por 2 turnos, assumindo metade do dano conforme as condições do efeito.',
  },
  Andom: {
    element: 'Escuridão',
    skill: 'Véu de Sombra',
    effect:
      'Uma vez por descanso curto, ganha Invisibilidade e vantagem nos testes de Furtividade por 2 turnos.',
  },
  Humanita: {
    element: 'Luz',
    skill: 'Dualidade',
    effect:
      'Uma vez por descanso longo, por 3 turnos, fica Intangível (sem sofrer dano ou atacar) ou Amplificado (+3 ao causar e receber dano), conforme seu condicionamento.',
  },
}

export const classes = {
  Ladino: {
    skill: 'Eficiência',
    effect: 'Duas vezes por batalha, pode fazer uma interação extra a qualquer momento.',
  },
  Canalizador: {
    skill: 'Controle Elemental e Uniquidade',
    effect:
      'Um espaço de elemento e a capacidade de criar conjurações e modificadores. Projétil (/) alcança 5 espaços e exige Inteligência (30) e Precisão.',
  },
  Guerreiro: {
    skill: 'Fortalecimento',
    effect:
      'Uma vez por batalha, fica Fortalecido por 2 turnos. Causa 1 de dano físico a mais e recebe 1 a menos.',
  },
}
export const elements = [...Object.values(species).map((s) => s.element), 'Tempo', 'Espacial']
export const armor = {
  'Sem armadura': { defense: 0, movement: 0 },
  Leve: { defense: 1, movement: 1 },
  Média: { defense: 2, movement: -1 },
  Pesada: { defense: 3, movement: -2 },
}
export const weapons = [
  'Adaga',
  'Espada',
  'Machado',
  'Montante',
  'Rapieira',
  'Arco',
  'Lança',
  'Besta',
  'Escudo',
  'Luvas',
  'Martelo',
  'Cajado',
  'Harpa',
  'Varinha',
  'Tomo',
]

export function modifier(value) {
  return Math.floor(value / 2)
}

export function combatStats(sheet) {
  if (sheet.system === 'D&D 5e') return dndStats(sheet)
  const a = sheet.attributes
  const equipment = armor[sheet.armor]
  return {
    'Vida máxima': a.Resistência * 2,
    'Mana máxima': modifier(a.Mana),
    'Dano físico base': modifier(a.Força),
    'Dano mágico base': modifier(a.Inteligência),
    Movimento: 3 + Math.floor(a.Velocidade / 5) + equipment.movement,
    Mitigação: equipment.defense,
  }
}

export function remainingPoints(values) {
  const scores = attributes.map((key) => values[key])
  if (!scores.every((value) => Number.isInteger(value) && value >= 0)) return null
  return points - scores.reduce((sum, value) => sum + value, 0)
}

const storageKey = 'questboard:characters'
function readCharacters() {
  const sheets = JSON.parse(localStorage.getItem(storageKey) || '[]')
  if (!Array.isArray(sheets)) throw new Error('Fichas inválidas')
  return sheets
}

export function loadCharacters() {
  try {
    return readCharacters()
  } catch {
    return []
  }
}

export function validateCharacter(sheet) {
  if (sheet.system === 'D&D 5e' ? abilityError(sheet) : remainingPoints(sheet.attributes) !== 0)
    throw new Error('Distribuição inválida')
  if (
    sheet.system === 'D&D 5e' &&
    ((sheet.role === 'Clérigo' && !domains[sheet.domain]) ||
      (sheet.role === 'Bruxo' && !patrons[sheet.patron]) ||
      spellFields(sheet).some((field) => !validSelection(field, sheet[field.key])))
  )
    throw new Error('Seleção de magias inválida')
}

export function saveCharacter(sheet) {
  validateCharacter(sheet)
  const sheets = readCharacters()
  if (sheet.id) {
    const index = sheets.findIndex((item) => item.id === sheet.id)
    if (index < 0) throw new Error('Ficha indisponível')
    sheets[index] = sheet
  } else {
    sheets.unshift({ ...sheet, id: crypto.randomUUID() })
  }
  localStorage.setItem(storageKey, JSON.stringify(sheets))
}
