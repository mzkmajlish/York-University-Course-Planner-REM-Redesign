# York REM, redesigned

A redesign of REM, the system York University students use to enrol in courses. I built it because the real one makes you jump between pages to do one simple thing. This is an independent student project and is not affiliated with York University.

![Course enrolment screen](screenshot.png)

## What it does

- Loads 2,550 real York courses from 29 departments out of the open [Yoki](https://github.com/SSADC-at-york/Yoki) course dataset
- Search, plus filters for department, term, format, day, level and open seats
- Checks for time conflicts before you enrol, and warns you about prerequisites (you can override the warning)
- Waitlists that show your position
- A weekly timetable that fills in as you enrol, with an .ics export for Google or Apple Calendar
- Degree progress toward 120 credits
- Course ratings and reviews
- Pages for finances, a budget, scholarships, campus jobs and research positions
- Dark mode

Course codes, names, credits, descriptions and prerequisites are real. Instructors, meeting times, seat counts and prices are made up for the demo because the dataset doesn't have them.

## Running it

Download `index.html` and open it in your browser. With no database connected it runs in local mode and saves everything in your browser. Sign in with any name and a 7 to 10 digit number (the demo account is Jordan Smith, 219456782). There's no password and nothing is sent anywhere.

## Connecting a database

`supabase/schema.sql` creates the tables: students, enrollments, waitlist, course_ratings and announcements. Run it in the Supabase SQL editor, then put your project URL and anon key into `SB_URL` and `SB_KEY` near the top of the script in `index.html`. With Supabase connected, enrolments are saved across devices, and seat counts and announcements update live.

## Earlier version

`react-version/YorkREM.jsx` is the earlier React version of the same idea, a single component using Recharts and Lucide icons. The current version is plain JavaScript in one HTML file and runs without a build step.
