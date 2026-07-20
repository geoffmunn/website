# PROJECT BRIEF: AETHERIA – LUXURY SPACE TOURISM PORTAL

## 1. Project Overview & Architecture

* Company Name: Aetheria Space Excursions
* Tech Stack: Semantic HTML5, Vanilla JavaScript (ES6+), Modern CSS3 (Grid, Flexbox, Variables)
* Framework Restrictions: Strictly NO frameworks or libraries (No React, Tailwind, jQuery, or Bootstrap).
* File Structure:
* index.html (Home)
   * destinations.html (Interactive catalog)
   * booking.html (Multi-step booking engine)
   * css/styles.css (Global variables, theme, and layouts)
   * js/main.js (State management, animations, and interactivity)

------------------------------
## 2. Core Technical Requirements

* CSS Custom Properties: Define a strict color palette (--space-black: #0B0C10, --neon-cyan: #45A29E, --starlight: #F5F7FA) and scale system for instant global theme testing.
* CSS Grid & Flexbox: Layouts must be 100% responsive without absolute positioning hacks.
* Glassmorphism: Use backdrop-filter: blur() and transparent borders for a futuristic premium UI.
* Container Queries & @support: Test if the agent safely degrades features for unsupported views.

## Vanilla JavaScript Features

* Global State Management: Implement a simple JavaScript object or localStorage system to persist user preferences (e.g., selected destination, currency choice) across the pages.
* Web Animations API: Use native Element.animate() or unified CSS transitions for interface state changes.
* Intersection Observer API: Trigger scroll-driven animations as sections enter the viewport.
* Custom Event Bus: Use native CustomEvent to dispatch state changes between disconnected components.

------------------------------

## Page 1: Home (index.html) – The Engagement & Branding Layer
The primary goal of this page is to test the agent’s handling of asset layouts, modern scroll interactions, and performance-friendly vanilla animations.

* Global Navigation Bar (<nav>):
* Sticky Behavior: Fixed to the top of the viewport with a glassmorphism background (backdrop-filter: blur(10px)) that changes opacity after scrolling 50px.
   * Active States: Automatically detects the current URL path to append an .active class to the correct navigation link, visually highlighting it via a CSS variable-driven underline transition.
   * Responsive Menu: Collapses into a native custom hamburger button on screens < 768px. It must toggle aria attributes (aria-expanded="true/false") using JavaScript and use a smooth CSS slide-out panel.
* Hero Section (<header>):
* Parallax Effect: A layered starfield background where the background moves slower than the text elements upon scrolling, calculated efficiently inside a requestAnimationFrame loop to avoid layout thrashing.
   * Call to Action: A high-contrast "Explore Voyages" button that smoothly scrolls the user down to the destination highlights or redirects them to destinations.html.
* Dynamic Counter Section (<section id="metrics">):
* Intersection Observer Integration: Features at least three numerical stat counters (e.g., "1,200+ Voyagers", "4.9/5 Rating", "14 Destinations").
   * Counter Logic: Numbers must remain at 0 until the section enters the viewport, at which point a JavaScript loop smoothly counts up to the target integers over exactly 2 seconds.
* Interactive Testimonial Carousel:
* Structure: A horizontal flexible container holding a minimum of 3 card components.
   * Interactivity: Left/Right control buttons and a set of bottom dot indicators. The agent must implement a loop that updates the .active slide, shifting the container using a CSS transform (translateX) wrapper.

------------------------------
## Page 2: Destinations (destinations.html) – The Data & UI Filtering Layer
This page heavily evaluates the agent’s DOM manipulation skills, template literal handling, and ability to coordinate data layouts with user input natively.

* Destination Data Store (JS Array):
* The agent must instantiate an inline or imported array of at least 6 objects. Each object requires: id, name, category (e.g., "Orbit", "Luna", "Mars", "DeepSpace"), pricePerNight, durationDays, description, and imageURL. 
* Sidebar Filtering Controls (<aside>):
* Category Filter: A group of native <input type="checkbox"> elements or custom buttons representing the categories.
   * Price Range Slider: A native <input type="range"> with a dynamic <output> element displaying the live maximum price selected by the user.
   * Search Bar: A text input that filters destinations by matching titles or description keywords instantly on keyup/input events. [9] 
* Dynamic Results Grid (<main id="grid-container">):
* Layout: Built exclusively using display: grid with grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)) for built-in responsiveness.
   * Render Pipeline: JavaScript must clear and rebuild this grid on every filter change. If zero matches are found, it must inject an elegant semantic "No Results Found" error state message into the DOM.
