import { combatStats } from './characters.js'
import { checkModifier } from './mobileCharacters.js'

// Terravoid não define dados de arma na ficha. Estes valores são ajustáveis no combate.
const terra = {
  adaga: [4, 'Agilidade', 'Lâmina curta para golpes rápidos.'],
  espada: [8, 'Força', 'Lâmina de uma mão para combate próximo.'],
  machado: [10, 'Força', 'Golpe cortante de impacto pesado.'],
  montante: [6, 'Força', 'Espada pesada empunhada com as duas mãos.', 2],
  rapieira: [8, 'Agilidade', 'Lâmina estreita para estocadas precisas.'],
  arco: [8, 'Precisão', 'Dispara flechas à distância.'],
  lança: [6, 'Força', 'Perfura o alvo com a ponta da haste.'],
  besta: [10, 'Precisão', 'Dispara virotes à distância.'],
  escudo: [4, 'Força', 'Golpe de impacto com a borda do escudo.'],
  luvas: [4, 'Agilidade', 'Reforçam ataques com os punhos.'],
  martelo: [8, 'Força', 'Golpe contundente de curta distância.'],
  cajado: [8, 'Inteligência', 'Canaliza energia em um golpe mágico.'],
  harpa: [6, 'Inteligência', 'Projeta uma onda de energia sonora.'],
  varinha: [6, 'Inteligência', 'Concentra energia em um disparo mágico.'],
  tomo: [8, 'Inteligência', 'Libera energia arcana das páginas do tomo.'],
}

// D&D 5e (2014), dano de uma mão para armas versáteis.
const dnd = {
  adaga: [4, 'Acuidade', 'Perfurante · leve e arremessável.'],
  'espada curta': [6, 'Acuidade', 'Perfurante · leve e de acuidade.'],
  'espada longa': [8, 'Força', 'Cortante · versátil, 1d10 com duas mãos.'],
  cimitarra: [6, 'Acuidade', 'Cortante · leve e de acuidade.'],
  rapieira: [8, 'Acuidade', 'Perfurante · permite usar Força ou Destreza.'],
  montante: [6, 'Força', 'Cortante · pesada, exige duas mãos.', 2],
  'machado de batalha': [8, 'Força', 'Cortante · versátil, 1d10 com duas mãos.'],
  'machado grande': [12, 'Força', 'Cortante · pesado, exige duas mãos.'],
  machadinha: [6, 'Força', 'Cortante · leve e arremessável.'],
  'martelo de guerra': [8, 'Força', 'Contundente · versátil, 1d10 com duas mãos.'],
  'martelo leve': [4, 'Força', 'Contundente · leve e arremessável.'],
  marreta: [6, 'Força', 'Contundente · pesada, exige duas mãos.', 2],
  maça: [6, 'Força', 'Contundente · arma simples de uma mão.'],
  clava: [4, 'Força', 'Contundente · arma leve.'],
  bordão: [6, 'Força', 'Contundente · versátil, 1d8 com duas mãos.'],
  lança: [6, 'Força', 'Perfurante · arremessável e versátil, 1d8 com duas mãos.'],
  azagaia: [6, 'Força', 'Perfurante · pode ser arremessada.'],
  'arco curto': [6, 'Destreza', 'Perfurante · dispara flechas com as duas mãos.'],
  'arco longo': [8, 'Destreza', 'Perfurante · arco pesado de duas mãos.'],
  'besta leve': [8, 'Destreza', 'Perfurante · exige recarga e duas mãos.'],
  'besta pesada': [10, 'Destreza', 'Perfurante · pesada, exige recarga e duas mãos.'],
  'besta de mão': [6, 'Destreza', 'Perfurante · leve, exige recarga.'],
  funda: [4, 'Destreza', 'Contundente · arremessa munição à distância.'],
  dardo: [4, 'Acuidade', 'Perfurante · arremessável e de acuidade.'],
}
const aliases = {
  espada: 'espada longa',
  machado: 'machado de batalha',
  arco: 'arco longo',
  besta: 'besta leve',
  cajado: 'bordão',
  martelo: 'martelo de guerra',
  'espada grande': 'montante',
  'machado de duas mãos': 'machado grande',
}

function parseWeapon(sheet, line) {
  const isDnd = sheet.system === 'D&D 5e'
  const text = line.replace(/−/g, '-')
  const attack =
    text.match(/(?:(?:ataque|acerto|atq\.?)\s*:?\s*(?:1?d20\s*)?|1?d20\s*)([+-]?\s*\d{1,3})\b/i) ??
    text.match(/(?:^|[,:(·])\s*([+-]\s*\d{1,3})\b/)
  const damage = text
    .replace(attack?.[0] ?? '', '')
    .match(/\b(\d{1,2})?d(100|12|10|8|6|4)\b(?:\s*([+-])\s*(\d{1,3})\b)?/i)
  const label =
    text.split(/\s*(?:[·(:]|,|\s+-\s+|\b(?:ataque|acerto|atq|dano)\b|\b\d*d\d+\b)/i)[0].trim() ||
    line
  const name = label.toLowerCase()
  const profile = isDnd ? dnd[aliases[name] ?? name] : terra[name]
  const [size, stat, description, quantity = 1] = profile ?? [
    8,
    'Força',
    'Arma personalizada. Confira o atributo e os dados antes de rolar.',
  ]
  const attribute =
    stat === 'Acuidade'
      ? checkModifier(sheet, 'Destreza') > checkModifier(sheet, 'Força')
        ? 'Destreza'
        : 'Força'
      : stat
  const dice = Number(damage?.[1] ?? 1)
  const explicit = damage && dice > 0 && dice <= 20
  const proficient =
    isDnd &&
    (sheet.demo ||
      ['Guerreiro', 'Bárbaro', 'Paladino', 'Patrulheiro'].includes(sheet.role) ||
      sheet.proficiencies?.toLowerCase().includes(name))
  return {
    label,
    description,
    attribute,
    proficient: !!proficient,
    size: explicit ? Number(damage[2]) : size,
    quantity: explicit ? dice : quantity,
    attack: attack ? Number(attack[1].replace(/\s/g, '')) : null,
    bonus: explicit && damage[3] ? Number(damage[3] + damage[4]) : null,
    notes: line !== label ? line : '',
    custom: !profile,
  }
}

export function combatWeapons(sheet) {
  const lines = Array.isArray(sheet.weapons)
    ? sheet.weapons
    : (sheet.weapons ?? '').split(/[\n;]|,(?!\s*(?:ataque\b|dano\b|acerto\b|atq\b|[+-]?\d))/i)
  const items = lines.map((s) => s.trim()).filter(Boolean)
  return (items.length ? items : ['Ataque livre']).map((line) => parseWeapon(sheet, line))
}

export function weaponValues(sheet, weapon) {
  const dnd = sheet.system === 'D&D 5e'
  const stat = checkModifier(sheet, weapon.attribute)
  const magic = weapon.attribute === 'Inteligência'
  const base = dnd ? stat : combatStats(sheet)[magic ? 'Dano mágico base' : 'Dano físico base']
  return {
    attack: weapon.attack ?? stat + (dnd && weapon.proficient ? 2 : 0),
    damage: weapon.bonus ?? base,
    type: dnd ? weapon.attribute : magic ? 'Mágico' : 'Físico',
  }
}
