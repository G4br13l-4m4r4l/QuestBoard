import { mod, roles, signed } from './dnd5e.js'
import { combatStats } from './characters.js'

// Efeitos no nível 1, conforme as fichas de D&D 5e do QuestBoard.
function effect(description, formula, attack = false, kind = 'dano') {
  return { description, formula, attack, kind }
}
const spells = {
  Alarme: 'Avisa quando uma criatura entra na área protegida.',
  Amizade:
    'Favorece seus testes de Carisma com uma criatura que não seja hostil. Ela percebe a influência ao final.',
  'Amizade Animal': 'Tenta encantar uma besta que possa ver e ouvir você.',
  'Armadura Arcana':
    'A CA de uma criatura sem armadura passa a ser 13 mais o modificador de Destreza.',
  'Armadura de Agathys':
    'Concede 5 PV temporários. Quem acertar você em corpo a corpo enquanto eles durarem sofre 5 de frio.',
  'Ataque Certeiro':
    'Estude um alvo para obter vantagem no primeiro ataque contra ele no turno seguinte.',
  'Auxílio Divino': effect('Adicione dano radiante a cada acerto com arma.', '1d4'),
  'Bom Fruto': 'Cria até dez frutos. Comer um deles recupera 1 PV.',
  'Bordão Místico': effect(
    'Encanta um bastão ou clava. Use o atributo de conjuração no ataque e no dano.',
    '1d8+mod',
  ),
  'Braços de Hadar': effect(
    'Tentáculos atingem criaturas próximas. Força reduz o dano necrótico à metade e evita perder reações.',
    '2d6',
  ),
  Bruxaria: effect(
    'Amaldiçoa um alvo. Cada ataque seu que o acerta causa dano necrótico adicional.',
    '1d6',
  ),
  Bênção: effect('Até três aliados somam o dado a ataques e salvaguardas.', '1d4', false, 'bônus'),
  'Chama Sagrada': effect(
    'Luz divina atinge o alvo. Uma salvaguarda de Destreza evita o dano radiante.',
    '1d8',
  ),
  'Chicote de Espinhos': effect(
    'Um ataque corpo a corpo perfura o alvo e pode puxá-lo até 3 m.',
    '1d6',
    true,
  ),
  Comando:
    'Dê uma ordem de uma palavra. Se falhar em Sabedoria, o alvo a obedece no próximo turno.',
  'Compreender Idiomas': 'Permite entender o sentido literal de idiomas falados e escritos.',
  Consertar: 'Repara uma pequena quebra ou rasgo em um objeto.',
  Constrição: 'Plantas tornam o terreno difícil e prendem quem falhar em Força.',
  'Convocar Familiar': 'Invoca um espírito em forma animal para auxiliar na exploração.',
  'Criar Chamas': effect(
    'Uma chama ilumina sua mão. Lance-a com um ataque à distância para causar dano de fogo.',
    '1d8',
    true,
  ),
  'Criar ou Destruir Água': 'Produz ou elimina água e pode criar chuva ou dissipar névoa.',
  'Curar Ferimentos': effect(
    'Recupere pontos de vida de uma criatura ao tocá-la.',
    '1d8+mod',
    false,
    'cura',
  ),
  'Detectar Magia': 'Revela a presença de magia nas proximidades e permite examinar auras.',
  'Detectar Veneno e Doença':
    'Localiza e identifica venenos, doenças e criaturas venenosas próximas.',
  'Detectar o Bem e Mal': 'Perceba criaturas sobrenaturais e locais consagrados ou profanados.',
  'Disco Flutuante de Tenser': 'Cria uma plataforma que segue você carregando objetos.',
  'Disfarçar-se': 'Altera sua aparência e a de seus pertences por ilusão.',
  Druidismo: 'Cria um pequeno efeito natural, como prever o tempo ou fazer uma flor desabrochar.',
  'Enfeitiçar Pessoa':
    'Um humanoide que falha em Sabedoria passa a tratar você como conhecido amigável.',
  'Escrita Ilusória': 'Oculta uma mensagem escrita de leitores não autorizados.',
  'Escudo Arcano':
    'Como reação, ganhe +5 de CA até o início do próximo turno e bloqueie Mísseis Mágicos.',
  'Escudo da Fé': 'Um campo protetor concede +2 de CA ao alvo enquanto durar a concentração.',
  'Espirro Ácido': effect(
    'Arremesse ácido contra um alvo ou dois próximos. Destreza evita o dano.',
    '1d6',
  ),
  Estabilizar: 'Estabiliza uma criatura viva com 0 PV por meio do toque.',
  'Falar com Animais': 'Permite conversar com bestas e compreender suas respostas.',
  'Fogo das Fadas':
    'Contorna alvos com luz, revelando criaturas invisíveis e dando vantagem a ataques contra alvos visíveis afetados.',
  'Globos de Luz': 'Cria até quatro luzes móveis que iluminam suavemente a área.',
  Heroísmo: 'Protege contra medo e concede PV temporários a cada turno.',
  Identificação: 'Revela propriedades mágicas de um objeto ou magias que afetam uma criatura.',
  'Ilusão Menor': 'Produz um som ou uma imagem estática de um objeto.',
  'Imagem Silenciosa': 'Projeta uma ilusão visual que pode se mover, sem produzir som.',
  'Infringir Ferimentos': effect(
    'Faça um ataque mágico corpo a corpo para causar dano necrótico.',
    '3d10',
    true,
  ),
  'Leque Cromático': effect(
    'Um clarão cega criaturas em cone. A rolagem determina quantos PV podem ser afetados, começando pelos menores.',
    '6d10',
    false,
    'PV afetados',
  ),
  Luz: 'Faz um objeto tocado emitir luz por até uma hora.',
  Mensagem: 'Sussurre uma mensagem a uma criatura e receba uma resposta em segredo.',
  'Mãos Flamejantes': effect(
    'Projete fogo em cone. Quem passar em Destreza sofre metade do dano.',
    '3d6',
  ),
  'Mãos Mágicas': 'Cria uma mão espectral para manipular objetos leves à distância.',
  'Mísseis Mágicos': effect(
    'Três dardos acertam automaticamente. Cada um causa 1d4 + 1 de energia. A rolagem soma os três.',
    '3d4+3',
  ),
  'Névoa Obscurecente': 'Cria uma nuvem de névoa densa que bloqueia a visão.',
  'Onda Trovejante': effect(
    'Uma onda de trovão empurra criaturas próximas. Constituição reduz o dano à metade e evita o empurrão.',
    '2d8',
  ),
  'Orbe Cromática': effect(
    'Faça um ataque à distância com um orbe de ácido, frio, fogo, eletricidade, veneno ou trovão.',
    '3d8',
    true,
  ),
  Orientação: effect(
    'Uma criatura pode somar o dado a um teste de atributo.',
    '1d4',
    false,
    'bônus',
  ),
  'Palavra Curativa': effect(
    'Uma palavra restaura os PV de uma criatura visível à distância.',
    '1d4+mod',
    false,
    'cura',
  ),
  'Passos Longos': 'Aumenta o deslocamento do alvo em 3 m por uma hora.',
  Perdição: effect(
    'Os alvos que falharem em Carisma subtraem o dado de ataques e salvaguardas.',
    '1d4',
    false,
    'penalidade',
  ),
  Prestidigitação: 'Cria pequenos efeitos mágicos, como limpar um objeto ou produzir faíscas.',
  'Proteção contra Lâminas':
    'Concede resistência a dano cortante, perfurante e contundente de ataques com armas.',
  'Proteção contra o Bem e Mal':
    'Dificulta ataques e efeitos de medo, possessão e encantamento de certas criaturas sobrenaturais.',
  'Purificar Alimentos': 'Remove doenças e venenos de alimentos e bebidas não mágicos.',
  'Queda Suave':
    'Como reação, desacelera a queda de até cinco criaturas para que pousem em segurança.',
  'Raio Adoecente': effect(
    'Ataque à distância com veneno. Se acertar, uma falha em Constituição também envenena o alvo.',
    '2d8',
    true,
  ),
  'Raio Guiador': effect(
    'Um ataque à distância causa dano radiante e favorece o próximo ataque contra o alvo.',
    '4d6',
    true,
  ),
  'Raio de Bruxa': effect(
    'Um arco elétrico liga você ao alvo atingido. Mantendo a ligação, use uma ação para repetir o dano.',
    '1d12',
    true,
  ),
  'Raio de Fogo': effect(
    'Lance uma centelha contra uma criatura ou objeto. Um acerto à distância causa dano de fogo.',
    '1d10',
    true,
  ),
  'Raio de Gelo': effect(
    'Um acerto à distância causa dano de frio e reduz o deslocamento em 3 m por um turno.',
    '1d8',
    true,
  ),
  'Rajada Mística': effect(
    'Dispare um feixe de energia com um ataque mágico à distância.',
    '1d10',
    true,
  ),
  'Rajada de Veneno': effect(
    'Uma nuvem tóxica causa dano de veneno se o alvo falhar em Constituição.',
    '1d12',
  ),
  'Recuo Acelerado': 'Permite disparar como ação bônus durante a concentração.',
  'Repreensão Infernal': effect(
    'Como reação a sofrer dano, envolva o agressor em fogo. Destreza reduz o dano à metade.',
    '2d10',
  ),
  Resistência: effect('O alvo pode somar o dado a uma salvaguarda.', '1d4', false, 'bônus'),
  'Riso Histérico de Tasha':
    'Uma crise de riso derruba e incapacita o alvo que falhar em Sabedoria.',
  Salto: 'Triplica a distância de salto de uma criatura.',
  Santuário:
    'Quem tentar atacar diretamente o protegido precisa passar em Sabedoria ou mudar de alvo.',
  'Servo Invisível': 'Cria uma força invisível para cumprir tarefas simples.',
  Sono: effect(
    'Adormeça criaturas a partir da que tem menos PV atuais. A rolagem define o total de PV que a magia alcança.',
    '5d8',
    false,
    'PV afetados',
  ),
  'Sussurros Dissonantes': effect(
    'Um sussurro causa dano psíquico e força o alvo a se afastar usando a reação. Sabedoria reduz o dano à metade e evita a fuga.',
    '3d6',
  ),
  Taumaturgia: 'Produz um sinal sobrenatural, como amplificar a voz ou fazer portas se abrirem.',
  'Toque Arrepiante': effect(
    'Um ataque à distância causa dano necrótico e impede a recuperação de PV por um turno.',
    '1d8',
    true,
  ),
  'Toque Chocante': effect(
    'Um ataque de toque causa dano elétrico e impede reações até o próximo turno do alvo.',
    '1d8',
    true,
  ),
  'Vitalidade Falsa': effect(
    'Envolva-se em energia necromântica e ganhe PV temporários.',
    '1d4+4',
    false,
    'PV temporários',
  ),
  'Zombaria Viciosa': effect(
    'Uma falha em Sabedoria causa dano psíquico e desvantagem no próximo ataque do alvo.',
    '1d4',
  ),
  'Área Escorregadia':
    'Cobre o chão de gordura. A área vira terreno difícil e uma falha em Destreza derruba a criatura.',
}

