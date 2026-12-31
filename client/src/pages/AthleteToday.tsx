import { useApp } from '@/contexts/AppContext';
import { Droplets, Dumbbell, GraduationCap, Trophy, CalendarCheck } from 'lucide-react';

const CARDS = [
  { id: 'daily', label: 'Treino de hoje', desc: 'Carga, dor e recuperação do dia', icon: Dumbbell },
  { id: 'attendance', label: 'Presença', desc: 'Check-in e check-out da atividade', icon: CalendarCheck },
  { id: 'competitions', label: 'Jogos', desc: 'Próximas competições e resultados', icon: Trophy },
  { id: 'notifications', label: 'Avisos', desc: 'Comunicados da academia', icon: GraduationCap },
];

export default function AthleteToday() {
  const { currentUser, setActiveSection } = useApp();
  const primeiroNome = (currentUser?.name || 'Atleta').split(' ')[0];
  return (
    <div style={{ padding: '24px 20px 110px', maxWidth: 720, margin: '0 auto' }}>
      <p style={{ color: '#CC1A1A', fontSize: 11, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase' }}>Modo Atleta</p>
      <h1 style={{ color: '#fff', fontFamily: 'Barlow Condensed, sans-serif', fontSize: 40, fontWeight: 800, lineHeight: 1, margin: '6px 0 4px' }}>Hoje, {primeiroNome}</h1>
      <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 14, marginBottom: 20 }}>O essencial do teu dia, sem menu gigante.</p>

      <button onClick={() => setActiveSection('daily')} style={{ width: '100%', textAlign: 'left', background: 'linear-gradient(135deg, rgba(204,26,26,0.22), rgba(204,26,26,0.06))', border: '1px solid rgba(204,26,26,0.35)', borderRadius: 20, padding: 20, cursor: 'pointer', marginBottom: 14 }}>
        <Droplets size={26} color="#CC1A1A" />
        <p style={{ color: '#fff', fontWeight: 800, fontSize: 18, margin: '10px 0 2px' }}>Água do dia</p>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>Regista a hidratação em Performance Diária.</p>
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {CARDS.map(card => (
          <button key={card.id} onClick={() => setActiveSection(card.id)} style={{ textAlign: 'left', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: 16, cursor: 'pointer' }}>
            <card.icon size={22} color="#CC1A1A" />
            <p style={{ color: '#fff', fontWeight: 700, fontSize: 15, margin: '10px 0 2px' }}>{card.label}</p>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, lineHeight: 1.4 }}>{card.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
