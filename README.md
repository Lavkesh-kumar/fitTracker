# FitTracker — Calorie & Macro Dashboard

I built this as a daily food journal app to help track calories and macros in real time. It's a simple but effective prototype that keeps you honest about your calorie budget and warns you when you're about to overdo it.

The project's organized into two folders:
- `client` — the React frontend living in `client/public`
- `server` — Node + Express backend that handles the API and serves everything


What It Contains : 

**The Logging Panel** — Type in a food name and how many grams you're eating. There's also an "Image Upload (simulate)" button that auto-fills sample data so you can test it out fast.

**The Dashboard** — Big progress bar at the top shows your daily calorie budget. Below that, three smaller bars track Protein, Carbs, and Fats so you can see your macros at a glance.

**Live Feedback** — While you're under your limit, the progress bar stays a calm blue/green. But the second you log something that pushes you over? The bar turns red and a warning pops up: "Daily Budget Exceeded!". It's impossible to ignore.

**Daily History** — All your logged meals show up in a list below. Each one has a delete button so you can fix mistakes and watch the totals recalculate instantly.

How It Works Under the Hood

**Smart Nutrient Scaling** — built in a scaling algorithm that takes baseline values per 100g and automatically adjusts them for whatever portion size you're logging. Log 200g of chicken? It scales the protein and calories accordingly.

**Mock Image Upload** — The simulated image endpoint returns random food data (grilled chicken, rice, burgers, etc.) so you can quickly test logging without manually typing everything.

**Budget Tracking** — The server keeps all your logged items in memory and constantly recalculates your totals. It flags when you've exceeded your daily limit and the frontend picks that up to trigger the red warning.

Fitness Goals

At the top, you can switch between three goals: **Weight Loss** (1500 cal/day), **Maintenance** (2000 cal/day), or **Muscle Gain** (2500 cal/day). Pick your goal and the calorie target updates instantly. Your logged meals stay there—only the limit changes.

Visual Walkthrough

**Before Hitting Calorie Limit** — When You're Still Good

The progress bar has that nice blue/green gradient. Your macros are tracking perfectly. You can log meals without stress:

![Before Calorie Limit](client/assets/beforeLimit.png)

**After Hitting Calorie Limit** — When Reality Sets In

Boom—the progress bar goes crimson red. A modal slaps you with "Daily Budget Exceeded!" and your summary card also turns red so you know you've gone over:

![After Calorie Limit](client/assets/afterLimit.png)

Run locally (Windows)

1) Install server dependencies and start the backend (serves the frontend automatically):

```powershell
cd d:\projects\FitTracker\server
npm install
npm start
```

2) Open http://localhost:3000 in your browser.

3) Start using it:
   - **Pick Your Goal** — At the top, you'll see three buttons: Weight Loss, Maintenance, Muscle Gain. Click one to set your daily calorie target.
   - **Log Food** — Type a food name (e.g., "Grilled Chicken") and the weight in grams (e.g., "200"). Hit the "Log" button to add it. Or click "Image Upload (simulate)" to auto-fill sample data.
   - **Watch Your Macros** — The big progress bar at the top shows your daily calorie budget. The three bars below track Protein, Carbs, and Fats. They update instantly as you log.
   - **Delete Items** — In the "Daily History" list below, each logged meal has a trash can icon. Click it to remove that item and watch all totals recalculate right away.
   - **Budget Warning** — If you go over your calorie limit, the main bar turns red and a modal pops up saying "Daily Budget Exceeded!". Your meals stay logged, just highlighted in red so you know you went over.
