//Filename: CalendarPage.jsx
//Author: Kyle McColgan
//Date: 30 November 2026
//Description: This file contains Calendar navigation functions for the Gratitude Journal React project.

import React from "react";
import Calendar from "./Calendar";  // Import Calendar component.
import { useNavigate } from "react-router-dom";
import "./CalendarPage.css";

const CalendarPage = () => {
  const navigate = useNavigate();
  
  return (
    <main className="calendar-page-wrapper">
	  <header className="calendar-page-header">
		<h1>Gratitude Calendar</h1>
		<p>A gentle place to mark moments that mattered.</p>
	  </header>
	  
	  <div className="calendar-page-container">
        <Calendar />  {/* Render the Calendar component */}
	  </div>
	  
	  <button
	    type="button"
	    className="calendar-floating-button"
	    onClick={() => navigate("/entries")}
	  >
	    View All Entries
	  </button>
	</main>
  );
};

export default CalendarPage;