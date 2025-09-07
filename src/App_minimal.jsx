import { useState, useEffect } from 'react';
import React from 'react';
import { motion } from 'framer-motion';
import { ThemeProvider } from './contexts/ThemeContext.jsx';

function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold text-center mb-8 text-gray-900 dark:text-white">
            FlavorVerse
          </h1>
          <p className="text-center text-gray-600 dark:text-gray-300 text-lg">
            Food delivery app is loading...
          </p>
          <div className="mt-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;
