// src/services/supportService.js
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Fetch All Tickets (Shared View)
 */
export const fetchSharedTickets = async (token) => {
  const response = await fetch(`${API_URL}/support-shared/all`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to fetch shared tickets');
  return await response.json();
};

/**
 * Update Ticket Status (Educator/Admin)
 */
export const updateSharedTicketStatus = async (id, status, token) => {
  const response = await fetch(`${API_URL}/support-shared/status/${id}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` 
    },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error('Failed to update status');
  return await response.json();
};
