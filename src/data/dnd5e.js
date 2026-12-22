export const abilities = [
  'Força',
  'Destreza',
  'Constituição',
  'Inteligência',
  'Sabedoria',
  'Carisma',
]
export const races = {
  'Anão da colina': { Constituição: 2, Sabedoria: 1 },
  'Anão da montanha': { Constituição: 2, Força: 2 },
  'Alto elfo': { Destreza: 2, Inteligência: 1 },
  'Elfo da floresta': { Destreza: 2, Sabedoria: 1 },
  'Elfo negro (drow)': { Destreza: 2, Carisma: 1 },
  'Halfling pés leves': { Destreza: 2, Carisma: 1 },
  'Halfling robusto': { Destreza: 2, Constituição: 1 },
  Humano: Object.fromEntries(abilities.map((key) => [key, 1])),
  Draconato: { Força: 2, Carisma: 1 },
  'Gnomo da floresta': { Inteligência: 2, Destreza: 1 },
  'Gnomo das rochas': { Inteligência: 2, Constituição: 1 },
  'Meio-elfo': { Carisma: 2 },
  'Meio-orc': { Força: 2, Constituição: 1 },
  Tiefling: { Inteligência: 1, Carisma: 2 },
}
export const roles = {
  Bárbaro: { die: 12, saves: ['Força', 'Constituição'] },
  Bardo: { die: 8, saves: ['Destreza', 'Carisma'], magic: 'Carisma' },
  Bruxo: { die: 8, saves: ['Sabedoria', 'Carisma'], magic: 'Carisma' },
  Clérigo: { die: 8, saves: ['Sabedoria', 'Carisma'], magic: 'Sabedoria' },
  Druida: { die: 8, saves: ['Inteligência', 'Sabedoria'], magic: 'Sabedoria' },
  Feiticeiro: { die: 6, saves: ['Constituição', 'Carisma'], magic: 'Carisma' },
  Guerreiro: { die: 10, saves: ['Força', 'Constituição'] },
  Ladino: { die: 8, saves: ['Destreza', 'Inteligência'] },
  Mago: { die: 6, saves: ['Inteligência', 'Sabedoria'], magic: 'Inteligência' },
  Monge: { die: 8, saves: ['Força', 'Destreza'] },
  Paladino: { die: 10, saves: ['Sabedoria', 'Carisma'] },
  Patrulheiro: { die: 10, saves: ['Força', 'Destreza'] },
}
export const backgrounds = [
  'Acólito',
  'Artesão de guilda',
  'Artista',
  'Charlatão',
  'Criminoso',
  'Eremita',
  'Forasteiro',
  'Herói do povo',
  'Marinheiro',
  'Nobre',
  'Órfão',
  'Sábio',
  'Soldado',
  'Personalizado',
]
export const skills = [
  'Acrobacia',
  'Adestrar Animais',
  'Arcanismo',
  'Atletismo',
  'Atuação',
  'Enganação',
  'Furtividade',
  'História',
  'Intimidação',
  'Intuição',
  'Investigação',
  'Medicina',
  'Natureza',
  'Percepção',
  'Persuasão',
  'Prestidigitação',
  'Religião',
  'Sobrevivência',
]
export const armors = {
  'Sem armadura': { base: 10 },
  Acolchoada: { base: 11 },
  Couro: { base: 11 },
  'Couro batido': { base: 12 },
  Peles: { base: 12, medium: true },
  'Camisão de malha': { base: 13, medium: true },
  Brunea: { base: 14, medium: true },
  Peitoral: { base: 14, medium: true },
  'Meia-armadura': { base: 15, medium: true },
  'Cota de anéis': { base: 14, heavy: true },
  'Cota de malha': { base: 16, heavy: true },
  'Cota de talas': { base: 17, heavy: true },
  Placas: { base: 18, heavy: true },
}
export const standard = [15, 14, 13, 12, 10, 8]
export const methods = ['Conjunto padrão', 'Compra de pontos', 'Rolagem manual']
const costs = [0, 1, 2, 3, 4, 5, 7, 9]
export function newDndSheet() {
  return {
    system: 'D&D 5e',
    level: 1,
    species: null,
    role: null,
    method: methods[0],
    attributes: Object.fromEntries(abilities.map((key, i) => [key, standard[i]])),
    bonuses: [],
    skills: [],
    armor: 'Sem armadura',
    shield: false,
  }
}
export function pointsLeft(sheet) {
  return 27 - abilities.reduce((sum, key) => sum + costs[sheet.attributes[key] - 8], 0)
}
export function abilityError(sheet) {
  const values = abilities.map((key) => sheet.attributes[key])
  const manual = sheet.method === methods[2]
  if (!values.every((n) => Number.isInteger(n) && n >= (manual ? 3 : 8) && n <= (manual ? 18 : 15)))
    return manual ? 'Use valores inteiros de 3 a 18.' : 'Use valores inteiros de 8 a 15.'
  if (sheet.method === methods[0] && values.sort((a, b) => b - a).some((n, i) => n !== standard[i]))
    return 'Use cada valor do conjunto padrão uma vez.'
  if (sheet.method === methods[1] && pointsLeft(sheet) < 0)
    return 'O custo excede os 27 pontos disponíveis.'
  return ''
}
export function bonus(sheet, key) {
  if (sheet.species === 'Meio-elfo' && sheet.bonuses.includes(key)) return 1
  return races[sheet.species]?.[key] ?? 0
}
export function mod(sheet, key) {
  return Math.floor((sheet.attributes[key] + bonus(sheet, key) - 10) / 2)
}
export function signed(n) {
  return n >= 0 ? '+' + n : String(n)
}
export function dndStats(sheet) {
  const dex = mod(sheet, 'Destreza')
  const con = mod(sheet, 'Constituição')
  const armor = armors[sheet.armor]
  let ac = armor.base + (armor.heavy ? 0 : armor.medium ? Math.min(2, dex) : dex)
  if (sheet.armor === 'Sem armadura') {
    if (sheet.role === 'Bárbaro') ac += Math.max(0, con)
    if (sheet.role === 'Monge' && !sheet.shield) ac += Math.max(0, mod(sheet, 'Sabedoria'))
  }
  const speed = /^(Anão|Halfling|Gnomo)/.test(sheet.species)
    ? 7.5
    : sheet.species === 'Elfo da floresta'
      ? 10.5
      : 9
  return {
    'Vida máxima': roles[sheet.role].die + con + Number(sheet.species === 'Anão da colina'),
    CA: ac + (sheet.shield ? 2 : 0),
    Iniciativa: signed(dex),
    'Desloc. racial': speed.toLocaleString('pt-BR') + ' m',
    'Percepção passiva':
      10 + mod(sheet, 'Sabedoria') + (sheet.skills.includes('Percepção') ? 2 : 0),
    Proficiência: '+2',
  }
}
