//Filename: Calendar.jsx
//Author: Kyle McColgan
//Date: 29 November 2026
//Description: This file contains the parent Calendar component for the Gratitude Journal React project.

import React, { useState, useEffect, useContext, useRef } from "react";
import { format, addMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isToday, isSameMonth, isSameDay } from "date-fns";
import EntryModal from "../EntryModal/EntryModal.jsx";
import { AuthContext } from "../../context/AuthContext";
import "./Calendar.css";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const Calendar = () => {
  const { user, accessToken } = useContext(AuthContext); // Get user from context.
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [gratitudeEntries, setGratitudeEntries] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const toastTimer = useRef(null);
  
  // New state for title and content.
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [currentEntryId, setCurrentEntryId] = useState(null);
  
  //Fetch all entries for the current user.
  useEffect(() => {
	if ((!user) || (!accessToken))
	{
		return;
	}
	
	const controller = new AbortController();
    
	const fetchEntries = async () => {
        try {
          const response = await fetch(`http://localhost:8080/api/calendar`, {
			headers: { Authorization: `Bearer ${accessToken}` },
            credentials: "include", //optional, but harmless if refresh is needed.
			signal: controller.signal,
          });

          if ((!response.ok) && (response.status !== 204) )
		  {
			  throw new Error('Failed to fetch entries!');
		  }

          const data = response.status === 204 ? [] : await response.json();
		  
		  const formattedEntries = data.reduce((acc, entry) => {
			  acc[entry.entryDate] = {
				  id: entry.id,
				  title: entry.title,
				  content: entry.content,
			    };
				return acc;
          }, {});
		  
		  setGratitudeEntries(formattedEntries);
        }
		catch (error)
		{
		  if (error.name !== "AbortError")
		  {
			  console.error('Error fetching entries:', error);
		  }
        }
      };

      fetchEntries();
	  return () => controller.abort();
  }, [user, accessToken]);
  
  //Display a temporary notification.
  const showToast = (message) => {
	  setToastMessage(message);
	  clearTimeout(toastTimer.current);
	  toastTimer.current = setTimeout(() => {
		  setToastMessage("");
	  }, 2400);
  };
  
  useEffect(() => {
	  return () => clearTimeout(toastTimer.current);
  }, []);
  
  //Construct the API payload.
  const createEntryDate = () => ({
	  entryDate: format(selectedDate, "yyyy-MM-dd"),
	  title: title.trim(),
	  content: content.trim(),
	  userId: user.id,
  });

  //Save or update entry an entry.
  const saveEntry = async (isAutosave = false) => {
	if ((!title.trim()) || (!content.trim()))
	{
		if (!isAutosave)
		{
			showToast("Please enter a title and your thoughts!");
		}
        return; //Do not save empty entries.
    }
	
	const method = currentEntryId ? "PUT" : "POST";
	const url = currentEntryId
	  ? `http://localhost:8080/api/calendar/${currentEntryId}`
	  : "http://localhost:8080/api/calendar";
	
	try
	{
		const response = await fetch(url, {
        method,
        headers: {
			"Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
		},
		credentials: "include",
        body: JSON.stringify(createEntryData()),
      });

      if (!response.ok)
	  {
		  throw new Error("Unable to save entry!");
	  }
	  
	  const saved = await response.json();
      setGratitudeEntries((previous) => ({
        ...previous,
        [saved.entryDate]: { 
		  id: saved.id,
		  title: saved.title,
		  content: saved.content,
		},
      }));
	  
	  setCurrentEntryId(saved.id); //Update currentEntryId for future edits.
	  if (!isAutosave)
	  {
		  setModalOpen(false);
		  showToast(method === "PUT" ? "Entry updated!" : "Entry saved!");
	  }
    }
	catch (error)
	{
      console.error("Error saving entry:", error);
	  if (!isAutosave)
	  {
		  showToast("Unable to save your entry!");
	  }
    }
  };
  const handleSaveEntry = () => saveEntry(false);
  const handleAutosaveEntry = () => saveEntry(true);
  
  //Delete the selected entry.
  const handleDeleteEntry = async () => {
	  if (!currentEntryId)
	  {
		  return;
	  }
	  
	  if (!window.confirm("Are you sure you want to delete this entry?"))
	  {
		  return;
	  }
	  
	  try {
		  const response = await fetch(`http://localhost:8080/api/calendar/${currentEntryId}`, {
			  method: "DELETE",
			  headers: {
                Authorization: `Bearer ${accessToken}`,
		      },
			  credentials: "include",
		  });
		  
		  if (response.status !== 204)
		  {
			  throw new Error("Unable to delete entry!");
		  }
		  
		  //Remove the entry from local state using entryData.entryDate.
		  const dateKey = format(selectedDate, "yyyy-MM-dd");
		  setGratitudeEntries((previous) => {
			  const updated = { ...previous };
			  delete updated[dateKey];
			  return updated;
		  });
		  
		  setCurrentEntryId(null); //Reset currentEntryId.
		  setModalOpen(false);
		  showToast("Entry deleted.");
	  }
	  catch (error)
	  {
		  console.error("Error deleting entry:", error);
		  showToast("Unable to delete your entry.");
	  }
  };
  
  //Open an entry for a selected date.
  const handleDayClick = (day) => {
	  setSelectedDate(day);
	  const dateKey = format(day, "yyyy-MM-dd");
	  const entry = gratitudeEntries[dateKey];
	  
	  if (entry)
	  {
		  setTitle(entry?.title ?? "");
		  setContent(entry?.content ?? "");
		  setCurrentEntryId(entry?.id ?? null);
	  }
	  setModalOpen(true); //Open the modal.
  };
  const handleMonthChange = (increment) => {
    setSelectedDate((previous) => addMonths(previous, increment));
  };
  const handleCloseModal = () => setModalOpen(false);

  //Generate a complete Sunday-to-Saturday calendar grid.
  const daysInMonth = eachDayOfInterval({
    start: startOfWeek(startOfMonth(selectedDate)),
    end: endOfWeek(endOfMonth(selectedDate)),
  });
  
  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <button
		  type="button"
		  className="calendar-nav-button"
		  onClick={() => handleMonthChange(-1)}
		  aria-label="Previous month"
		>
		  &#8592;
		</button>
        <h2>{format(selectedDate, "MMMM yyyy")}</h2>
        <button
		  type="button"
		  className="calendar-nav-button"
		  onClick={() => handleMonthChange(1)}
		  aria-label="Next month"
		>
		  &#8594;
		</button>
      </div>
	  <div className="calendar-weekdays" aria-hidden="true">
	    {WEEKDAYS.map((day) => (
		  <span key={day}>{day}</span>
		))}
	  </div>
	  <div className="calendar-grid">
	    {daysInMonth.map((day) => {
		  const dateKey = format(day, "yyyy-MM-dd");
		  const hasEntry = Boolean(gratitudeEntries[dateKey]);
		
		  const classes = [
			"calendar-day",
			isSameMonth(day, selectedDate) && "outside-month",
			isToday(day) && "today",
			isSameDay(day, selectedDate) && "selected",
			hasEntry && "has-entry",
		  ].filter(Boolean).join(" ");
		  
		return (
			<button
			  key={dateKey}
			  type="button"
			  className={classes}
			  onClick={() => handleDayClick(day)}
			  aria-label={`${format(day, "MMMM d, yyyy")}${
				  hasEntry ? ", journal entry available" : ""
			  }`}
			  aria-pressed={isSameDay(day, selectedDate)}
			>
			  <span>{format(day, "d")}</span>
			  {hasEntry && (
			    <span className="calendar-entry-indicator" aria-hidden="true" />
			  )}
			</button>
	        );
	    })}
	</div>
	<div className="calendar-legend">
	  <span>
	    <i className="legend-dot today-dot" />
		Today
	  </span>
	  <span>
	    <i className="legend-dot entry-dot" />
		Has an entry
	  </span>
	</div>
	<EntryModal
	  isOpen={modalOpen}
	  onClose={handleCloseModal}
	  onSave={handleSaveEntry}
	  onAutosave={handleAutosaveEntry}
	  onDelete={currentEntryId ? handleDeleteEntry : null}
	  title={title}
	  setTitle={setTitle}
	  content={content}
	  setContent={setContent}
	  isEditing={Boolean(currentEntryId)}
	  entryDateLabel={format(selectedDate, "MMMM dd, yyyy")}
	  />
    {toastMessage && (
	  <div className="toast" role="status" aria-live="polite">
	    {toastMessage}
	  </div>
	)}
  </div>
  );
};

export default Calendar;