import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAthletes, useFinancial, useDashboard, competenciaAtual } from '@/lib/queries';
import { Loading, ErrorState } from '@/components/PageState';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import AvatarAtleta from '@/components/AvatarAtleta';
import { useApp } from '@/contexts/AppContext';
import { Users, UserCheck, TrendingUp, Trophy, AlertCircle } from 'lucide-react';
import { canAccess } from '@/lib/permissions';

function AnimatedNumber({ value, duration = 1200 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = value / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); clearInterval(timer); }
      else setDisplay(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <>{display}</>;
}

export default function Dashboard() {
  const { currentUser } = useApp();
  const [, navigate] = useLocation();
  const equipe = currentUser?.role === 'admin' || currentUser?.role === 'coach';
  const atl = useAthletes();
  const fin = useFinancial(competenciaAtual());
  const dash = useDashboard();
  const athletes = atl.data ?? [];
  const financial = fin.data ?? [];
  const totalAthletes = athletes.filter(a => a.status === 'active').length;
  const presentToday = dash.data?.presentes ?? 0;
  const absentToday = dash.data?.ausentes ?? 0;
  const lateToday = dash.data?.atrasados ?? 0;
  const registrosHoje = presentToday + absentToday + lateToday;
  const attendanceRate = registrosHoje ? Math.round(((presentToday + lateToday) / registrosHoje) * 100) : 0;
  const hoje = new Date();
  const mmdd = (d: string) => d.slice(5, 10);
  const hojeMD = `${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
  const ativos = athletes.filter(a => a.status === 'active' && a.birthDate);
  const aniversariantesHoje = ativos.filter(a => mmdd(a.birthDate) === hojeMD);
  const proximosAniv = ativos
    .filter(a => mmdd(a.birthDate) > hojeMD).sort((a, b) => mmdd(a.birthDate).localeCompare(mmdd(b.birthDate))).slice(0, 3);
  const linkParabens = (a: { name: string; phone: string; birthDate: string }) => {
    const num = (a.phone || '').replace(/\D/g, '');
    if (num.length < 10) return null;
    const idade = hoje.getFullYear() - Number(a.birthDate.slice(0, 4));
    const msg = `Parabéns, ${a.name.split(' ')[0]}! A família Nadgol Academy deseja um dia incrível e um novo ciclo cheio de gols, evolução e conquistas. Feliz aniversário de ${idade} anos!`;
    return `https://wa.me/${num.startsWith('55') && num.length >= 12 ? num : '55' + num}?text=${encodeURIComponent(msg)}`;
  };
  const pendingPayments = financial.filter(f => f.status === 'pending' || f.status === 'overdue').length;
  const EVOLUTION_DATA = dash.data?.evolucao ?? [];
  const PERFORMANCE_DATA = [...athletes]
    .map(a => ({ name: a.name.split(' ')[0], score: (a.goals ?? 0) * 3 + (a.assists ?? 0) * 2 }))
    .sort((a, b) => b.score - a.score).slice(0, 5);
  const ATTENDANCE_DISTRIBUTION = [
    { name: 'Presentes', value: presentToday, color: '#E8E8E8' },
    { name: 'Ausentes', value: absentToday, color: '#EF4444' },
    { name: 'Atrasados', value: lateToday, color: '#9CA3AF' },
  ];
  const competitionsCount = dash.data?.competicoes ?? 0;

  const pode = (id: string) => !!currentUser && canAccess(currentUser.role, id);
  const atalhos = [
    { id: 'attendance', label: 'Fazer chamada' },
    { id: 'athletes', label: 'Ver atletas' },
    { id: 'classes', label: 'Turmas' },
  ].filter(a => pode(a.id));
  const pendencias = !equipe ? [] : [
    registrosHoje === 0 && pode('attendance') && { id: 'attendance', icon: UserCheck, titulo: 'Chamada de hoje', texto: 'Nenhuma presença registrada hoje.' },
    pendingPayments > 0 && pode('financial') && { id: 'financial', icon: AlertCircle, titulo: 'Mensalidades', texto: `${pendingPayments} pendentes ou atrasadas neste mês.` },
  ].filter(x => !!x);
  const bloco = { background: '#111111', border: '1px solid #222', borderRadius: '24px', marginBottom: '16px' } as const;
  const rotulo = { fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase' as const, color: 'rgba(255,255,255,0.5)', margin: 0 };
  const pilula = { padding: '12px 20px', borderRadius: '999px', border: '1px solid #333', background: 'transparent', color: '#fff', fontWeight: 700, fontSize: '14px', cursor: 'pointer' } as const;

  if (atl.isLoading || dash.isLoading) return <Loading />;
  if (atl.isError || dash.isError) return <ErrorState onRetry={() => { atl.refetch(); dash.refetch(); }} />;

  const ChartCard = ({ title, children, delay, onClick }: any) => (
    <div
      style={{
        padding: '24px',
        background: '#111111',
        border: '1px solid #1E1E1E',
        borderRadius: '18px',
        opacity: 0,
        animation: `fadeInUp 0.5s cubic-bezier(0.23, 1, 0.32, 1) ${delay}ms forwards`,
        cursor: onClick ? 'pointer' : undefined,
        transition: 'border-color 200ms',
      }}
      onClick={onClick}
      onMouseEnter={(e: any) => { if (onClick) e.currentTarget.style.borderColor = '#2A2A2A'; }}
      onMouseLeave={(e: any) => { if (onClick) e.currentTarget.style.borderColor = '#1E1E1E'; }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
        <div style={{ width: '3px', height: '18px', background: '#C93434', borderRadius: '2px' }} />
        <h3 style={{ fontFamily: 'system-ui, sans-serif', fontWeight: 700, fontSize: '16px', color: '#fff', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
          {title}
        </h3>
      </div>
      {children}
    </div>
  );

  return (
    <div style={{ padding: '16px', maxWidth: '1100px', margin: '0 auto' }}>
      {/* Saudação */}
      <section style={{ ...bloco, position: 'relative', overflow: 'hidden', padding: '24px', background: 'radial-gradient(circle at 100% 0%, rgba(201,52,52,0.28), transparent 60%), #111111' }}>
        <svg aria-hidden="true" viewBox="0 0 200 200" style={{ position: 'absolute', right: '-40px', top: '10px', width: '220px', opacity: 0.18, pointerEvents: 'none' }} fill="none" stroke="#fff">
          <circle cx="100" cy="100" r="70" /><path d="M100 0v200" /><circle cx="100" cy="100" r="3" fill="#fff" />
        </svg>
        <p style={rotulo}>{hoje.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h2 style={{ fontSize: '34px', fontWeight: 800, color: '#fff', lineHeight: 1.1, margin: '8px 0 10px' }}>
          {hoje.getHours() < 12 ? 'Bom dia' : hoje.getHours() < 18 ? 'Boa tarde' : 'Boa noite'}, <span style={{ color: '#C93434' }}>{currentUser?.name.split(' ')[0]}</span>
        </h2>
        <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.65)', margin: '0 0 18px', maxWidth: '420px' }}>
          {totalAthletes} atletas ativos · {presentToday + lateToday} presentes hoje.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', position: 'relative' }}>
          {atalhos.map((a, n) => (
            <button key={a.id} onClick={() => navigate('/' + a.id)} style={{ ...pilula, ...(n === 0 ? { background: '#C93434', borderColor: '#C93434' } : {}) }}>{a.label}</button>
          ))}
        </div>
      </section>

      {equipe && aniversariantesHoje.length > 0 && (
        <div style={{ marginBottom: '24px', padding: '16px 20px', background: 'linear-gradient(135deg, rgba(156,163,175,0.10), rgba(201,52,52,0.06))', border: '1px solid rgba(156,163,175,0.3)', borderRadius: '18px' }}>
          <p style={{ fontFamily: 'system-ui, sans-serif', fontWeight: 700, fontSize: '16px', color: '#9CA3AF', letterSpacing: '0.5px', textTransform: 'uppercase', margin: '0 0 10px' }}>🎂 Aniversariantes de hoje</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {aniversariantesHoje.map(a => {
                const link = linkParabens(a);
                return (
                  <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <AvatarAtleta nome={a.name} foto={a.photo} tamanho={40} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: 'system-ui, sans-serif', fontSize: '14px', color: '#fff', fontWeight: 600, margin: 0 }}>{a.name}</p>
                      <p style={{ fontFamily: 'system-ui, sans-serif', fontSize: '12px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>Faz {hoje.getFullYear() - Number(a.birthDate.slice(0, 4))} anos hoje</p>
                    </div>
                    {link
                      ? <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`Parabenizar ${a.name.split(' ')[0]} no WhatsApp`} title="Parabenizar no WhatsApp"
                          style={{ width: '40px', height: '40px', flexShrink: 0, borderRadius: '50%', background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <svg viewBox="0 0 24 24" width="22" height="22" fill="#fff" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                        </a>
                      : <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', flexShrink: 0 }}>Sem telefone</span>}
                  </div>
                );
              })}
            </div>
        </div>
      )}

      {pendencias.length > 0 && (
        <section style={{ marginBottom: '16px' }}>
          <p style={{ ...rotulo, color: '#fff', margin: '8px 0 12px' }}>O que falta ({pendencias.length})</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
            {pendencias.map(x => (
              <button key={x.titulo} onClick={() => navigate('/' + x.id)} style={{ ...bloco, marginBottom: 0, padding: '16px', textAlign: 'left', cursor: 'pointer' }}>
                <x.icon size={20} color="#C93434" />
                <p style={{ fontSize: '14px', fontWeight: 700, color: '#fff', margin: '10px 0 4px' }}>{x.titulo}</p>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.55)', margin: '0 0 8px' }}>{x.texto}</p>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#C93434' }}>Resolver →</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Indicadores em um card só */}
      <section style={{ ...bloco, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: '#1E1E1E', overflow: 'hidden' }}>
        {[
          { rot: 'Atletas ativos', valor: totalAthletes, sub: 'na plataforma', id: 'athletes', icon: Users },
          { rot: 'Presentes hoje', valor: presentToday, sub: `${absentToday} ausentes · ${lateToday} atrasados`, id: 'attendance', icon: UserCheck },
          { rot: 'Taxa de presença', valor: `${attendanceRate}%`, sub: 'registros de hoje', id: 'attendance', icon: TrendingUp },
          { rot: 'Competições', valor: competitionsCount, sub: 'cadastradas', id: 'competitions', icon: Trophy },
        ].map(x => (
          <button key={x.rot} onClick={() => navigate('/' + x.id)} style={{ background: '#111111', border: 'none', padding: '18px', textAlign: 'left', cursor: 'pointer' }}>
            <span style={{ ...rotulo, display: 'flex', alignItems: 'center', gap: '6px' }}><x.icon size={13} color="#C93434" /> {x.rot}</span>
            <p style={{ fontSize: '34px', fontWeight: 800, color: '#C93434', margin: '6px 0 2px' }}>{typeof x.valor === 'number' ? <AnimatedNumber value={x.valor} /> : x.valor}</p>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>{x.sub}</p>
          </button>
        ))}
      </section>

      {/* Main Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        {/* Evolution Chart */}
        <ChartCard title="Evolução de Atletas" delay={350}>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={EVOLUTION_DATA}>
              <defs>
                <linearGradient id="gradAtletas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C93434" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#C93434" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '14px', fontFamily: 'DM Sans' }} />
              <Area type="monotone" dataKey="atletas" stroke="#C93434" strokeWidth={2} fill="url(#gradAtletas)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Attendance Distribution */}
        <ChartCard title="Distribuição" delay={400}>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={ATTENDANCE_DISTRIBUTION} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value">
                {ATTENDANCE_DISTRIBUTION.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '14px', fontFamily: 'DM Sans' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Performance and Financial Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        {/* Top Performance */}
        <ChartCard title="Top Performance" delay={450}>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={PERFORMANCE_DATA}>
              <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '14px', fontFamily: 'DM Sans' }} />
              <Bar dataKey="score" fill="#C93434" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Financial Status */}
        <ChartCard title="Status Financeiro" delay={500} onClick={() => navigate('/financial')}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: '#1A1A1A', borderRadius: '14px', border: '1px solid #2A2A2A' }}>
              <span style={{ fontFamily: 'system-ui, sans-serif', fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>Pagos</span>
              <span style={{ fontFamily: 'system-ui, sans-serif', fontSize: '18px', fontWeight: 700, color: '#E8E8E8' }}>
                {financial.filter(f => f.status === 'paid').length}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: '#1A1A1A', borderRadius: '14px', border: '1px solid #2A2A2A' }}>
              <span style={{ fontFamily: 'system-ui, sans-serif', fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>Pendentes</span>
              <span style={{ fontFamily: 'system-ui, sans-serif', fontSize: '18px', fontWeight: 700, color: '#9CA3AF' }}>
                {financial.filter(f => f.status === 'pending').length}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: '#1A1A1A', borderRadius: '14px', border: '1px solid #2A2A2A' }}>
              <span style={{ fontFamily: 'system-ui, sans-serif', fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>Atrasados</span>
              <span style={{ fontFamily: 'system-ui, sans-serif', fontSize: '18px', fontWeight: 700, color: '#EF4444' }}>
                {financial.filter(f => f.status === 'overdue').length}
              </span>
            </div>
          </div>
        </ChartCard>
      </div>

    </div>
  );
}
