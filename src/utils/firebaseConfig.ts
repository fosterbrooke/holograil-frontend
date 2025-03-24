// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
// import { getAnalytics } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCLvwMIJPKLrmHKVKh6HMzYdmXK_fe3N7g",
  authDomain: "holograil-3c9d3.firebaseapp.com",
  projectId: "holograil-3c9d3",
  storageBucket: "holograil-3c9d3.firebasestorage.app",
  messagingSenderId: "440114460163",
  appId: "1:440114460163:web:3e5ddcdae842c44a558036",
  measurementId: "G-DVZJCFK6SK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider };
