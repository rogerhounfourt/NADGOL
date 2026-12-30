// Regras da rematrícula (formulário público e painel).
export const UNIDADES = ['Serrinha', 'Coité', 'Barrocas'] as const;
export const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];
export const TIMES = ['Bahia', 'Vitória', 'Flamengo', 'Corinthians', 'Palmeiras', 'São Paulo'];
export const WHATSAPP_NADGOL = '557599987715';
export const BUCKET_REMATRICULA = 'nadgol-rematriculas';

export const VAZIO = {
  alunoNome: '', alunoNascimento: '', unidade: '', plano: '', timeTorce: '',
  responsavelNome: '', responsavelCpf: '', responsavelWhatsapp: '',
  alunoWhatsapp: '', temIrmao: null as boolean | null, irmaoNome: '', escola: '', turno: '', integralDias: [] as string[],
  peso: '', altura: '', temSaude: null as boolean | null, saude: '', autorizaImagem: null as boolean | null, observacao: '',
};
export type Ficha = typeof VAZIO;

export const digitos = (t: string) => t.replace(/\D/g, '');

export const formatarCpf = (t: string) => digitos(t).slice(0, 11)
  .replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');

export function formatarFone(t: string) {
  const d = digitos(t).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  const meio = d.length <= 10 ? 6 : 7;
  return `(${d.slice(0, 2)}) ${d.slice(2, meio)}-${d.slice(meio)}`;
}

export function cpfValido(t: string) {
  const d = digitos(t);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  return [9, 10].every(n => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += Number(d[i]) * (n + 1 - i);
    return ((soma * 10) % 11) % 10 === Number(d[n]);
  });
}

export function idade(iso: string, hoje = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const n = new Date(`${iso}T00:00:00`);
  let a = hoje.getFullYear() - n.getFullYear();
  const m = hoje.getMonth() - n.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < n.getDate())) a--;
  return a >= 0 && a < 30 ? a : null;
}

export function lerPeso(t: string) {
  const n = Number(t.replace(',', '.'));
  return n >= 10 && n <= 200 ? Math.round(n * 10) / 10 : null;
}

/** Aceita 145 (cm) ou 1,45 (m). */
export function lerAltura(t: string) {
  const n = Number(t.replace(',', '.'));
  const cm = n > 0 && n < 3 ? n * 100 : n;
  return cm >= 70 && cm <= 230 ? Math.round(cm) : null;
}

export const dataBr = (iso: string) => iso.split('-').reverse().join('/');

export function validar(etapa: number, f: Ficha, temFoto: boolean) {
  const e: Record<string, string> = {};
  const nomeCompleto = (t: string) => t.trim().split(/\s+/).length >= 2;
  const foneOk = (t: string) => [10, 11].includes(digitos(t).length);
  if (etapa === 1) {
    if (!nomeCompleto(f.alunoNome)) e.alunoNome = 'Informe nome e sobrenome do aluno.';
    if (!f.alunoNascimento) e.alunoNascimento = 'Informe a data de nascimento.';
    else if (idade(f.alunoNascimento) === null) e.alunoNascimento = 'Confira a data de nascimento.';
    if (!temFoto) e.foto = 'Envie uma foto do atleta para o perfil no aplicativo.';
  }
  if (etapa === 2) {
    if (!f.unidade) e.unidade = 'Escolha a unidade.';
    if (!f.plano) e.plano = 'Escolha o plano.';
  }
  if (etapa === 3) {
    if (!nomeCompleto(f.responsavelNome)) e.responsavelNome = 'Informe nome e sobrenome do responsável.';
    if (!cpfValido(f.responsavelCpf)) e.responsavelCpf = 'CPF inválido. Confira os números.';
    if (!foneOk(f.responsavelWhatsapp)) e.responsavelWhatsapp = 'Informe o WhatsApp com DDD.';
  }
  if (etapa === 4) {
    if (digitos(f.alunoWhatsapp) && !foneOk(f.alunoWhatsapp)) e.alunoWhatsapp = 'Confira o WhatsApp do aluno ou deixe em branco.';
    if (f.temIrmao === null) e.temIrmao = 'Responda se tem irmão na Nadgol.';
    if (f.turno === 'Integral' && !f.integralDias.length) e.integralDias = 'Marque os dias em que ele faz integral na escola.';
  }
  if (etapa === 5) {
    if (lerPeso(f.peso) === null) e.peso = 'Informe o peso em kg. Ex.: 38,5';
    if (lerAltura(f.altura) === null) e.altura = 'Informe a altura. Ex.: 145 ou 1,45';
    if (f.temSaude === null) e.temSaude = 'Responda sobre saúde, alergia ou medicação.';
    else if (f.temSaude && !f.saude.trim()) e.saude = 'Descreva em poucas palavras.';
    if (f.autorizaImagem === null) e.autorizaImagem = 'Responda sobre o uso de imagem.';
  }
  return e;
}

