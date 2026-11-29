//Filename: HomePage.jsx
//Author: Kyle McColgan
//Date: 28 November 2026
//Description: This file contains the HomePage component for the Gratitude Journal React project.

import { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from '../../context/AuthContext';
import { parseLocalDate } from "../../utils/parseLocalDate";

import "./HomePage.css";

//Small built-in list of positive affirmations.
const affirmations = [
  "You are growing in ways you can't yet see.",
  "Small steps count just as much as big ones.",
  "You deserve moments of peace and clarity.",
  "Your gratitude shapes the way you see the world.",
  "Today is a new chance to notice something good."
];

//Daily gratitude prompts.
const prompts = [
  "What made today feel a little brighter?",
  "Who showed you kindness recently?",
  "What small comfort are you thankful for right now?",
  "What's something in your routine that brings you peace?",
  "What did you learn about yourself today?"
];

function getLocalDateKey(date)
{
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

function calculateStreak(entries)
{
	const uniqueDates = new Set(
	  entries.map((entry) => parseLocalDate(entry.entryDate))
	);
	
	const currentDate = new Date();
	const today = getLocalDateKey(currentDate);
	
	if (!uniqueDates.has(today))
	{
		currentDate.setDate(currentDate.getDate() - 1);
	}
	
	let streak = 0;
	
	while (uniqueDates.has(getLocalDateKey(currentDate)))
	{
		streak++;
		currentDate.setDate(currentDate.getDate() - 1);
	}
	
	return streak;
}

function HomePage()
{
  const navigate = useNavigate();
  const { accessToken } = useContext(AuthContext);
  const [entries, setEntries] = useState([]);
  const [streak, setStreak] = useState(0);
  const [prompt, setPrompt] = useState("");
  const [affirmation, setAffirmation] = useState("");
  
  useEffect(() => {
	  setPrompt(prompts[Math.floor(Math.random() * prompts.length)]);
	  setAffirmation(affirmations[Math.floor(Math.random() * affirmations.length)]);
  }, []);
  
  useEffect(() => {
	  if (!accessToken)
	  {
		  navigate("/login", { replace: true });
		  return;
	  }
	  
	  const controller = new AbortController();
	  const fetchEntries = async () => {
		  try
		  {
			  const options = {
				  headers: {
					  Authorization: `Bearer ${accessToken}`,
				  },
				  credentials: "include",
				  signal: controller.signal,
			  };
			  
			  const userResponse = await fetch("http://localhost:8080/api/auth/me", options);
			  if (!userResponse.ok)
			  {
				  throw new Error("Unable to verify the current user!");
			  }
			  
			  const userData = await userResponse.json();
			  if (!userData.id)
			  {
				  throw new Error("User information is unavailable!");
			  }
			  
			  const response = await fetch("http://localhost:8080/api/calendar", options);
			  if (!response.ok)
			  {
				 throw new Error("Unable to retrieve journal entries!");
			  }
			  
			  const data = await response.json();
			  if (controller.signal.aborted)
			  {
				  return;
			  }
			  
			  const sortedEntries = [...data].sort(
			    (a, b) =>
				  new Date(b.entryDate) - new Date(a.entryDate)
			  );
			  setEntries(sortedEntries.slice(0, 3));
			  setStreak(calculateStreak(data));
		  }
		  catch (error)
		  {
			  if (error.name === "AbortError")
			  {
				  return;
			  }
			  console.error("Dashboard error:", error);
		  }
	  };
	  
	  fetchEntries();
	  return () => controller.abort();
  }, [accessToken, navigate]);
  return (
	  <div className="home-main">
	  
	  {/* Welcome Panel */}
	    <section className="hero">
			<div className="hero-content">
			  <span className="hero-eyebrow">A little more gratitude, every day</span>
			  <h1>Welcome Back</h1>
			  <p>Your space to reflect and cherish the moments that matter.</p>
			  <Link to="/calendar?new-entry=true" className="start-button">Begin Your Journey</Link>
			</div>
		</section>
		
		{/* Dashboard */}
		<section className="dashboard" aria-label="Your journal dashboard">
			{/* Today's Prompt */}
			<article className="dashboard-card prompt-card">
			  <span className="card-eyebrow">Take a moment</span>
			  <h2>Today's Reflection</h2>
			  <p>{prompt}</p>
			  <Link to="/calendar?new-entry=true" className="quick-add-button">
				Write a New Entry
			  </Link>
			</article>
			
			<article className="dashboard-card recent-card">
			  <span className="card-eyebrow">Your journey so far</span>
			  <h2>Recent Entries</h2>
			  {entries.length === 0 ? (
			    <p className="empty-state">
				  Your story starts with a single moment.
				</p>
			  ) : (
			    <div className="recent-entries">
				  {entries.map((entry) => (
				    <Link
					  key={entry.id}
					  to={`/entries#${entry.id}`}
					  className="entry-preview"
					>
					  <span className="entry-date">
					    {parseLocalDate(entry.entryDate)}
					  </span>
					  <p>
					    {entry.content.length > 120
						  ? `${entry.content.substring(0, 120).trimEnd()}…`
						  : entry.content}
					  </p>
					</Link>
				  ))}
				</div>
			  )}
			</article>
			
			<article className="dashboard-card streak-card">
			  <span className="card-eyebrow">Consistency matters</span>
			  <h2>Your Current Streak</h2>
			  <div className="streak-number">
			    {streak}
                <span>{streak === 1 ? "day" : "days"}</span>
              </div>
              <p>
                Every moment of reflection is a step toward a
                more grateful life.
              </p>
            </article>			  
			
			{/* Positive Affirmations */}
			<article className="dashboard-card affirmation-card">
			  <span className="card-eyebrow">A thought to carry with you</span>
			  <h2>Daily Affirmation</h2>
			  <p className="affirmation">{affirmation}</p>
			</article>
	   </section>
	  </div>
	);
};

export default HomePage;