import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../contexts/ToastContext';

const ProfileModal = ({ isOpen, onClose, user }) => {
  const { showSuccess, showError } = useToast();
  const [isEditing, setIsEditing] = useState({
    name: false,
    email: false,
    phone: false,
    address: false
  });
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    profilePhoto: null
  });
  const [tempData, setTempData] = useState({});

  // Initialize profile data
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        email: user.email || '',
        phone: user.user_metadata?.phone || '',
        address: user.user_metadata?.address || '',
        profilePhoto: user.user_metadata?.avatar_url || null
      });
    }
  }, [user]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleEdit = (field) => {
    setIsEditing(prev => ({ ...prev, [field]: true }));
    setTempData(prev => ({ ...prev, [field]: profileData[field] }));
  };

  const handleCancel = (field) => {
    setIsEditing(prev => ({ ...prev, [field]: false }));
    setTempData(prev => {
      const updated = { ...prev };
      delete updated[field];
      return updated;
    });
  };

  const handleSave = async (field) => {
    try {
      const updatedData = { ...profileData, [field]: tempData[field] };
      
      // Update profile in Supabase
      await updateProfile({
        data: {
          [field]: tempData[field]
        }
      });

      setProfileData(updatedData);
      setIsEditing(prev => ({ ...prev, [field]: false }));
      setTempData(prev => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
      
      showSuccess(`${field.charAt(0).toUpperCase() + field.slice(1)} updated successfully!`);
    } catch (error) {
      console.error(`Error updating ${field}:`, error);
      showError(`Failed to update ${field}. Please try again.`);
    }
  };

  const handleInputChange = (field, value) => {
    setTempData(prev => ({ ...prev, [field]: value }));
  };

  const handlePhotoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileData(prev => ({ ...prev, profilePhoto: e.target.result }));
        // In a real app, you'd upload this to your storage service
        showSuccess('Profile photo updated!');
      };
      reader.readAsDataURL(file);
    }
  };

  const ProfileField = ({ field, label, value, type = 'text' }) => (
    <div className="space-y-2">
      <label className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
        {label}
      </label>
      <div className="flex items-center space-x-3">
        {isEditing[field] ? (
          <>
            <input
              type={type}
              value={tempData[field] || ''}
              onChange={(e) => handleInputChange(field, e.target.value)}
              className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              style={{
                backgroundColor: 'var(--bg-primary)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)'
              }}
              autoFocus
            />
            <button
              onClick={() => handleSave(field)}
              className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors text-sm"
            >
              Save
            </button>
            <button
              onClick={() => handleCancel(field)}
              className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors text-sm"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <span 
              className="flex-1 py-2 px-3 rounded-lg"
              style={{ 
                backgroundColor: 'var(--bg-tertiary)', 
                color: 'var(--text-primary)' 
              }}
            >
              {value || 'Not provided'}
            </span>
            <button
              onClick={() => handleEdit(field)}
              className="px-3 py-1 bg-orange-500 text-white rounded hover:bg-orange-600 transition-colors text-sm"
            >
              Edit
            </button>
          </>
        )}
      </div>
    </div>
  );

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black bg-opacity-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl"
          style={{ backgroundColor: 'var(--card-bg)' }}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", duration: 0.5 }}
        >
          {/* Header */}
          <div 
            className="sticky top-0 z-10 flex items-center justify-between p-6 border-b"
            style={{ 
              backgroundColor: 'var(--card-bg)',
              borderBottomColor: 'var(--border-color)'
            }}
          >
            <h2 
              className="text-2xl font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              My Profile
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              style={{ color: 'var(--text-secondary)' }}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Profile Photo Section */}
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                <div 
                  className="w-24 h-24 rounded-full overflow-hidden border-4"
                  style={{ borderColor: 'var(--primary-color)' }}
                >
                  {profileData.profilePhoto ? (
                    <img
                      src={profileData.profilePhoto}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div 
                      className="w-full h-full flex items-center justify-center text-3xl font-bold text-white"
                      style={{ backgroundColor: 'var(--primary-color)' }}
                    >
                      {profileData.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <label className="absolute bottom-0 right-0 bg-orange-500 text-white p-1 rounded-full cursor-pointer hover:bg-orange-600 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <p 
                className="text-sm text-center"
                style={{ color: 'var(--text-secondary)' }}
              >
                Click the + icon to upload a new profile photo
              </p>
            </div>

            {/* Profile Fields */}
            <div className="space-y-6">
              <ProfileField
                field="name"
                label="Full Name"
                value={profileData.name}
              />
              
              <ProfileField
                field="email"
                label="Email Address"
                value={profileData.email}
                type="email"
              />
              
              <ProfileField
                field="phone"
                label="Phone Number"
                value={profileData.phone}
                type="tel"
              />
              
              <ProfileField
                field="address"
                label="Address"
                value={profileData.address}
              />
            </div>

            {/* Additional Info */}
            <div 
              className="mt-6 p-4 rounded-lg"
              style={{ backgroundColor: 'var(--bg-tertiary)' }}
            >
              <h3 
                className="font-medium mb-2"
                style={{ color: 'var(--text-primary)' }}
              >
                Account Information
              </h3>
              <div className="space-y-1 text-sm">
                <p style={{ color: 'var(--text-secondary)' }}>
                  Member since: {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                </p>
                <p style={{ color: 'var(--text-secondary)' }}>
                  Last sign in: {user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ProfileModal;
