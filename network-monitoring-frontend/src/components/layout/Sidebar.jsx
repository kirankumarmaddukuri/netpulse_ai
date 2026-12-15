import { NavLink } from 'react-router-dom';
import {
  DashboardRounded,
  CellTowerRounded,
  NotificationsActiveRounded,
  ReportProblemRounded,
  AutoAwesomeRounded,
  RouterRounded,
} from '@mui/icons-material';

const menuItems = [
  { label: 'Dashboard', path: '/', icon: <DashboardRounded /> },
  { label: 'Towers', path: '/towers', icon: <CellTowerRounded /> },
  { label: 'Alerts', path: '/alerts', icon: <NotificationsActiveRounded /> },
  { label: 'Incidents', path: '/incidents', icon: <ReportProblemRounded /> },
  { label: 'Reports', path: '/reports', icon: <AutoAwesomeRounded /> },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <RouterRounded />
        </div>
        <div>
          <h2>NetPulse AI</h2>
          <span>NETWORK INTELLIGENCE</span>
        </div>
      </div>

      <div className="sidebar-section-label">MAIN MENU</div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="system-status-dot" />
        <div>
          <strong>System Operational</strong>
          <span>Monitoring active</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;