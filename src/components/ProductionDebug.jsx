import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const ProductionDebug = () => {
  const [debugInfo, setDebugInfo] = useState({});
  
  useEffect(() => {
    const checkEnvironment = async () => {
      const info = {
        environment: import.meta.env.MODE,
        hasSupabaseUrl: !!import.meta.env.VITE_SUPABASE_URL,
        hasSupabaseKey: !!import.meta.env.VITE_SUPABASE_ANON_KEY,
        supabaseUrl: import.meta.env.VITE_SUPABASE_URL || 'MISSING',
        supabaseKeyLength: import.meta.env.VITE_SUPABASE_ANON_KEY?.length || 0,
        supabaseClientExists: !!supabase,
        timestamp: new Date().toISOString()
      };
      
      // Test Supabase connection
      try {
        if (supabase) {
          const { data, error } = await supabase.from('orders').select('count').limit(1);
          info.supabaseConnection = error ? `Error: ${error.message}` : 'Success';
          info.supabaseError = error;
        } else {
          info.supabaseConnection = 'Client not initialized';
        }
      } catch (err) {
        info.supabaseConnection = `Exception: ${err.message}`;
      }
      
      console.log('=== PRODUCTION DEBUG INFO ===', info);
      setDebugInfo(info);
    };
    
    checkEnvironment();
  }, []);
  
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Production Debug Information</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-800">Environment</h2>
            <div className="bg-gray-50 p-4 rounded">
              <div className="space-y-2 text-sm">
                <div>Mode: <span className="font-mono">{debugInfo.environment}</span></div>
                <div>Timestamp: <span className="font-mono">{debugInfo.timestamp}</span></div>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-800">Supabase Config</h2>
            <div className="bg-gray-50 p-4 rounded">
              <div className="space-y-2 text-sm">
                <div>Has URL: <span className={`font-mono ${debugInfo.hasSupabaseUrl ? 'text-green-600' : 'text-red-600'}`}>
                  {debugInfo.hasSupabaseUrl ? 'YES' : 'NO'}
                </span></div>
                <div>Has Key: <span className={`font-mono ${debugInfo.hasSupabaseKey ? 'text-green-600' : 'text-red-600'}`}>
                  {debugInfo.hasSupabaseKey ? 'YES' : 'NO'}
                </span></div>
                <div>Key Length: <span className="font-mono">{debugInfo.supabaseKeyLength}</span></div>
                <div>Client: <span className={`font-mono ${debugInfo.supabaseClientExists ? 'text-green-600' : 'text-red-600'}`}>
                  {debugInfo.supabaseClientExists ? 'EXISTS' : 'MISSING'}
                </span></div>
              </div>
            </div>
          </div>
          
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-lg font-semibold text-gray-800">Connection Test</h2>
            <div className="bg-gray-50 p-4 rounded">
              <div className="text-sm">
                <div>Status: <span className={`font-mono ${debugInfo.supabaseConnection?.includes('Success') ? 'text-green-600' : 'text-red-600'}`}>
                  {debugInfo.supabaseConnection || 'Testing...'}
                </span></div>
                {debugInfo.supabaseError && (
                  <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded">
                    <pre className="text-xs text-red-700">{JSON.stringify(debugInfo.supabaseError, null, 2)}</pre>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-lg font-semibold text-gray-800">Raw Values</h2>
            <div className="bg-gray-50 p-4 rounded">
              <pre className="text-xs overflow-auto">
                {JSON.stringify(debugInfo, null, 2)}
              </pre>
            </div>
          </div>
        </div>
        
        <div className="mt-8 text-center">
          <button 
            onClick={() => window.location.href = window.location.origin}
            className="bg-orange-500 text-white px-6 py-2 rounded hover:bg-orange-600"
          >
            Try Loading Full App
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductionDebug;
