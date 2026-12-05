// Firebase configuration for Art Capture Prakash
import { initializeApp, getApps, getApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { getStorage } from 'firebase/storage'
import { getAnalytics } from 'firebase/analytics'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyB87IpQ7c0FThkY5DjLhYknmc0h_W9RI0Q',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'art-capture-9e24b.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'art-capture-9e24b',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'art-capture-9e24b.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '473738759508',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:473738759508:web:19524ce6bfbac1d397ccc1',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-3YE16NCW1V',
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

export const db = getFirestore(app)
export const auth = getAuth(app)
export const storage = getStorage(app)

let analytics = null
try {
  if (typeof window !== 'undefined') {
    analytics = getAnalytics(app)
  }
} catch {
  analytics = null
}
export { analytics }
export default app
