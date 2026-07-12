// src/services/api.js
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Manual Login
 */
export const login = async (email, password) => {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }
    return await response.json();
  } catch (error) {
    console.error("Login Error:", error);
    throw error;
  }
};

/**
 * Manual Register
 */
export const register = async (userData) => {
  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Registration failed');
    }
    return await response.json();
  } catch (error) {
    console.error("Registration Error:", error);
    throw error;
  }
};

/**
 * Login with Google
 */
export const googleLogin = async (idToken) => {
  try {
    const response = await fetch(`${API_URL}/auth/google`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ idToken }),
    });
    if (!response.ok) {
      throw new Error('Google Login failed');
    }
    return await response.json();
  } catch (error) {
    console.error("Google Login Error:", error);
    throw error;
  }
};

/**
 * Fetch all courses from the backend
 */
export const fetchCourses = async (options = {}) => {
  try {
    const { sort = 'latest', limit = '' } = options;
    const response = await fetch(`${API_URL}/courses?sort=${sort}&limit=${limit}`);
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching courses:", error);
    throw error;
  }
};

/**
 * Add a new course (Admin only)
 */
export const addCourse = async (courseData, token) => {
  try {
    const response = await fetch(`${API_URL}/courses`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify(courseData),
    });
    if (!response.ok) throw new Error('Failed to add course');
    return await response.json();
  } catch (error) {
    console.error("Add Course Error:", error);
    throw error;
  }
};

/**
 * Fetch all internships from the backend
 */
export const fetchInternships = async () => {
  try {
    const response = await fetch(`${API_URL}/internships`);
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching internships:", error);
    throw error;
  }
};

/**
 * Fetch offers for the logged-in student
 */
export const fetchMyOffers = async (token) => {
  try {
    const response = await fetch(`${API_URL}/offers/my-offers`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch offers');
    return await response.json();
  } catch (error) {
    console.error("Offers API Error:", error);
    throw error;
  }
};

/**
 * Fetch certificates for the logged-in student
 */
export const fetchMyCertificates = async (token) => {
  try {
    const response = await fetch(`${API_URL}/certificates/my-certificates`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch certificates');
    return await response.json();
  } catch (error) {
    console.error("Certificates API Error:", error);
    throw error;
  }
};

/**
 * Fetch the current user profile (including progress)
 */
export const fetchUserProfile = async (token) => {
  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch profile');
    return await response.json();
  } catch (error) {
    console.error("Profile API Error:", error);
    throw error;
  }
};

/**
 * Create a new support ticket
 */
export const createTicket = async (ticketData, token) => {
  try {
    const response = await fetch(`${API_URL}/tickets`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify(ticketData),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.errors ? error.errors[0].msg : 'Failed to create ticket');
    }
    return await response.json();
  } catch (error) {
    console.error("Ticket Creation Error:", error);
    throw error;
  }
};

/**
 * Fetch all tickets for the current user
 */
export const fetchUserTickets = async (token) => {
  try {
    const response = await fetch(`${API_URL}/tickets`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch tickets');
    const data = await response.json();
    return data.data; // The API returns { success, data: [...] }
  } catch (error) {
    console.error("Fetch Tickets Error:", error);
    throw error;
  }
};

/**
 * Admin: Create Educator account
 */
export const createEducator = async (educatorData, token) => {
  const response = await fetch(`${API_URL}/admin/create-educator`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify(educatorData),
  });
  if (!response.ok) throw new Error('Failed to create educator');
  return await response.json();
};

/**
 * Admin: Get all users
 */
export const fetchAllUsers = async (token) => {
  const response = await fetch(`${API_URL}/admin/users`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to fetch users');
  return await response.json();
};

/**
 * Admin: Update any user
 */
export const updateUser = async (id, userData, token) => {
  const response = await fetch(`${API_URL}/admin/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify(userData),
  });
  if (!response.ok) throw new Error('Failed to update user');
  return await response.json();
};

/**
 * Admin: Delete any user
 */
export const deleteUser = async (id, token) => {
  const response = await fetch(`${API_URL}/admin/users/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to delete user');
  return await response.json();
};

/**
 * Admin: Blog Moderation (Approve/Reject)
 */
export const moderateBlog = async (id, isApproved, token) => {
  const response = await fetch(`${API_URL}/admin/blogs/${id}/approve`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ isApproved }),
  });
  if (!response.ok) throw new Error('Failed to moderate blog');
  return await response.json();
};

/**
 * Admin: Fetch Blogs for moderation
 */
