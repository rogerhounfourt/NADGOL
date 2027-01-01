import { Bell, Menu, Search } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useNotifications } from '@/lib/queries';

export default function TopHeader() {
  const { currentUser, setActiveSection, sidebarOpen, setSidebarOpen } = useApp();
  const notificacoes = useNotifications();
  if (!currentUser) return null;

  const unreadCount = (notificacoes.data ?? []).filter(n => !n.read).length;

  return (
    <header style={{
      height: '64px',
      background: '#080808',
      borderBottom: '1px solid #1E1E1E',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 14px',
      position: 'sticky',
      top: 0,
      zIndex: 20,
    }}>
      {/* Left: hamburger + title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Abrir menu"
          style={{ width: '40px', height: '40px', flexShrink: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', background: '#151515', border: '1px solid #2A2A2A', cursor: 'pointer' }}
        >
          <Menu size={20} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <img
            src="/escudo.png"
            alt="Nadgol Academy Shield"
            style={{ width: '36px', height: 'auto', filter: 'drop-shadow(0 0 10px rgba(201,52,52,0.2))' }}
          />
          <div>
            <p style={{ fontWeight: 800, fontSize: 'clamp(13px, 4vw, 17px)', whiteSpace: 'nowrap', color: '#fff', textTransform: 'uppercase', lineHeight: 1.1, margin: 0 }}>Nadgol Academy</p>
            <p style={{ fontWeight: 700, fontSize: 'clamp(7px, 2.2vw, 9px)', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '2px 0 0', whiteSpace: 'nowrap' }}>Mapear · Lapidar · Projetar</p>
          </div>
        </div>
      </div>

      {/* Right: actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* Notification bell */}
        <button
          onClick={() => setActiveSection('notifications')}
          style={{
            position: 'relative',
            width: '38px', height: '38px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid #2A2A2A',
            borderRadius: '14px',
            color: 'rgba(255,255,255,0.6)',
            cursor: 'pointer',
            transition: 'all 150ms',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; }}
        >
          <Bell size={16} />
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute', top: '6px', right: '6px',
              width: '8px', height: '8px',
              background: '#C93434',
              borderRadius: '50%',
              border: '1.5px solid #080808',
            }} />
          )}
        </button>

        {/* User avatar */}
        <div style={{
          width: '38px', height: '38px',
          borderRadius: '14px',
          background: 'linear-gradient(135deg, #C93434, #8F0505)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'system-ui, sans-serif',
          fontWeight: 700, fontSize: '18px', color: '#fff',
          border: '1px solid rgba(201,52,52,0.4)',
          cursor: 'pointer',
        }}>
          {currentUser.name.charAt(0)}
        </div>
      </div>
    </header>
  );
}
