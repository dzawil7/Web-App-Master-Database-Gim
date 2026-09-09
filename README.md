#🎮 Indonesian Game Industry Database

A modern, web-based master directory for the Indonesian video game industry. This Single-Page Application (SPA) serves as a comprehensive database for video game products, development studios, and industry events, all managed through a highly accessible Google Sheets backend.

It features a built-in AI Assistant powered by Google's Gemini API, capable of answering natural language queries based strictly on the live database context.

✨ Key Features

-⚡ Live Data Sync: Fetches real-time data from a private Google Spreadsheet via a Google Apps Script middleman API.

-🗂️ Triple-Tab Interface: Seamlessly switch between Game Products, Game Studios, and auto-generated Events without page reloads.

-🔗 Smart Cross-Linking: Clicking a studio in the Games tab instantly filters the Studios tab, and viewing a studio's portfolio instantly filters the Games tab.

-🤖 AI Insight Assistant: An integrated chat modal using gemini-3-flash-preview. The entire database is compressed and injected into the AI's system prompt, allowing accurate, hallucination-free answers about the data.

-🔍 Client-Side Processing: Lightning-fast search, multi-parameter filtering, dynamic sorting, and pagination (50 items/page) handled entirely in the browser's memory.

-🎨 Glassmorphism UI: A beautiful, responsive, and modern interface built entirely with Tailwind CSS, featuring animated background blobs and custom scrollbars.

🛠️ Tech Stack

-Frontend: HTML5, Vanilla JavaScript (ES6+), Tailwind CSS (via CDN)

-Backend / Database: Google Sheets, Google Apps Script (REST API)

-AI Integration: Google Gemini API (gemini-3-flash-preview)

📂 Project Structure

The project uses a lightweight, modular structure for easy deployment on platforms like GitHub Pages, Vercel, or Netlify.

├── index.html       # Main HTML layout, UI components, and Tailwind styling
├── script.js        # Core logic, API fetching, sorting, filtering, and AI chat handlers
├── code.gs          # (Reference) Google Apps Script to be deployed on your Google Drive
└── README.md        # Project documentation


🚀 Setup & Installation

To run this project locally or deploy it yourself, follow these steps:

1. Database Setup (Google Sheets)

Create a new Google Spreadsheet with two main sheets: Games and Studios.

Ensure the first row of each sheet contains your exact headers (e.g., No, Game Title, Game Studio, Province, Events, etc.).

2. Backend API Setup (Google Apps Script)

In your Google Sheet, go to Extensions > Apps Script.

Copy and paste the contents of code.gs into the editor.

Click Deploy > New deployment.

Set "Select type" to Web app.

Set "Execute as" to Me.

Set "Who has access" to Anyone.

Deploy and copy the provided Web App URL.

3. Frontend Configuration

Clone this repository:

git clone https://github.com/yourusername/indonesian-game-database.git


Open script.js and locate the SCRIPT_URL variable at the top. Replace it with your Web App URL:

const SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL';


Locate the apiKey variable inside the fetchGeminiAPI function in script.js. Replace it with your Google AI Studio API key:

const apiKey = "YOUR_GEMINI_API_KEY";


4. Run the Application

Simply open index.html in any modern web browser, or use a local development server (like VS Code's Live Server extension). No Node.js or complex build steps required!

🔮 Future Roadmap

URL Deep Linking: Implement window.history.pushState to allow sharing direct links to specific searches or studio profiles.

Data Caching: Implement sessionStorage to reduce API calls on page refreshes.

Dark Mode: Add a system-wide dark theme toggle.

Image Support: Render game covers and studio logos directly from spreadsheet URLs.

📄 License

This project is open-source and available under the MIT License.
