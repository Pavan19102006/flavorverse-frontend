import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import './AuthForm.css';

const AuthForm = ({ isOpen, onClose }) => {
  const containerRef = useRef(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  const { signIn, signUp, loading } = useAuth();

  useEffect(() => {
    if (isOpen && containerRef.current) {
      // Add event listeners for the exact original functionality
      const container = containerRef.current;
      const LoginLink = container.querySelector('.SignInLink');
      const RegisterLink = container.querySelector('.SignUpLink');

      const handleRegisterClick = (e) => {
        e.preventDefault();
        container.classList.add('active');
        setAuthError(''); // Clear errors when switching
      };

      const handleLoginClick = (e) => {
        e.preventDefault();
        container.classList.remove('active');
        setAuthError(''); // Clear errors when switching
      };

      if (RegisterLink) RegisterLink.addEventListener('click', handleRegisterClick);
      if (LoginLink) LoginLink.addEventListener('click', handleLoginClick);

      return () => {
        if (RegisterLink) RegisterLink.removeEventListener('click', handleRegisterClick);
        if (LoginLink) LoginLink.removeEventListener('click', handleLoginClick);
      };
    }
  }, [isOpen]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setAuthError(''); // Clear errors when user types
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setAuthError('');

    try {
      console.log('Attempting login with:', { email: formData.email });
      
      const result = await signIn(formData.email, formData.password);
      console.log('Login result:', result);
      
      if (result.error) {
        console.error('Login error:', result.error);
        setAuthError(result.error.message || result.error);
      } else {
        console.log('Login successful!');
        // Success - close modal and reset form
        onClose();
        setFormData({ username: '', email: '', password: '' });
      }
    } catch (error) {
      console.error('Catch block error:', error);
      setAuthError(error.message || 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setAuthError('');

    try {
      console.log('Attempting registration with:', { 
        email: formData.email, 
        username: formData.username 
      });
      
      const result = await signUp(formData.email, formData.password, {
        username: formData.username,
        full_name: formData.username
      });
      
      console.log('Registration result:', result);
      
      if (result.error) {
        console.error('Registration error:', result.error);
        setAuthError(result.error.message || result.error);
      } else {
        console.log('Registration successful!');
        // Success - close modal and reset form
        onClose();
        setFormData({ username: '', email: '', password: '' });
      }
    } catch (error) {
      console.error('Catch block error:', error);
      setAuthError(error.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="auth-overlay">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.3 }}
        >
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
          
          <div className="container" ref={containerRef}>
            <div className="curved-shape"></div>
            <div className="curved-shape2"></div>
            
            <div className="form-box Login">
              <h2 className="animation" style={{'--D': 0, '--S': 21}}>Login</h2>
              <form onSubmit={handleLoginSubmit}>
                {authError && (
                  <div className="error-message animation" style={{'--D': 0, '--S': 22}}>
                    {authError}
                  </div>
                )}
                
                <div className="input-box animation" style={{'--D': 1, '--S': 22}}>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required 
                  />
                  <label htmlFor="">Email</label>
                  <box-icon type='solid' name='envelope' color="gray"></box-icon>
                </div>

                <div className="input-box animation" style={{'--D': 2, '--S': 23}}>
                  <input 
                    type="password" 
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required 
                  />
                  <label htmlFor="">Password</label>
                  <box-icon name='lock-alt' type='solid' color="gray"></box-icon>
                </div>

                <div className="input-box animation" style={{'--D': 3, '--S': 24}}>
                  <button className="btn" type="submit" disabled={isSubmitting || loading}>
                    {isSubmitting ? 'Logging in...' : 'Login'}
                  </button>
                </div>

                <div className="regi-link animation" style={{'--D': 4, '--S': 25}}>
                  <p>Don't have an account? <br /> <a href="#" className="SignUpLink">Sign Up</a></p>
                </div>
              </form>
            </div>

            <div className="info-content Login">
              <h2 className="animation" style={{'--D': 0, '--S': 20}}>WELCOME BACK!</h2>
              <p className="animation" style={{'--D': 1, '--S': 21}}>We are happy to have you with us again. Discover amazing restaurants and enjoy your culinary journey!</p>
            </div>

            <div className="form-box Register">
              <h2 className="animation" style={{'--li': 17, '--S': 0}}>Register</h2>
              <form onSubmit={handleRegisterSubmit}>
                {authError && (
                  <div className="error-message animation" style={{'--li': 17, '--S': 0}}>
                    {authError}
                  </div>
                )}
                
                <div className="input-box animation" style={{'--li': 18, '--S': 1}}>
                  <input 
                    type="text" 
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    required 
                  />
                  <label htmlFor="">Username</label>
                  <box-icon type='solid' name='user' color="gray"></box-icon>
                </div>

                <div className="input-box animation" style={{'--li': 19, '--S': 2}}>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required 
                  />
                  <label htmlFor="">Email</label>
                  <box-icon name='envelope' type='solid' color="gray"></box-icon>
                </div>

                <div className="input-box animation" style={{'--li': 20, '--S': 3}}>
                  <input 
                    type="password" 
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required 
                  />
                  <label htmlFor="">Password</label>
                  <box-icon name='lock-alt' type='solid' color="gray"></box-icon>
                </div>

                <div className="input-box animation" style={{'--li': 21, '--S': 4}}>
                  <button className="btn" type="submit" disabled={isSubmitting || loading}>
                    {isSubmitting ? 'Registering...' : 'Register'}
                  </button>
                </div>

                <div className="regi-link animation" style={{'--li': 22, '--S': 5}}>
                  <p>Already have an account? <br /> <a href="#" className="SignInLink">Sign In</a></p>
                </div>
              </form>
            </div>

            <div className="info-content Register">
              <h2 className="animation" style={{'--li': 17, '--S': 0}}>WELCOME!</h2>
              <p className="animation" style={{'--li': 18, '--S': 1}}>We're delighted to have you here. Join our community and explore the best restaurants around you!</p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AuthForm;