* Detail Quick-View Modals (<dialog>):
* Native Element: Must use the modern HTML5 <dialog> element.
   * Dynamic Content Injection: Clicking a "View Details" button on any card reads its dataset ID, fetches the corresponding object from the JS array, and populates the modal template.
   * Modal Interactivity: JavaScript must trigger .showModal() and handle closing securely using the native close event, click-outside detection, and the Escape key.
   * Persistent State Link: Include a "Select Voyage" button inside the modal that saves the selected destination ID to localStorage.setItem('selectedVoyage', id) and routes the user directly to the booking form. 

------------------------------
## Page 3: Booking Engine (booking.html) – The State & Validation Layer
This is the ultimate stress-test for your OpenClaw agent's multi-step logic, input sanitation, math processing, and global state cross-referencing.

* Multi-Step Wizard Tracking:
* A progress indicator bar at the top visually charting 3 steps: 1. Voyage Options, 2. Passenger Details, 3. Summary & Receipt.
   * Visibility of the three individual <fieldset> elements must be controlled exclusively by toggling a hidden attribute or custom state classes via JavaScript "Next" and "Back" button event listeners.
* Step 1: Voyage Configuration:
* Pre-population: JavaScript must check localStorage.getItem('selectedVoyage'). If an ID is present, it must auto-select that destination in a dropdown menu and update the UI styling accordingly.
   * Cabin Class Selection: Radio elements mapping to tiered multipliers (e.g., Economy = 1.0x, Suite = 1.5x, Apex Royal = 3.0x).
* Step 2: Passenger Manifest & Custom Validation:
* Dynamic Inputs: Text boxes for First Name, Last Name, and an Email field.
   * Advanced Constraints: Space Passport Input field that enforces a strict custom regex structure (e.g., ^[A-Z]{2}-\d{6}$ like "UX-123456").
   * Real-Time Feedback: Use the HTML5 Constraint Validation API (input.setCustomValidity()) to display custom validation errors inline next to fields before form submission is ever attempted. 
* Step 3: Live Receipt & Math Engine:
* Sticky Sidebar Summary: A calculation panel that updates whenever any input changes across Step 1 and Step 2.
   * Pricing Formula: Must process base price × cabin multiplier × passenger count + fixed orbital tax.
   * Virtual Receipt Generation: Upon final step completion and form validation, the form hides, and a clean print-friendly receipt layout renders, generating a randomized confirmation token string via JavaScript (e.g., ATH-8392-XL).

------------------------------
## Global Design System Requirements (css/styles.css)
To prevent the agent from producing messy, disjointed style architectures, enforce these global CSS guidelines: 

/* Ensure your agent declares a centralized root configuration block exactly like this */
:root {
  --primary-glow: #00f2fe;
  --secondary-glow: #4facfe;
  --bg-dark-core: #0a0b10;
  --bg-card-glass: rgba(255, 255, 255, 0.03);
  --border-glass: rgba(255, 255, 255, 0.08);
  --text-primary: #f5f6fa;
  --text-muted: #8a8f9d;
  --font-family-base: 'Segoe UI', system-ui, sans-serif;
}


* Strict Utility Constraints: All component margins, colors, and layout paddings must inherit from these root variables or relative sizing (rem, em, vh/vw). No hardcoded hex values are permitted in downstream layout selectors.
* Global Reset: Use a standardized modern box-sizing reset (*, *::before, *::after { box-sizing: border-box; margin: 0; }) to guarantee container consistency across all three generated files.


