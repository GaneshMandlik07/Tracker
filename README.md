# Daily Tracker and CareerTrack

A three-page productivity app that helps me plan my day, organise my week and track job applications. Built with plain HTML, CSS and JavaScript, with no frameworks or backend.

**Live demo:** https://YOUR-USERNAME.github.io/daily-tracker/main.html

## Pages

| Page | What it does |
|------|--------------|
| **Today** (`main.html`) | Tasks with category, priority and due date. Top 3 priorities, daily habits, quick notes, social media time limit, progress bar and day streak. |
| **Weekly Tasks** (`week.html`) | Half-hour timetable from 6 AM to 11 PM with today and current-time highlighting. Week navigation, weekly goals and study-hour targets. |
| **Job Tracker** (`job.html`) | Add, edit and delete applications. Status tracking, live stats for applications, interviews, offers and rejections, and an application log. |

## Features

- Light and dark theme with a toggle
- All data saved in the browser with localStorage, so no account or server is needed
- Animations: staggered card entrance, cursor glow, count-up stats, confetti on milestones
- Responsive layout for mobile and desktop
- Accessible: semantic HTML, ARIA labels, keyboard focus styles and `prefers-reduced-motion` support

## Tech

HTML5, CSS3 (custom properties, grid, flexbox, `color-mix`), vanilla JavaScript (ES6+, event delegation, localStorage, Canvas)

## Run locally

1. Download or clone the repo
2. Open `main.html` in a browser

## Project structure

```
├── main.html    # Today dashboard
├── week.html    # Weekly planner
├── job.html     # Job application tracker
├── style.css    # Shared styles and themes
└── script.js    # Shared logic for all pages
```

## Screenshots

_Add screenshots of the three pages here._

## Author

**Ganesh Mandlik**: Computer Science graduate, aspiring frontend/full-stack developer