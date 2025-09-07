import React, { useState } from 'react';

const ImageTest = () => {
  const [imageStatus, setImageStatus] = useState({});

  const testImages = [
    'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&h=200&fit=crop&auto=format&q=80',
    'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=200&fit=crop&auto=format&q=80',
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=200&fit=crop&auto=format&q=80',
    'https://placehold.co/400x200/e5e7eb/374151?text=Fallback+Image'
  ];

  const handleImageLoad = (index) => {
    console.log(`Image ${index} loaded successfully`);
    setImageStatus(prev => ({ ...prev, [index]: 'loaded' }));
  };

  const handleImageError = (index) => {
    console.log(`Image ${index} failed to load`);
    setImageStatus(prev => ({ ...prev, [index]: 'error' }));
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2>Image Loading Test</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {testImages.map((url, index) => (
          <div key={index} style={{ border: '1px solid #ccc', padding: '10px', borderRadius: '8px' }}>
            <h3>Image {index + 1}</h3>
            <p>Status: {imageStatus[index] || 'loading...'}</p>
            <img
              src={url}
              alt={`Test image ${index + 1}`}
              style={{ width: '100%', height: 'auto', maxHeight: '200px', objectFit: 'cover' }}
              onLoad={() => handleImageLoad(index)}
              onError={() => handleImageError(index)}
            />
            <p style={{ fontSize: '12px', wordBreak: 'break-all', marginTop: '10px' }}>
              URL: {url}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageTest;