export function spellDetails(sheet, spell) {
  const dnd = sheet.system === 'D&D 5e'
  let info
  if (dnd) {
    const entry = spells[spell.label]
    if (typeof entry === 'string') return { description: entry }
    if (!entry) return { description: 'Sem descrição cadastrada.' }
    info = {
      ...entry,
      formula: entry.formula.replace('+mod', () => signed(mod(sheet, roles[sheet.role].magic))),
    }
  } else {
    const base = combatStats(sheet)['Dano mágico base']
    const demo = sheet.demo && sheet.id === 'demo-canalizador'
    if (demo && spell.label === 'Lâmina de vento')
      info = effect(
        'Um corte de ar atinge um alvo à distância. Some o dano mágico base ao resultado.',
        '2d6+' + base,
        true,
      )
    else if (demo && spell.label === 'Clarão estelar')
      info = effect(
        'Uma explosão de luz atinge a área escolhida. Some o dano mágico base uma vez.',
        '1d4+' + base,
      )
    else
      info = effect(
        spell.notes || 'Use a descrição de magia da ficha. Informe o dano em dados, como 2d6 + 4.',
        spell.notes || '',
        true,
      )
  }
  const match = info.formula.match(
    /\b(\d{1,2})d(100|20|12|10|8|6|4)\b(?:\s*([+-])\s*(\d{1,3})\b)?/i,
  )
  if (!match || +match[1] < 1 || +match[1] > 20)
    return { description: info.description, attack: info.attack }
  const quantity = Number(match[1])
  const size = Number(match[2])
  const modifier = Number(match[4] || 0) * (match[3] === '-' ? -1 : 1)
  const formula = spellFormula({ quantity, size, modifier })
  return { ...info, formula, quantity, size, modifier }
}

export function spellFormula({ quantity, size, modifier }) {
  return (
    quantity +
    'd' +
    size +
    (modifier ? ' ' + (modifier > 0 ? '+' : '−') + ' ' + Math.abs(modifier) : '')
  )
}
