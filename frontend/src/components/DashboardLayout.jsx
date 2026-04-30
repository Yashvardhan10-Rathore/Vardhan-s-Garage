
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CarFront, LogOut, ChevronRight } from 'lucide-react';
import './DashboardLayout.css';

const sidebarVariants = {
  hidden: { x: -260, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
  }
};

const navItemVariants = {
  hidden: { x: -20, opacity: 0 },
  visible: (i) => ({
    x: 0,
    opacity: 1,
    transition: { delay: 0.1 + i * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }
  })
};

const contentVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.15 }
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.2 }
  }
};

export default function DashboardLayout({
  role,
  subtitle,
  navItems,
  activeNav,
  onNavChange,
  topbarTitle,
  topbarExtra,
  profileName,
  profileSub,
  children,
  onLogout,
  footerExtra,
}) {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (onLogout) onLogout();
    else navigate('/login');
  };

  return (
    <div className="dash-layout">
      {/* Background Effects */}
      <div className="dash-bg-effects">
        <div className="dash-bg-orb dash-bg-orb-1" />
        <div className="dash-bg-orb dash-bg-orb-2" />
        <div className="dash-bg-orb dash-bg-orb-3" />
      </div>

      {/* Sidebar */}
      <motion.aside
        className="dash-sidebar"
        variants={sidebarVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="dash-sidebar-inner">
          {/* Brand */}
          <div className="dash-brand">
            <div className="dash-brand-icon">
              <CarFront size={22} />
            </div>
            <div className="dash-brand-text">
              <span className="dash-brand-name">Vardhan's</span>
              <span className="dash-brand-label">GARAGE</span>
            </div>
          </div>

          {/* Nav */}
          <nav className="dash-nav">
            <div className="dash-nav-label">MENU</div>
            {navItems.map((item, i) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;

              return (
                <motion.div
                  key={item.id}
                  className={`dash-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => onNavChange(item.id)}
                  variants={navItemVariants}
                  initial="hidden"
                  animate="visible"
                  custom={i}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="dash-nav-icon-wrap">
                    <Icon size={18} />
                  </div>
                  <span className="dash-nav-text">{item.label}</span>
                  {item.badge != null && item.badge > 0 && (
                    <span className="dash-nav-badge">{item.badge}</span>
                  )}
                  {isActive && (
                    <motion.div
                      className="dash-nav-active-indicator"
                      layoutId="nav-indicator"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                </motion.div>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="dash-sidebar-footer">
            {footerExtra}
            <div className="dash-profile">
              <div className="dash-profile-avatar">
                {(profileName || role || '?').charAt(0).toUpperCase()}
              </div>
              <div className="dash-profile-info">
                <div className="dash-profile-name">{profileName || role}</div>
                <div className="dash-profile-role">{profileSub || subtitle || role}</div>
              </div>
            </div>
            <button className="dash-logout-btn" onClick={handleLogout}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main */}
      <main className="dash-main">
        {/* Topbar */}
        <motion.div
          className="dash-topbar"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="dash-topbar-left">
            <h1 className="dash-topbar-title">{topbarTitle || navItems.find(n => n.id === activeNav)?.label}</h1>
            <div className="dash-topbar-breadcrumb">
              <span>{role}</span>
              <ChevronRight size={12} />
              <span className="dash-topbar-breadcrumb-current">
                {topbarTitle || navItems.find(n => n.id === activeNav)?.label}
              </span>
            </div>
          </div>
          <div className="dash-topbar-right">
            {topbarExtra}
            <div className="dash-role-tag">{role}</div>
          </div>
        </motion.div>

        {/* Content */}
        <motion.div
          className="dash-content"
          key={activeNav}
          variants={contentVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