export const fetchAdminBlogs = async (status, token) => {
  const response = await fetch(`${API_URL}/admin/blogs?status=${status}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to fetch blogs');
  return await response.json();
};

/**
 * Admin: Fetch Applications (Internship/Training)
 */
export const fetchApplications = async (options = {}, token) => {
  const { status = '', type = '' } = options;
  const response = await fetch(`${API_URL}/admin/applications?status=${status}&type=${type}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to fetch applications');
  return await response.json();
};

/**
 * Admin: Update Application Status
 */
export const updateApplicationStatus = async (id, status, token) => {
  const response = await fetch(`${API_URL}/admin/applications/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error('Failed to update application status');
  return await response.json();
};

/**
 * Fetch all Training programs
 */
export const fetchTrainings = async () => {
  const response = await fetch(`${API_URL}/training`);
  if (!response.ok) throw new Error('Failed to fetch training programs');
  return await response.json();
};

/**
 * Fetch all approved blogs (Public)
 */
export const fetchBlogs = async () => {
  const response = await fetch(`${API_URL}/blogs`);
  if (!response.ok) throw new Error('Failed to fetch blogs');
  return await response.json();
};

/**
 * Admin: Update Course
 */
export const updateCourse = async (id, courseData, token) => {
  const response = await fetch(`${API_URL}/courses/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify(courseData),
  });
  if (!response.ok) throw new Error('Failed to update course');
  return await response.json();
};

/**
 * Admin: Update Internship
 */
export const updateInternship = async (id, internshipData, token) => {
  const response = await fetch(`${API_URL}/internships/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify(internshipData),
  });
  if (!response.ok) throw new Error('Failed to update internship');
  return await response.json();
};

/**
 * Admin: Delete Internship
 */
export const deleteInternship = async (id, token) => {
  const response = await fetch(`${API_URL}/internships/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to delete internship');
  return await response.json();
};

/**
 * Educator: Fetch assigned courses
 */
export const fetchEducatorCourses = async (token) => {
  const response = await fetch(`${API_URL}/educator-check/courses`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to fetch educator courses');
  return await response.json();
};

/**
 * Educator: Update course content (Resources/Announcements)
 */
export const updateCourseContent = async (id, data, token) => {
  const response = await fetch(`${API_URL}/educator-check/courses/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update course content');
  return await response.json();
};

/**
 * Educator: Get enrolled students progress
 */
export const fetchEnrolledStudents = async (token, courseId = '') => {
  const url = courseId ? `${API_URL}/educator-check/students?courseId=${courseId}` : `${API_URL}/educator-check/students`;
  const response = await fetch(url, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Failed to fetch student progress');
  return await response.json();
};

export const pingEducator = async () => {
    const response = await fetch(`${API_URL}/educator-check/ping`);
    return await response.json();
};

/**
 * Create Blog (Student/Educator)
 */
export const createBlog = async (blogData, token) => {
  const response = await fetch(`${API_URL}/blogs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify(blogData),
  });
  if (!response.ok) throw new Error('Failed to post blog');
  return await response.json();
};

/**
 * Update User Profile
 */
export const updateProfile = async (profileData, token) => {
  const response = await fetch(`${API_URL}/auth/profile`, {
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
};

/**
 * Fetch Success Stories (Public)
 */
export const fetchSuccessStories = async () => {
  const response = await fetch(`${API_URL}/success-stories`);
  if (!response.ok) throw new Error('Failed to fetch success stories');
  return await response.json();
};

/**
 * Add Success Story (Admin only)
 */
export const addSuccessStory = async (storyData, token) => {
  const response = await fetch(`${API_URL}/success-stories`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(storyData),
  });
  if (!response.ok) throw new Error('Failed to add success story');
  return await response.json();
};

/**
 * Delete Success Story (Admin only)
 */
export const deleteSuccessStory = async (id, token) => {
  const response = await fetch(`${API_URL}/success-stories/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  if (!response.ok) throw new Error('Failed to delete success story');
  return await response.json();
};

/**
 * Submit internship application
 */
export const applyForInternship = async (id, resumeUrl, token) => {
  try {
    const response = await fetch(`${API_URL}/internships/${id}/apply`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ resumeUrl })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Application submission failed');
    }
    return await response.json();
  } catch (error) {
    console.error("Apply Internship API Error:", error);
    throw error;
  }
};

/**
 * Fetch student's internship applications
 */
export const fetchMyApplications = async (token) => {
  try {
    const response = await fetch(`${API_URL}/internships/my-applications`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch internship applications');
    }
    return await response.json();
  } catch (error) {
    console.error("Fetch Applications API Error:", error);
    throw error;
  }
};

/**
 * Create Internship opportunity (Admin only)
 */
export const createInternship = async (internshipData, token) => {
  try {
    const response = await fetch(`${API_URL}/internships`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(internshipData)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create internship opportunity');
    }
    return await response.json();
  } catch (error) {
    console.error("Create Internship API Error:", error);
    throw error;
  }
};

/**
 * Fetch live student count
 */
export const fetchStudentCount = async () => {
  try {
    const response = await fetch(`${API_URL}/auth/student-count`);
    if (!response.ok) {
      throw new Error('Failed to fetch student count');
    }
    return await response.json();
  } catch (error) {
    console.error("fetchStudentCount Error:", error);
    throw error;
  }
};

/**
 * Admin: Create Training Program
 */
export const createTraining = async (trainingData, token) => {
  try {
    const response = await fetch(`${API_URL}/training`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(trainingData)
    });
    if (!response.ok) throw new Error('Failed to create training program');
    return await response.json();
  } catch (error) {
    console.error("Create Training Error:", error);
    throw error;
  }
};

/**
 * Admin: Update Training Program
 */
export const updateTraining = async (id, trainingData, token) => {
  try {
    const response = await fetch(`${API_URL}/training/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(trainingData)
    });
    if (!response.ok) throw new Error('Failed to update training program');
    return await response.json();
  } catch (error) {
    console.error("Update Training Error:", error);
    throw error;
  }
};

