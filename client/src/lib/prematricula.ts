// Pré-matrícula da Nadgol (aluno novo): validação e resumo. Os campos sem coluna própria vão em `ficha`.
import { cpfValido, dataBr, digitos, formatarCpf, formatarFone, idade, lerAltura, lerPeso } from './rematricula';

export const LOCAIS = {
  Serrinha: 'Arena Shopping Serrinha',
  Coité: 'Arena Digital Telecom',
  Barrocas: 'Clube de Campo Selão (CCS)',
} as const;
export const POSICOES = ['Atleta de linha', 'Goleiro'];
export const OBJETIVOS = ['Se tornar um profissional', 'Jogar e estudar nos Estados Unidos', 'Praticar um esporte', 'Alcançar metas de saúde e bem estar'];
export const PLANOS = {
  Start: 'Start — R$ 75/mês (2 treinos por semana)',
  Pro: 'Pro — R$ 170/mês (4 treinos por semana)',
  Ajuda: 'Ainda quero ajuda para escolher',
} as const;
export const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');

export const VAZIO = {
  unidade: '', alunoNome: '', nascimento: '', peso: '', altura: '', alunoWhatsapp: '', posicao: '', objetivo: '',
  responsavelNome: '', responsavelCpf: '', responsavelEmail: '', responsavelWhatsapp: '',
  cep: '', endereco: '', estado: 'BA', cidade: '', numero: '', bairro: '',
  plano: '', termos: false,
};
export type Ficha = typeof VAZIO;

export const formatarCep = (t: string) => digitos(t).slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2');

/** Lista do que falta ou está errado; vazia = pode enviar. */
export function validar(f: Ficha): string[] {
  const e: string[] = [];
  const nome = (t: string) => t.trim().split(/\s+/).length >= 2 && t.trim().length <= 120;
  const fone = (t: string) => [10, 11].includes(digitos(t).length);
  if (!f.unidade) e.push('Unidade');
  if (!nome(f.alunoNome)) e.push('Nome completo do aluno');
  if (idade(f.nascimento) === null) e.push('Data de nascimento');
  if (lerPeso(f.peso.replace(/[^\d.,]/g, '')) === null) e.push('Peso (ex.: 45)');
  if (lerAltura(f.altura.replace(/[^\d.,]/g, '')) === null) e.push('Altura (ex.: 1,60)');
  if (digitos(f.alunoWhatsapp) && !fone(f.alunoWhatsapp)) e.push('WhatsApp do aluno (com DDD, ou deixe em branco)');
  if (!f.posicao) e.push('Posição');
  if (!f.objetivo) e.push('Objetivo do aluno');
  if (!nome(f.responsavelNome)) e.push('Nome completo do responsável');
  if (!cpfValido(f.responsavelCpf)) e.push('CPF válido do responsável');
  if (!/^\S+@\S+\.\S+$/.test(f.responsavelEmail.trim())) e.push('E-mail do responsável');
  if (!fone(f.responsavelWhatsapp)) e.push('WhatsApp do responsável (com DDD)');
  if (digitos(f.cep).length !== 8) e.push('CEP');
  for (const [k, r] of [['endereco', 'Endereço'], ['estado', 'Estado'], ['cidade', 'Cidade'], ['numero', 'Número'], ['bairro', 'Bairro']] as const)
    if (!f[k].trim()) e.push(r);
  if (!f.plano) e.push('Plano');
  if (!f.termos) e.push('Aceite dos termos de pagamento');
  return e;
}

/** Linha de nadgol_pre_matriculas (chame só depois de validar). */
export function paraLinha(f: Ficha, escolaId: string, fotoPath: string | null) {
  return {
    escola_id: escolaId, foto_path: fotoPath,
    nome_atleta: f.alunoNome.trim(), data_nascimento: f.nascimento, posicao: f.posicao,
    nome_responsavel: f.responsavelNome.trim(), telefone_responsavel: digitos(f.responsavelWhatsapp),
    email_responsavel: f.responsavelEmail.trim(), bairro: f.bairro.trim(), cidade: f.cidade.trim(),
    ficha: {
      unidade: f.unidade, plano: f.plano, objetivo: f.objetivo,
      peso_kg: lerPeso(f.peso.replace(/[^\d.,]/g, ''))!, altura_cm: lerAltura(f.altura.replace(/[^\d.,]/g, ''))!,
      aluno_whatsapp: digitos(f.alunoWhatsapp) || null, responsavel_cpf: digitos(f.responsavelCpf),
      cep: digitos(f.cep), endereco: f.endereco.trim(), numero: f.numero.trim(), estado: f.estado,
      termos_aceitos: f.termos,
    },
  };
}
export type Linha = ReturnType<typeof paraLinha>;

/** Pares [rótulo, valor] para o painel e o WhatsApp. */
export function resumo(r: Linha): [string, string][] {
  const x = r.ficha;
  return [
    ['Unidade', x.unidade],
    ['Aluno', r.nome_atleta],
    ['Nascimento', `${dataBr(r.data_nascimento)} (${idade(r.data_nascimento) ?? '?'} anos)`],
    ['Peso', `${String(x.peso_kg).replace('.', ',')} kg`],
    ['Altura', `${x.altura_cm} cm`],
    ['WhatsApp do aluno', x.aluno_whatsapp ? formatarFone(x.aluno_whatsapp) : '-'],
    ['Posição', r.posicao],
    ['Objetivo', x.objetivo],
    ['Responsável financeiro', r.nome_responsavel],
    ['CPF', formatarCpf(x.responsavel_cpf)],
    ['E-mail', r.email_responsavel],
    ['WhatsApp', formatarFone(r.telefone_responsavel)],
    ['Endereço', `${x.endereco}, ${x.numero} — ${r.bairro}, ${r.cidade}/${x.estado} · CEP ${formatarCep(x.cep)}`],
    ['Plano', PLANOS[x.plano as keyof typeof PLANOS] ?? x.plano],
    ['Termos de pagamento', x.termos_aceitos ? 'Aceitos' : 'Não'],
  ];
}

export const textoWhatsapp = (r: Linha) =>
  ['*PRÉ-MATRÍCULA — NADGOL ACADEMY*', '', ...resumo(r).map(([k, v]) => `*${k}:* ${v}`)].join('\n');
