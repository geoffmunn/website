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
## 2. Core Technical Requirements (Testing the Agent's Capabilities)## Modern CSS Features to Test

* CSS Custom Properties: Define a strict color palette (--space-black: #0B0C10, --neon-cyan: #45A29E, --starlight: #F5F7FA) and scale system for instant global theme testing.
* CSS Grid & Flexbox: Layouts must be 100% responsive without absolute positioning hacks.
* Glassmorphism: Use backdrop-filter: blur() and transparent borders for a futuristic premium UI.
* Container Queries & @support: Test if the agent safely degrades features for unsupported views.

## Vanilla JavaScript Features to Test

* Global State Management: Implement a simple JavaScript object or localStorage system to persist user preferences (e.g., selected destination, currency choice) across the pages.
* Web Animations API: Use native Element.animate() or unified CSS transitions for interface state changes.
* Intersection Observer API: Trigger scroll-driven animations as sections enter the viewport.
* Custom Event Bus: Use native CustomEvent to dispatch state changes between disconnected components. [4] 

------------------------------
## 3. Detailed Page Specifications## Page 1: Home (index.html)

* Hero Canvas: A striking hero section featuring a simulated CSS parallax starry background.
* Quick Stats Component: A metrics section showcasing trip statistics, using the Intersection Observer to animate numerical counters from 0 to their final values when scrolled into view.
* Testimonial Carousel: A pure CSS/JS slider with smooth touch-swipe indicators and auto-rotation. [5] 

## Page 2: Destinations (destinations.html)

* Dynamic Search & Filter: A sidebar filtering destinations by category (e.g., Orbit, Moon, Mars, Deep Space) and cost. JavaScript must instantly filter card grids natively without page reloads.
* Interactive Modals: Clicking a destination card opens a detailed viewport using HTML5 <dialog> elements, dynamically populated with specific trip information using JavaScript template literals.

## Page 3: Booking Engine (booking.html)

* Multi-Step Form Layout: A 3-step wizard workflow (Step 1: Select Flight & Date, Step 2: Passenger Manifest, Step 3: Virtual Receipt).
* Native Form Validation: Advanced regex validation via HTML5 attributes (pattern), backed by JavaScript custom messaging using setCustomValidity().
* Dynamic Cost Calculator: A live-updating pricing panel that recalculates prices, taxes, and orbital launch fees in real-time as users modify manifest details or cabin tiers. [6] 