/** Linha da tabela nadgol_rematriculas (chame só depois de validar todas as etapas). */
export function paraLinha(f: Ficha, escolaId: string, fotoPath: string) {
  const ou = (t: string) => t.trim() || null;
  return {
    escola_id: escolaId, foto_path: fotoPath,
    aluno_nome: f.alunoNome.trim(), aluno_nascimento: f.alunoNascimento,
    unidade: f.unidade, plano: f.plano, time_torce: ou(f.timeTorce),
    responsavel_nome: f.responsavelNome.trim(), responsavel_cpf: digitos(f.responsavelCpf), responsavel_whatsapp: digitos(f.responsavelWhatsapp),
    aluno_whatsapp: digitos(f.alunoWhatsapp) || null,
    tem_irmao: f.temIrmao === true, irmao_nome: f.temIrmao ? ou(f.irmaoNome) : null,
    escola_estudo: ou(f.escola), turno: f.turno || null, integral_dias: f.turno === 'Integral' ? f.integralDias : [],
    peso_kg: lerPeso(f.peso)!, altura_cm: lerAltura(f.altura)!,
    saude: f.temSaude ? ou(f.saude) : null, autoriza_imagem: f.autorizaImagem === true, observacao: ou(f.observacao),
  };
}
export type Linha = ReturnType<typeof paraLinha>;

/** Pares [rótulo, valor] usados na conferência, no painel e no resumo do WhatsApp. */
export function resumo(r: Linha): [string, string][] {
  const anos = idade(r.aluno_nascimento);
  const itens: [string, string | null][] = [
    ['Aluno', r.aluno_nome],
    ['Nascimento', `${dataBr(r.aluno_nascimento)}${anos === null ? '' : ` (${anos} anos)`}`],
    ['Unidade', r.unidade],
    ['Plano', r.plano === 'Start' ? 'Start (2x por semana)' : 'Pro (4x por semana)'],
    ['Responsável', r.responsavel_nome],
    ['CPF', formatarCpf(r.responsavel_cpf)],
    ['WhatsApp', formatarFone(r.responsavel_whatsapp)],
    ['WhatsApp do aluno', r.aluno_whatsapp && formatarFone(r.aluno_whatsapp)],
    ['Irmão na Nadgol', r.tem_irmao ? `Sim${r.irmao_nome ? ` — ${r.irmao_nome}` : ''}` : 'Não'],
    ['Time que torce', r.time_torce],
    ['Peso', `${String(r.peso_kg).replace('.', ',')} kg`],
    ['Altura', `${r.altura_cm} cm`],
    ['Escola onde estuda', r.escola_estudo || r.turno
      ? `${r.escola_estudo ?? '—'}${r.turno ? ` · turno ${r.turno.toLowerCase()}` : ''}${r.integral_dias.length ? ` (${r.integral_dias.join(', ').toLowerCase()})` : ''}`
      : null],
    ['Saúde/alergia/medicação', r.saude ?? 'Nada a declarar'],
    ['Autoriza uso de imagem', r.autoriza_imagem ? 'Sim' : 'Não'],
    ['Observação', r.observacao],
  ];
  return itens.filter((i): i is [string, string] => Boolean(i[1]));
}

export const textoWhatsapp = (r: Linha) =>
  ['*REMATRÍCULA NADGOL ACADEMY*', 'Atualização de dados', '', ...resumo(r).map(([k, v]) => `*${k}:* ${v}`)].join('\n');
