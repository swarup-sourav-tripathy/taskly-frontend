import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { ClerkProvider } from '@clerk/clerk-react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Home from './Pages/Home.jsx'
import User from './Pages/User.jsx'
import Calender from './Pages/Calender.jsx'
import { ThemeProvider } from './components/theme-provider.jsx'
import StaredTask from './Pages/StaredTask.jsx'
import Category from './Pages/Category.jsx'
import { Toaster } from './components/ui/toaster.jsx'
import Todo from './Pages/Todo.jsx'
import AuthLayout from './Component/AuthLayout.jsx'

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "/",
        element: (
          <AuthLayout>
            <Home />
          </AuthLayout>
        ),
      },
      {
        path: "/todo",
        element: (
          <AuthLayout>
            <Todo />
          </AuthLayout>
        ),
      },
      {
        path: "/user",
        element: (
          <AuthLayout>
            <User />
          </AuthLayout>
        ),
      },
      {
        path: "/calendar",
        element: (
          <AuthLayout>
            <Calender />
          </AuthLayout>
        ),
      },
      {
        path: "/starredtask",
        element: (
          <AuthLayout>
            <StaredTask />
          </AuthLayout>
        ),
      },
      {
        path: "/category/:type",
        element: (
          <AuthLayout>
            <Category />
          </AuthLayout>
        ),
      },

    ],
  },
])


const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
  throw new Error('Add your Clerk Publishable Key to the .env.local file')
}

// Register service worker globally (works even when tab is closed)
console.log('🚀 Starting Service Worker registration...');

if ('serviceWorker' in navigator) {
  console.log('✅ Service Worker API is supported');
  
  // Register immediately instead of waiting for load event
  const registerServiceWorker = async () => {
    try {
      console.log('📝 Attempting to register service worker...');
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('✅ Global Service Worker registered:', registration);
      
      // Handle updates
      registration.addEventListener('updatefound', () => {
        console.log('🔄 Service Worker update found');
      });
      
      return registration;
    } catch (error) {
      console.error('❌ Service Worker registration failed:', error);
      throw error;
    }
  };

  // Try to register immediately
  registerServiceWorker().catch(() => {
    // If immediate registration fails, try again after page load
    console.log('🔄 Retrying service worker registration after page load...');
    window.addEventListener('load', registerServiceWorker);
  });
} else {
  console.warn('⚠️ Service Worker API not supported in this browser');
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <ClerkProvider publishableKey={PUBLISHABLE_KEY} afterSignOutUrl="/">
        <RouterProvider router={router} />
        <Toaster />
      </ClerkProvider>
    </ThemeProvider>
  </React.StrictMode>
)