/**
 * Admin: Delete Training Program
 */
export const deleteTraining = async (id, token) => {
  try {
    const response = await fetch(`${API_URL}/training/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (!response.ok) throw new Error('Failed to delete training program');
    return await response.json();
  } catch (error) {
    console.error("Delete Training Error:", error);
    throw error;
  }
};

/**
 * Fetch notifications for current user
 */
export const fetchNotifications = async (token) => {
  try {
    const response = await fetch(`${API_URL}/notifications`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch notifications');
    return await response.json();
  } catch (error) {
    console.error("fetchNotifications Error:", error);
    throw error;
  }
};

/**
 * Mark all notifications as read
 */
export const markAllNotificationsRead = async (token) => {
  try {
    const response = await fetch(`${API_URL}/notifications/mark-read`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to mark all notifications read');
    return await response.json();
  } catch (error) {
    console.error("markAllNotificationsRead Error:", error);
    throw error;
  }
};

/**
 * Mark a single notification as read
 */
export const markNotificationRead = async (id, token) => {
  try {
    const response = await fetch(`${API_URL}/notifications/${id}/read`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to mark notification read');
    return await response.json();
  } catch (error) {
    console.error("markNotificationRead Error:", error);
    throw error;
  }
};

/**
 * Fetch all resources
 */
export const fetchResources = async (token) => {
  try {
    const response = await fetch(`${API_URL}/resources`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch resources');
    return await response.json();
  } catch (error) {
    console.error("fetchResources Error:", error);
    throw error;
  }
};

/**
 * Upload a resource (Admin/Educator)
 */
export const uploadResource = async (resourceData, token) => {
  try {
    const response = await fetch(`${API_URL}/resources`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(resourceData)
    });
    if (!response.ok) throw new Error('Failed to upload resource');
    return await response.json();
  } catch (error) {
    console.error("uploadResource Error:", error);
    throw error;
  }
};

/**
 * Delete a resource (Admin/Educator)
 */
export const deleteResource = async (id, token) => {
  try {
    const response = await fetch(`${API_URL}/resources/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (!response.ok) throw new Error('Failed to delete resource');
    return await response.json();
  } catch (error) {
    console.error("deleteResource Error:", error);
    throw error;
  }
};

/**
 * Admin: Fetch telemetry stats (HUD metrics)
 */
export const fetchAdminTelemetry = async (token) => {
  try {
    const response = await fetch(`${API_URL}/admin/telemetry`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch telemetry data');
    return await response.json();
  } catch (error) {
    console.error("fetchAdminTelemetry Error:", error);
    throw error;
  }
};

/**
 * Admin: Fetch email subscriptions
 */
export const fetchAdminSubscriptions = async (token) => {
  try {
    const response = await fetch(`${API_URL}/admin/subscriptions`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch subscription list');
    return await response.json();
  } catch (error) {
    console.error("fetchAdminSubscriptions Error:", error);
    throw error;
  }
};

/**
 * Newsletter / Waitlist Signup
 */
export const subscribeToNewsletter = async (email, courseId = 'Newsletter') => {
  const response = await fetch(`${API_URL}/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, courseId })
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Subscription failed');
  }
  return await response.json();
};

/**
 * Global Settings Retrieval & Update
 */
export const fetchSetting = async (key) => {
  try {
    const response = await fetch(`${API_URL}/settings/${key}`);
    if (!response.ok) throw new Error('Failed to load setting');
    return await response.json();
  } catch (error) {
    console.error("fetchSetting Error:", error);
    throw error;
  }
};

export const updateSetting = async (key, value, token) => {
  try {
    const response = await fetch(`${API_URL}/settings/${key}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ value })
    });
    if (!response.ok) throw new Error('Failed to update setting');
    return await response.json();
  } catch (error) {
    console.error("updateSetting Error:", error);
    throw error;
  }
};

/**
 * Public Live Stats Counters
 */
export const fetchLiveCounters = async () => {
  try {
    const response = await fetch(`${API_URL}/auth/live-counters`);
    if (!response.ok) throw new Error('Failed to fetch live counters');
    return await response.json();
  } catch (error) {
    console.error("fetchLiveCounters Error:", error);
    throw error;
  }
};

/**
 * Course Enrollment
 */
export const enrollInCourse = async (courseId, token) => {
  try {
    const response = await fetch(`${API_URL}/courses/${courseId}/enroll`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to enroll');
    }
    return await response.json();
  } catch (error) {
    console.error("enrollInCourse Error:", error);
    throw error;
  }
};
