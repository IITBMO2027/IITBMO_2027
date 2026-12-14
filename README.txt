IITBMO 2027 Website

TECH STACK:
- Frontend: HTML, CSS and vanilla JavaScript
- Announcements database/API: Supabase (PostgreSQL and Supabase JavaScript client)
- Local preview server: Python http.server
- Artwork: custom SVG
- Fonts: Google Fonts

RUN LOCALLY:
1. Open this folder in VS Code.
2. In the terminal, run: python -m http.server 5500
3. Visit http://127.0.0.1:5500/

PROJECT FILES:
- index.html, styles.css, script.js – public website
- admin.html, admin.css, admin.js – OC announcements interface
- supabase_setup.sql – database schema and announcement operations
- assets/ – syllabus, previous-year papers and SVG artwork

The website does not process registrations; the registration button links to the external portal.

website deployment test