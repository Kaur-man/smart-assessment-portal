import { useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, ClipboardList, BarChart3,
  Bell, Menu, X, LogOut, User, Gamepad2, Trophy, Home
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const teacherLinks = [
  { to: '/teacher', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/teacher/assignments', icon: FileText, label: 'Assignments' },
  { to: '/teacher/submissions', icon: ClipboardList, label: 'Submissions' },
  { to: '/teacher/tests', icon: Gamepad2, label: 'Tests & Quizzes' },
  { to: '/teacher/analytics', icon: BarChart3, label: 'Analytics' },
];

const studentLinks = [
  { to: '/student', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/student/assignments', icon: FileText, label: 'Assignments' },
  { to: '/student/join', icon: Gamepad2, label: 'Join Quiz' },
  { to: '/student/results', icon: Trophy, label: 'My Results' },
];

export default function Layout() {
  const { user, logout, notifications, loadNotifications, mockApi } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
  const navigate = useNavigate();

  const links = user?.role === 'teacher' ? teacherLinks : studentLinks;
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (user) loadNotifications(user.id);
  }, [user, loadNotifications]);

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const markRead = async (id) => {
    await mockApi.markNotificationRead(id);
    if (user) loadNotifications(user.id);
  };

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">SA</div>
            <div className="sidebar-logo-text">
              Smart Assessment<br />& Assignment Portal
            </div>
          </div>
        </div>
        <nav className="sidebar-nav">
          {links.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <NavLink to={`/${user?.role}/profile`} className="nav-link" onClick={() => setSidebarOpen(false)}>
            <User size={20} />
            Profile
          </NavLink>
          <button className="nav-link" onClick={handleLogout} style={{ width: '100%' }}>
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      <div className="main-content">
        <header className="top-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            <span style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--text-muted)' }}>
              Welcome, {user?.name}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', position: 'relative' }} ref={notifRef}>
            <button className="notification-btn" onClick={() => setNotifOpen(!notifOpen)}>
              <Bell size={22} />
              {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
            </button>
            {notifOpen && (
              <div className="notification-dropdown">
                <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)', fontWeight: 600 }}>
                  Notifications
                </div>
                {notifications.length === 0 ? (
                  <div className="empty-state" style={{ padding: '2rem' }}>No notifications</div>
                ) : (
                  notifications.slice(0, 8).map((n) => (
                    <div
                      key={n.id}
                      className={`notification-item ${!n.read ? 'unread' : ''}`}
                      onClick={() => markRead(n.id)}
                    >
                      <div className="notification-item-title">{n.title}</div>
                      <div className="notification-item-msg">{n.message}</div>
                    </div>
                  ))
                )}
              </div>
            )}
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: '0.8125rem'
            }}>
              {user?.avatar}
            </div>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
