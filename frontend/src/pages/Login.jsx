import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  CarFront, 
  IdCard, 
  Wrench, 
  Headset, 
  ShieldCheck, 
  User,
  ArrowRight
} from 'lucide-react';
import './Login.css';

const roles = [
  { id: 'admin', label: 'Admin', icon: IdCard },
  { id: 'advisor', label: 'Advisor', icon: Wrench },
  { id: 'reception', label: 'Reception', icon: Headset },
  { id: 'security', label: 'Security', icon: ShieldCheck },
  { id: 'customer', label: 'Customer', icon: User },
];

const containerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: 0.6, 
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
  }
};

// Static credentials per role
const CREDENTIALS = {
  security: { email: 'security@work', password: '123', path: '/security' },
  admin:    { email: 'manager@work',  password: '123', path: '/manager'  },
  reception: { email: 'reception@work', password: '123', path: '/reception' },
};

// Load advisor credentials from staff in localStorage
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

const Login = () => {
  const [selectedRole, setSelectedRole] = useState('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    // Check static credentials first
    let cred = CREDENTIALS[selectedRole];
    
    // If advisor role, check dynamic advisor credentials
    if (!cred && selectedRole === 'advisor') {
      const advisorCreds = getAdvisorCredentials();
      cred = advisorCreds[email];
    }
    
    // If customer role, check if customer exists in vehicles
    if (!cred && selectedRole === 'customer') {
      try {
        const vehicles = JSON.parse(localStorage.getItem('vsm_vehicles') || '[]');
        const customerVehicle = vehicles.find(v => v.email === email);
        if (customerVehicle && password === '123') {
          cred = { 
            email: email, 
            password: '123', 
            path: '/customer',
            customerName: customerVehicle.fullName
          };
        }
      } catch {
        // Continue to error
      }
    }
    
    if (!cred) {
      setError('Invalid email or password.');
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
      setError('Invalid email or password.');
    }
  };

  return (
    <div className="login-container">
      <motion.div 
        className="login-card"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div className="logo-container" variants={itemVariants}>
          <CarFront size={28} strokeWidth={2} />
        </motion.div>

        <motion.h1 className="title" variants={itemVariants}>
          Sign in to Vardhan's Garage
        </motion.h1>
        
        <motion.p className="subtitle" variants={itemVariants}>
          Professional Service Management
        </motion.p>

        <motion.div className="role-section" variants={itemVariants}>
          <div className="role-label">SELECT YOUR ROLE</div>
          <div className="roles-container">
            {roles.map((role) => {
              const Icon = role.icon;
              const isActive = selectedRole === role.id;
              
              return (
                <div 
                  key={role.id} 
                  className={`role-item ${isActive ? 'active' : ''}`}
                  onClick={() => setSelectedRole(role.id)}
                >
                  <div className="role-icon-wrapper">
                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          layoutId="active-bg"
                          className="active-bg"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        />
                      )}
                    </AnimatePresence>
                    <Icon size={20} strokeWidth={isActive ? 2.5 : 2} style={{ zIndex: 2, position: 'relative' }} />
                  </div>
                  <span className="role-name">{role.label}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.form className="form-wrapper" variants={itemVariants} onSubmit={handleSubmit} style={{ width: '100%' }}>
          <div className="form-group">
            <label className="form-label">Email Address or Employee ID</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="name@autoservice.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="login-error">{error}</p>}

          <div className="form-options">
            <label className="remember-me">
              <input type="checkbox" className="remember-checkbox" />
              Remember me
            </label>
            <a href="#" className="forgot-password">Forgot password?</a>
          </div>

          <motion.button 
            type="submit" 
            className="submit-btn"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
          >
            Continue <ArrowRight size={18} />
          </motion.button>
        </motion.form>
      </motion.div>
    </div>
  );
};

export default Login;
