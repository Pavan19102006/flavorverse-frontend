import React from 'react';

console.log('Loading SimpleApp...');

function SimpleApp() {
  console.log('SimpleApp rendering...');
  
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">FlavorVerse</h1>
        <p className="text-gray-600">App is loading successfully!</p>
        <div className="mt-4 text-sm text-gray-500">
          <p>Environment: {import.meta.env.MODE}</p>
          <p>Supabase URL: {import.meta.env.VITE_SUPABASE_URL ? 'Found' : 'Missing'}</p>
          <p>Supabase Key: {import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Found' : 'Missing'}</p>
        </div>
      </div>
    </div>
  );
}

export default SimpleApp;
