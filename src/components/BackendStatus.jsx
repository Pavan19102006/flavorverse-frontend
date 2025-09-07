import { useState, useEffect } from 'react';
import { testBackendConnection, apiService } from '../services/api';

const BackendStatus = () => {
  const [status, setStatus] = useState({ connected: false, loading: true, health: null, error: null });
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const checkBackend = async () => {
      setStatus(prev => ({ ...prev, loading: true, error: null }));
      
      try {
        console.log('Testing backend connection...');
        const isConnected = await testBackendConnection();
        console.log('Backend connection result:', isConnected);
        
        if (isConnected) {
          const health = await apiService.healthCheck();
          console.log('Backend health:', health);
          setStatus({ connected: true, loading: false, health, error: null });
          
          // Auto-hide success message after 3 seconds
          setTimeout(() => {
            setIsVisible(false);
          }, 3000);
        } else {
          setStatus({ connected: false, loading: false, health: null, error: 'Connection failed' });
        }
      } catch (error) {
        console.error('Backend check error:', error);
        setStatus({ connected: false, loading: false, health: null, error: error.message });
      }
    };

    checkBackend();
    
    // Check every 30 seconds but don't auto-hide after initial success
    const interval = setInterval(() => {
      checkBackend();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Don't render if hidden and connected
  if (!isVisible && status.connected) {
    return null;
  }

  if (status.loading) {
    return (
      <div className="fixed top-4 right-4 bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-2 rounded-lg shadow-lg z-50">
        🔄 Checking backend connection...
      </div>
    );
  }

  return (
    <div className={`fixed top-4 right-4 px-4 py-2 rounded-lg shadow-lg z-50 transition-opacity duration-500 ${
      status.connected 
        ? 'bg-green-100 border border-green-400 text-green-700' 
        : 'bg-red-100 border border-red-400 text-red-700'
    }`}>
      {status.connected ? (
        <div className="flex items-center justify-between gap-2">
          <div>
            ✅ Backend Connected
            {status.health && (
              <div className="text-xs mt-1">
                Server: {status.health.service} | Uptime: {Math.floor(status.health.uptime)}s
              </div>
            )}
          </div>
          <button
            onClick={() => setIsVisible(false)}
            className="text-green-600 hover:text-green-800 ml-2"
          >
            ×
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div>
            ❌ Backend Offline - Using local data
            {status.error && (
              <div className="text-xs mt-1 text-red-600">
                Error: {status.error}
              </div>
            )}
          </div>
          <button
            onClick={() => setIsVisible(false)}
            className="text-red-600 hover:text-red-800 ml-2"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
};

export default BackendStatus;
