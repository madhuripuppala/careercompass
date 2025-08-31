// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "career-compass-j3g73",
  "appId": "1:863263489755:web:4c8928ee154362bf7696fe",
  "storageBucket": "career-compass-j3g73.firebasestorage.app",
  "apiKey": "AIzaSyAsVKV9UnKTqV4wH0YndemVKG1aBZ8VTJE",
  "authDomain": "career-compass-j3g73.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "863263489755"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export { app };
