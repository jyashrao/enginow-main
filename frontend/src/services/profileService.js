// src/services/profileService.js
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Update User Profile (Name, Email, Password, Picture)
 */
export const updateProfile = async (profileData, token) => {
  try {
    const response = await fetch(`${API_URL}/profile/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(profileData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update profile');
    }

    return await response.json();
  } catch (error) {
    console.error("Profile Service Error:", error);
    throw error;
  }
};
