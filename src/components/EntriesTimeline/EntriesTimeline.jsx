//Filename: EntriesTimeline.jsx
//Author: Kyle McColgan
//Date: 30 November 2026
//Description: This file contains the Timeline component for the Gratitude Journal React project.

import React, { useContext, useState, useEffect } from "react";
import { format } from "date-fns";
import { parseLocalDate } from "../../utils/parseLocalDate";
import EntryModal from "../EntryModal/EntryModal.jsx";
import { AuthContext } from "../../context/AuthContext";
import "./EntriesTimeline.css";

const EntriesTimeline = () => {
	const { user, accessToken } = useContext(AuthContext);
	const [entries, setEntries] = useState([]);
	const [search, setSearch] = useState("");
	const [startDate, setStartDate] = useState("");
	const [endDate, setEndDate] = useState("");
	
	const [editingEntry, setEditingEntry] = useState(null);
	const [modalOpen, setModalOpen] = useState(false);
	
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
			method: "GET",
            credentials: "include", //send HttpOnly cookie.
			headers: { Authorization: `Bearer ${accessToken}`, },
			signal: controller.signal,
          });

          if ((!response.ok) && (response.status !== 204))
		  {
			  throw new Error("Failed to fetch entries!");
		  }

          const data = response.status === 204 ? [] : await response.json();
		  
		  const formattedEntries = data
		    .map(entry => ({
				  id: entry.id,
				  entryDate: entry.entryDate,
				  title: entry.title,
				  content: entry.content,
		  }))
		  .sort(
		    (a, b) =>
			  parseLocalDate(b.entryDate) -
			  parseLocalDate(a.entryDate)
		  );
		  
		  setEntries(formattedEntries);
        }
		catch (error)
		{
			if (error.name !== "AbortError")
			{
				console.error("Error fetching entries:", error);
			}
        }
      };

      fetchEntries();
	  return () => controller.abort();
  }, [user, accessToken]);
  
  //Update an entry.
  const handleSaveFromTimeline = async () => {
	if ((!editingEntry?.title.trim()) || (!editingEntry?.content.trim()))
	{
		return; //Do not save empty entries.
    }

	try
	{
		const updatedData = {
			entryDate: editingEntry.entryDate,
			title: editingEntry.title.trim(),
			content: editingEntry.content.trim(),
			userId: user.id,
		};

      const response = await fetch(`http://localhost:8080/api/calendar/${editingEntry.id}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			    Authorization: `Bearer ${accessToken}`,
			},
			credentials: "include",
			body: JSON.stringify(updatedData),
		}
      );

      if (!response.ok)
	  {
		  throw new Error("Update failed!");
	  }
	  
	  const updatedEntry = await response.json();

      // Update local UI state.
	  setEntries((previous) =>
	    previous
		  .map((entry) => 
		    entry.id === updatedEntry.id
			  ? updatedEntry : entry
		  )
		  .sort(
		    (a, b) =>
			  parseLocalDate(b.entryDate) -
			  parseLocalDate(a.entryDate)
		  )
	  );
	  setModalOpen(false);
    }
	catch (error)
	{
      console.error("Timeline update error:", error);
    }
  };
  
  //Autosave an entry.
  const handleAutosaveFromTimeline = async () => {
	if (!editingEntry)
	{
		return;
	}
	
	if ((!editingEntry.title.trim()) || (!editingEntry.content.trim()))
	{
		return; //Do not save empty entries.
    }

	try
	{
		const updatedData = {
			entryDate: editingEntry.entryDate,
			title: editingEntry.title.trim(),
			content: editingEntry.content.trim(),
			userId: user.id,
		};

      const response = await fetch(`http://localhost:8080/api/calendar/${editingEntry.id}`, {
			method: "PUT",
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
			    Authorization: `Bearer ${accessToken}`,
			},
			body: JSON.stringify(updatedData),
		}
      );

      if (!response.ok)
	  {
		  throw new Error("Autosave failed!");
	  }
	  
	  const updatedEntry = await response.json();

      // Update local UI state.
	  setEntries((previous) =>
	    previous.map((entry) => 
		  entry.id === updatedEntry.id
		    ? updatedEntry : entry)
	  );
    }
	catch (error)
	{
      console.error("Autosave update error:", error);
    }
  };
  
    //Delete an entry.
    const handleDeleteFromTimeline = async () => {
	  if (!editingEntry)
	  {
		  return;
	  }
	  
	  if (!window.confirm("Are you sure you want to delete this entry?"))
	  {
		  return;
	  }
	  
	  try
	  {
		  const response = await fetch(`http://localhost:8080/api/calendar/${editingEntry.id}`, {
			  method: "DELETE",
			  credentials: "include",
			  headers: { Authorization: `Bearer ${accessToken}` },
		  });
		  
		  if (response.status !== 204)
		  {
			  throw new Error("Delete failed!");
		  }
		  //Remove entry using array filter.
		  setEntries((previous) =>
		    previous.filter((entry) => entry.id !== editingEntry.id));
		  setEditingEntry(null);
		  setModalOpen(false);
	  }
	  catch (error)
	  {
		  console.error("Error deleting entry:", error);
	  }
  };
	
	//Filter entries.
	const filteredEntries = entries.filter((entry) => {
		const query = search.toLowerCase().trim();
		const matchesSearch =
			entry.title.toLowerCase().includes(query) ||
			entry.content.toLowerCase().includes(query);
			
		const date = parseLocalDate(entry.entryDate);
		
		const matchesStart = startDate ? date >= parseLocalDate(startDate) : true;
		const matchesEnd = endDate ? date <= parseLocalDate(endDate) : true;
		
		return matchesSearch && matchesStart && matchesEnd;
	});
	
	//Open the modal for editing (Calendar modal reused).
	const openEdit = (entry) =>
	{
		setEditingEntry({ ...entry });
		setModalOpen(true);
	};
	
	return (
	  <main className="timeline-wrapper">
	    <header className="timeline-header">
	      <h1 className="timeline-title">Journal Timeline</h1>
		  <p>Look back on the moments worth remembering.</p>
		</header>
		{/* Filters */}
		<section className="timeline-filters" aria-label="Filter entries">
		  <input
		    type="search"
			className="timeline-search"
			placeholder="Search your journal..."
			aria-label="Search journal entries"
			value={search}
			onChange={(event) => setSearch(event.target.value)}
	      />
		  
		  <div className="timeline-date-filters">
		    <label>
			  <span>From</span>
				<input
				  type="date"
				  aria-label="Filter from date"
				  value={startDate}
				  max={endDate || undefined}
				  onChange={(event) => setStartDate(event.target.value)}
				/>
			</label>
			<label>
			  <span>To</span>
				<input
				  type="date"
				  aria-label="Filter to date"
				  value={endDate}
				  min={startDate || undefined}
				  onChange={(event) => setEndDate(event.target.value)}
				/>
			</label>
		  </div>
		{((search) || (startDate) || (endDate)) && (
		  <button
		    type="button"
			className="timeline-clear-filters"
			onClick={() => {
				setSearch("");
				setStartDate("");
				setEndDate("");
			}}
		  >
		    Clear filters
		  </button>
        )}
	  </section>
		
		{/* Timeline List */}
		<section className="timeline-list" aria-label="Journal entries">
			{filteredEntries.length === 0 ? (
			  <div className="timeline-empty">
			    <h2>
				  {entries.length === 0
				    ? "Your story starts here."
				    : "No matching entries."}
				</h2>
				<p>
				  {entries.length === 0
				    ? "Take a moment to write about something you're grateful for."
				    : "Try adjusting your search or date filters."}
				</p>
			  </div>
			) : (
			  filteredEntries.map((entry) => (
				<article className="timeline-entry" key={entry.id}>
				  <time className="timeline-entry-date" dateTime={entry.entryDate}>
					{format(parseLocalDate(entry.entryDate), "MMMM dd, yyyy")}
				  </time>

				  <div className="timeline-card">
					<h3>{entry.title}</h3>
					<p>
					  {entry.content.length > 150
					    ? `${entry.content.substring(0, 150).trimEnd()}...`
					    : entry.content}
					</p>
					<button
					  type="button"
					  className="timeline-edit-btn"
					  onClick={() => openEdit(entry)}
					  aria-label={`Edit ${entry.title}`}
					>
					  Edit Entry
					</button>
				  </div>
				</article>
			))
		  )}
		</section>
		
		{/* Modal. */}
		<EntryModal
		  isOpen={modalOpen}
		  onClose={() => setModalOpen(false)}
		  onSave={handleSaveFromTimeline}
		  onAutosave={handleAutosaveFromTimeline}
		  onDelete={handleDeleteFromTimeline}
		  title={editingEntry?.title || ""}
		  setTitle={(value) =>
		    setEditingEntry((previous) => ({
				...previous,
				title: value,
			}))
		  }
		  content={editingEntry?.content || ""}
		  setContent={(value) =>
		    setEditingEntry((previous) => ({
				...previous,
				content: value,
			}))
		  }
		  isEditing={true}
		  entryDateLabel={
			  editingEntry?.entryDate
			  ? format(parseLocalDate(editingEntry.entryDate), "MMMM dd, yyyy")
			  : ""
		  }
		/>
	  </main>
	);
};

export default EntriesTimeline;
