//Filename: main.jsx
//Author: Kyle McColgan
//Date: 28 November 2026
//Description: This file contains the entry point for the Gratitude Journal React project.

import React from "react";
import ReactDOM from "react-dom/client";
import { AuthProvider } from './context/AuthContext';
import App from './App';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <AuthProvider>
      <App />
	</AuthProvider>
  </React.StrictMode>
);