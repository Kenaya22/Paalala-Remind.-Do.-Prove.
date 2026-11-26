# Paalala — Remind. Do. Prove.

**Paalala** is a reminder buddy that doesn't just remind you — it checks that you really did it.
A free web app by **K & A Studios** that installs on phones like a normal app and works offline.

## What it does

- **Tasks with proof.** For each task, choose how you'll prove it's done:
  | Proof | Example | How it's checked |
  | --- | --- | --- |
  | Photo | "Wash the dishes" → photo of the sink | Picture recognition on your phone checks the photo matches (dishes, books, food, gym, laundry, plants, pets…) |
  | Before & after | "Clean my room" | Same place in both photos, and something changed |
  | Photo of written work | "Finish homework" | Reads the words in the photo (looks for the subject or your keywords) |
  | Location | "Go to the gym" | GPS shows you're at the saved place |
  | Focus timer | "Study 30 minutes" | Counts only while Paalala is open |
  | Checklist | "Pack my bag: ID, charger…" | Every item ticked |
  | Tick only | Small tasks | — |
  An old photo can't be reused as proof. If a proof doesn't match, you can try again or save it as **not verified**.
- **Alarms** ring at the task time, then ask **"Tapos na? Did you finish?"** again until there's proof. **Strict mode** keeps ringing until you send proof.
- **Quiet hours for school or work**: only a buzz and a pop-up, no sound. Important tasks buzz harder.
- **Night check-in** at bedtime: what's proven, not verified, or not done; move unfinished tasks to tomorrow; daily streak.
- **Calendar** for birthdays, anniversaries, exams and appointments (reminders 7 days, 1 day and on the day) plus Philippine holidays.
- Repeating tasks (daily, weekdays, weekly, monthly), heads-up reminders, quick-add templates, backup and restore.

- **Smart typing**: write a task like a text — “hugas pinggan 7pm araw-araw”, “study 45 min bukas 8pm”, “pack bag: ID, charger, payong 9pm” — and Paalala fills in the time, day, repeat and proof.
- **Template packs**: Student, Working, Household and Health starter sets.
- **Exam → study plan**: add an exam and Paalala creates focus-timer study sessions on the days before.
- **Fair proof**: “new photo only” refuses old gallery photos, hints for dark or blurry photos, a time stamp on every proof photo, “Almost!” for nearly-finished checklists, and **Teach Paalala** when it doesn't recognize a correct photo.
- **Notifications** with **Prove it** and **Snooze** buttons; after a few snoozes it offers to move the task instead.
- **Progress**: points and levels (Baguhan → Alamat), 12 badges, weekly report with tips, habit grids, dark mode and accent themes you unlock by leveling up.
- **Lolo Tanda**, the built-in helper who “knows everything”: answers questions about the app and your tasks in English or Filipino, and adds tasks when you say “paalalahanan mo ako…”. A how-to guide is on the Help screen.
- **Filipino / English**, calendar export (.ics for Google Calendar) and a printable monthly report (save as PDF).

Everything is saved **on the phone only** — no account, no server, free.

## Good to know

- **Proof checking runs on the phone**, using free open-source tools ([TensorFlow.js MobileNet](https://github.com/tensorflow/tfjs-models) and [Tesseract.js](https://github.com/naptha/tesseract.js)). They download the first time you check a photo (needs internet once), then they're saved for offline use. They recognize common objects and printed or neat handwriting; they can be wrong sometimes, so you can always save a proof as "not verified".
- **Alarms** work while Paalala is open or in the background. A web app can't ring after the phone has fully closed it — for that, notifications are shown when possible, and the night check-in and "Missed" list catch anything you missed. Install the app and allow notifications for the best results.

## Files

```
index.html            app shell, icons, launch screens (loading → K & A Studios)
css/app.css           all styles
js/core.js            helpers, storage (localStorage + IndexedDB for photos), sheets, router
js/data.js            settings, tasks, repeat rules, results, events, PH holidays, backup
js/proof.js           proof checking (photo, before/after, text, location, timer, checklist)
js/alarm.js           alarms, sounds, quiet hours, follow-ups, night check-in, event reminders
js/views.js           screens: welcome, today, add/edit, task & proof, calendar, check-in, settings, about
js/progress.js        points, levels, badges, weekly report, habits, themes
js/extras.js          Filipino/English, smart typing, packs, exam study plans, .ics export, monthly report
js/main.js            startup, routes, install, offline
sw.js                 offline cache (bump VERSION after changes)
manifest.webmanifest  install settings
icons/                app icons, logo.svg, ka-logo.svg
```

## Run locally

```
python3 -m http.server 8080
# open http://localhost:8080
```

## Publish free on GitHub Pages

On GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / root**. Every push to `main` goes live in about a minute.

© K & A Studios
