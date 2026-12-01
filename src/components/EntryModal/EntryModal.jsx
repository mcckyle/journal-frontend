//Filename: EntryModal.jsx
//Author: Kyle McColgan
//Date: 1 December 2026
//Description: This file contains the Timeline component for the Gratitude Journal React project.

import React, { useEffect, useRef, useState } from "react";
import "./EntryModal.css";

const EntryModal = ({
	isOpen,
	onClose,
	onSave,
	onAutosave,
	onDelete,
	entryDateLabel,
	title,
	setTitle,
	content,
	setContent,
	isEditing
}) => {
	const [saveStatus, setSaveStatus] = useState(""); //"Saving..." || "Saved ✓" || "".
	const previousOpen = useRef(false);
	const lastSavedValues = useRef({ title: "", content: "" });
	const autosaveTimer = useRef(null);
	const statusTimer = useRef(null);
	const inputRef = useRef(null);
	
	//Keep the latest callbacks without restarting the autosave timer.
	const callbacks = useRef({ onAutosave, onSave });
	callbacks.current = { onAutosave, onSave };
	
	//Debounced Autosave - triggers two seconds after typing.
	useEffect(() => {
		if (!isOpen)
		{
			previousOpen.current = false;
			clearTimeout(autosaveTimer.current);
			clearTimeout(statusTimer.current);
			return; //Cannot use null inside useEffect(), React expects nothing or a cleanup function.
		}
		
		//Prevent saving immediately when the modal opens.
		if (!previousOpen.current)
		{
			previousOpen.current = true;
			lastSavedValues.current = { title, content };
			setSaveStatus("");
			document.body.style.overflow = "hidden";
			requestAnimationFrame(() => {
				inputRef.current?.focus();
			});
			
			return () => {
				document.body.style.overflow = "";
			};
		}
		
		//No changes means no autosave is necessary.
		if ((lastSavedValues.current.title === title) && (lastSavedValues.current.content === content))
		{
			return;
		}
		
		clearTimeout(autosaveTimer.current);
		clearTimeout(statusTimer.current);
		
		//Avoid attempting to save incomplete entries.
		if ((!title.trim()) && (!content.trim()))
		{
			setSaveStatus("");
			return;
		}
		setSaveStatus("Saving...");
		const valuesToSave = { title, content };
		
		autosaveTimer.current = setTimeout(async () => {
			try
			{
				const save = callbacks.current.onAutosave || callbacks.current.onSave;
				const result = await save();
				if (result === false)
				{
					throw new Error("Autosave was unsuccessful!");
				}
				lastSavedValues.current = valuesToSave;
				setSaveStatus("Saved");
				statusTimer.current = setTimeout(() => {
					setSaveStatus("");
				}, 1800);
			}
			catch (error)
			{
				console.error("Autosave error:", error);
				setSaveStatus("Unable to save!");
			}
		}, 2000);
		
		return () => {
			clearTimeout(autosaveTimer.current);
			clearTimeout(statusTimer.current);
		};
	}, [isOpen, title, content]);
	
	//Restore page scrolling when the modal closes.
	useEffect(() => {
		if (!isOpen)
		{
			return;
		}
		
		const handleKeyDown = (event) => {
			if (event.key === "Escape")
			{
				onClose();
			}
		};
		
		document.addEventListener("keydown", handleKeyDown);
		
		return () => {
			document.removeEventListener("keydown", handleKeyDown);
			document.body.style.overflow = "";
		};
	}, [isOpen, onClose]);
	
	//Clean up pending timers.
	useEffect(() => {
		return () => {
			clearTimeout(autosaveTimer.current);
			clearTimeout(statusTimer.current);
			document.body.style.overflow = "";
		};
	}, []);
	
	if (!isOpen)
	{
		return null;
	}
	
	return (
	  <div
	    className="entry-modal-overlay"
		onMouseDown={(event) => {
			if (event.target === event.currentTarget)
			{
				onClose();
			}
		}}
	  >
	    <section
		  className="entry-modal-container"
		  role="dialog"
		  aria-modal="true"
		  aria-labelledby="entry-modal-title"
		  aria-describedby="entry-modal-date"
		>
		  <button
		    type="button"
		    className="entry-modal-close"
			onClick={onClose}
			aria-label="Close journal entry"
		  >
		    &times;
		  </button>
		  
		  <header className="entry-modal-heading">
		  <h2 id="entry-modal-title" className="entry-modal-header">
		    {isEditing ? "Your Reflection" : "New Reflection"}
		  </h2>
		  
		  {entryDateLabel && (
		    <p id="entry-modal-date" className="entry-modal-date">
			  {entryDateLabel}
			</p>
		  )}
		</header>
		
		<div
		  className={`entry-modal-status ${
			  saveStatus === "Unable to save!" ? "error" : ""
		  }`}
		  role="status"
		  aria-live="polite"
		>
		  {saveStatus}
		</div>
		<div className="entry-modal-fields">
		  <label className="entry-modal-label" htmlFor="entry-title">
		    Title
		  </label>
		  <input
		    ref={inputRef}
			id="entry-title"
		    type="text"
			className="entry-modal-input"
			placeholder="What are you grateful for?"
			value={title}
			onChange={(event) => setTitle(event.target.value)}
			maxLength={150}
		  />
		  <label className="entry-modal-label" htmlFor="entry-content">
		    Your thoughts
		  </label>
		  <textarea
		    id="entry-content"
		    className="entry-modal-textarea"
		    placeholder="Take a moment to reflect..."
			value={content}
			onChange={(event) => setContent(event.target.value)}
		  />
		</div>
		  
		  <footer className="entry-modal-actions">
			{onDelete && (
		      <button
			    type="button"
			    className="entry-modal-delete"
				onClick={onDelete}
			  >
		        Delete
		      </button>
		    )}
			  <button
			    type="button"
			    className="entry-modal-save"
				onClick={onSave}
				disabled={(!title.trim()) || (!content.trim())}
			  >
			    {isEditing ? "Update Entry" : "Save Entry"}
		      </button>
	    </footer>
	  </section>
   </div>
   );
};

export default EntryModal;
		