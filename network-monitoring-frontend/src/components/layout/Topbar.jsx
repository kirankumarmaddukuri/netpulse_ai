
import { useLocation } from 'react-router-dom';
import {
  NotificationsNoneRounded,
  SearchRounded,
} from '@mui/icons-material';

const pageTitles = {
  '/': 'Dashboard',
  '/towers': 'Tower Monitoring',
  '/alerts': 'Network Alerts',
  '/incidents': 'Incident Management',
  '/reports': 'AI Incident Reports',
};

function Topbar() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'Network Monitoring';

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <h1>{title}</h1>
        <p>Monitor, analyze and manage your network infrastructure</p>
      </div>

      <div className="topbar-actions">
        <div className="topbar-live-status">
          <span className="live-dot" />
          Live Monitoring
        </div>

        <button className="icon-button" aria-label="Search">
          <SearchRounded />
        </button>

        <button className="icon-button" aria-label="Notifications">
          <NotificationsNoneRounded />
        </button>

        <div className="profile-avatar">A</div>
      </div>
    </header>
  );
}

export default Topbar;
