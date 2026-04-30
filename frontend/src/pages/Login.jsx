import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  CarFront,
  IdCard,
  Wrench,
  Headset,
  ShieldCheck,
  User,
  ArrowRight,
  Lock,
  Mail,
  Sparkles,
  Eye,
  EyeOff
} from 'lucide-react';
import './Login.css';

const roles = [
  { id: 'admin', label: 'Admin', icon: IdCard, gradient: 'linear-gradient(135deg, #667eea, #764ba2)' },
  { id: 'advisor', label: 'Advisor', icon: Wrench, gradient: 'linear-gradient(135deg, #f093fb, #f5576c)' },
  { id: 'reception', label: 'Reception', icon: Headset, gradient: 'linear-gradient(135deg, #4facfe, #00f2fe)' },
  { id: 'security', label: 'Security', icon: ShieldCheck, gradient: 'linear-gradient(135deg, #43e97b, #38f9d7)' },
  { id: 'customer', label: 'Customer', icon: User, gradient: 'linear-gradient(135deg, #fa709a, #fee140)' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: 0.08
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
  }
};

const CREDENTIALS = {
  security: { email: 'security@work', password: '123', path: '/security' },
  admin: { email: 'manager@work', password: '123', path: '/manager' },
  reception: { email: 'reception@work', password: '123', path: '/reception' },
};

function getAdvisorCredentials() {
  try {
    const staff = JSON.parse(localStorage.getItem('vsm_staff') || '[]');
    const advisors = staff.filter(s => s.role === 'Service Advisor');
    return advisors.reduce((acc, a) => {
      acc[a.email] = { email: a.email, password: '123', path: '/advisor', advisorId: a.id, advisorName: a.name };
      return acc;
    }, {});
  } catch {
    return {};
  }
}

const PARTICLE_STYLES = Array.from({ length: 30 }).map(() => ({
  left: `${Math.random() * 100}%`,
  top: `${Math.random() * 100}%`,
  animationDelay: `${Math.random() * 8}s`,
  animationDuration: `${6 + Math.random() * 10}s`,
  width: `${2 + Math.random() * 3}px`,
  height: `${2 + Math.random() * 3}px`,
  opacity: 0.15 + Math.random() * 0.25,
}));

function FloatingParticles() {
  return (
    <div className="login-particles">
      {PARTICLE_STYLES.map((style, i) => (
        <div key={i} className="login-particle" style={style} />
      ))}
    </div>
  );
}

const Login = () => {
  const [selectedRole, setSelectedRole] = useState('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      let cred = CREDENTIALS[selectedRole];

      if (!cred && selectedRole === 'advisor') {
        const advisorCreds = getAdvisorCredentials();
        cred = advisorCreds[email];
      }

      if (!cred && selectedRole === 'customer') {
        try {
          const vehicles = JSON.parse(localStorage.getItem('vsm_vehicles') || '[]');
          const customerVehicle = vehicles.find(v => v.email === email);
          if (customerVehicle && password === '123') {
            cred = {
              email,
              password: '123',
              path: '/customer',
              customerName: customerVehicle.fullName
            };
          }
        } catch { /* continue */ }
      }

      if (!cred) {
        setError('Invalid credentials. Please check your email and password.');
        setIsLoading(false);
        return;
      }
      if (email === cred.email && password === cred.password) {
        if (cred.advisorId) {
          localStorage.setItem('currentAdvisorId', cred.advisorId);
          localStorage.setItem('currentAdvisorName', cred.advisorName);
        }
        if (cred.customerName) {
          localStorage.setItem('currentCustomerEmail', cred.email);
          localStorage.setItem('currentCustomerName', cred.customerName);
        }
        navigate(cred.path);
      } else {
        setError('Invalid credentials. Please check your email and password.');
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="login-page">
      <FloatingParticles />

      {/* Gradient orbs */}
      <div className="login-orb login-orb-1" />
      <div className="login-orb login-orb-2" />
      <div className="login-orb login-orb-3" />

      {/* Grid lines */}
      <div className="login-grid-overlay" />

      <motion.div
        className="login-card"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Top glow line */}
        <div className="login-card-glow" />

        <motion.div className="login-brand" variants={itemVariants}>
          <div className="login-brand-icon">
            <CarFront size={24} />
          </div>
          <div className="login-brand-text">
            <span className="login-brand-name">Vardhan's</span>
            <span className="login-brand-label">GARAGE</span>
          </div>
        </motion.div>

        <motion.h1 className="login-title" variants={itemVariants}>
          Welcome Back
        </motion.h1>

        <motion.p className="login-subtitle" variants={itemVariants}>
          Sign in to access your service management dashboard
        </motion.p>

        {/* Role Selector */}
        <motion.div className="login-roles" variants={itemVariants}>
          <div className="login-roles-label">SELECT ROLE</div>
          <div className="login-roles-grid">
            {roles.map((role) => {
              const Icon = role.icon;
              const isActive = selectedRole === role.id;

              return (
                <motion.div
                  key={role.id}
                  className={`login-role-item ${isActive ? 'active' : ''}`}
                  onClick={() => { setSelectedRole(role.id); setError(''); }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div
                    className="login-role-icon"
                    style={{ background: isActive ? role.gradient : 'rgba(255,255,255,0.06)' }}
                  >
                    <Icon size={16} />
                  </div>
                  <span className="login-role-name">{role.label}</span>
                  {isActive && (
                    <motion.div
                      className="login-role-active-dot"
                      layoutId="role-dot"
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    />
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Form */}
        <motion.form className="login-form" onSubmit={handleSubmit} variants={itemVariants}>
          <AnimatePresence>
            {error && (
              <motion.div
                className="login-error"
                initial={{ opacity: 0, y: -10, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -10, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="login-field">
            <label className="login-field-label">Email</label>
            <div className="login-input-wrap">
              <Mail size={16} className="login-input-icon" />
              <input
                type="text"
                className="login-input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
          </div>

          <div className="login-field">
            <label className="login-field-label">Password</label>
            <div className="login-input-wrap">
              <Lock size={16} className="login-input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="login-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="login-eye-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <motion.button
            type="submit"
            className="login-submit"
            disabled={isLoading}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            {isLoading ? (
              <div className="login-spinner" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight size={18} />
              </>
            )}
          </motion.button>
        </motion.form>

        <motion.div className="login-footer" variants={itemVariants}>
          <Sparkles size={12} />
          <span>Premium Service Management Platform</span>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Login;
