//Filename: App.jsx
//Author: Kyle McColgan
//Date: 28 November 2026
//Description: This file contains the App component for the Gratitude Journal React project.

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header/Header';
import HomePage from './components/HomePage/HomePage';
import CalendarPage from './components/Calendar/CalendarPage';  // Import the new CalendarPage
import Login from './components/Login/Login.jsx';
import Register from './components/Register/Register.jsx';
import Profile from './components/Profile/Profile.jsx';
import EntriesTimeline from './components/EntriesTimeline/EntriesTimeline.jsx';
import Settings from './components/Settings/Settings.jsx';
import PageContainer from "./components/Layout/PageContainer.jsx";
import PrivateRoute from "./components/auth/PrivateRoute.jsx";

import './App.css';

const App = () => (
  <BrowserRouter>
	<Header />
		<PageContainer>
			<Routes>
			  <Route path="/" element={<HomePage />} />
			  <Route path="/calendar" element={<PrivateRoute element={<CalendarPage />} />} /> {/* Calendar Page Route */}
			  <Route path="/entries" element={<EntriesTimeline />} />
			  <Route path="/profile" element={<PrivateRoute element={<Profile />} />} />
			  <Route path="/login" element={<Login />} />
			  <Route path="/register" element={<Register />} />
			  <Route path="/settings" element={<Settings />} />
			  <Route path="*" element={<h1 className="not-found">Page Not Found</h1>} /> {/* Handle undefined routes */}
			</Routes>
		</PageContainer>
  </BrowserRouter>
);

export default App;