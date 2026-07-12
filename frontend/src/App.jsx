// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import LandingPage from './pages/LandingPage';
import Courses from './pages/Courses';
import Careers from './pages/Careers';
import SuccessStories from './pages/SuccessStories';
import Resources from './pages/Resources';
import StudentDashboard from './pages/StudentDashboard';
import TakeQuiz from './pages/TakeQuiz';
import Quizzes from './pages/Quizzes';
import Tests from './pages/Tests';
import Support from './pages/Support';
import About from './pages/About';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Refunds from './pages/Refunds';
import ScrollToTop from './components/ui/ScrollToTop';
import WhatsAppButton from './components/ui/WhatsAppButton';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import { Toaster } from 'react-hot-toast';

import AdminDashboard from './pages/AdminDashboard';
import UserManagement from './pages/UserManagement';
import AdminCourses from './pages/AdminCourses';
import AdminInternships from './pages/AdminInternships';
import AdminTraining from './pages/AdminTraining';
import AdminServices from './pages/AdminServices';
import AdminSubscriptions from './pages/AdminSubscriptions';
import AdminBlogs from './pages/AdminBlogs';

import AdminSuccessStories from './pages/AdminSuccessStories';
import AdminResources from './pages/AdminResources';

import EducatorDashboard from './pages/EducatorDashboard';
import EducatorCourses from './pages/EducatorCourses';
import CourseEditor from './pages/CourseEditor';
import EducatorStudents from './pages/EducatorStudents';
import EducatorResources from './pages/EducatorResources';
import WriteBlog from './pages/WriteBlog';
import Profile from './pages/Profile';
import SupportManagement from './pages/SupportManagement';
import Blogs from './pages/Blogs';
import StudentBlogs from './pages/StudentBlogs';
import EducatorBlogs from './pages/EducatorBlogs';

function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  return (
    <GoogleOAuthProvider clientId={googleClientId || ""}>
      <BrowserRouter>
        <ScrollToTop />
        <Toaster position="top-right" />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/success-stories" element={<SuccessStories />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/about" element={<About />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/refunds" element={<Refunds />} />
          
          {/* Student Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <StudentDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/quiz" 
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <TakeQuiz />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/quizzes" 
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <Quizzes />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/tests" 
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <Tests />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/blogs" 
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <StudentBlogs />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <Profile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/support" 
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <Support />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/support/manage" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <SupportManagement />
              </ProtectedRoute>
            } 
          />

          {/* Admin Routes */}
          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/users" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <UserManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/courses" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminCourses />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/internships" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminInternships />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/training" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminTraining />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/services" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminServices />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/subscriptions" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminSubscriptions />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/blogs" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminBlogs />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/write-blog" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <WriteBlog />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/success-stories" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminSuccessStories />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/resources" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminResources />
              </ProtectedRoute>
            } 
          />

          {/* Educator Routes */}
          <Route 
            path="/educator/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['Educator']}>
                <EducatorDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/educator/courses" 
            element={
              <ProtectedRoute allowedRoles={['Educator']}>
                <EducatorCourses />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/educator/courses/:id" 
            element={
              <ProtectedRoute allowedRoles={['Educator']}>
                <CourseEditor />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/educator/students" 
            element={
              <ProtectedRoute allowedRoles={['Educator']}>
                <EducatorStudents />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/educator/blog" 
            element={
              <ProtectedRoute allowedRoles={['Educator']}>
                <EducatorBlogs />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/educator/resources" 
            element={
              <ProtectedRoute allowedRoles={['Educator']}>
                <EducatorResources />
              </ProtectedRoute>
            } 
          />
        </Routes>
        <WhatsAppButton />
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}

export default App;
