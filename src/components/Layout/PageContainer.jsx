//Filename: PageContainer.jsx
//Author: Kyle McColgan
//Date: 28 November 2026
//Description: This file contains the PageContainer component for the Gratitude Journal React project.

import React from "react";
//import "./PageContainer.css";

//Reusable Wrapper for Consistent Page Spacing.
function PageContainer({ children })
{
	return (
	  <main className="page-container">
		{children}
	  </main>
	);
}

export default PageContainer;