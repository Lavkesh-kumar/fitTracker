const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Serve static frontend from client/public
app.use(express.static(path.join(__dirname, '..', 'client', 'public')));

// In-memory state
const GOALS = {
  loss: { id: 'loss', name: 'Weight Loss', calories: 1500 },
  maintain: { id: 'maintain', name: 'Maintenance', calories: 2000 },
  gain: { id: 'gain', name: 'Muscle Gain', calories: 2500 }
};

let state = {
  goal: GOALS.maintain,
  items: []
};

// Helper: baseline per 100g default values
const DEFAULT_PER_100 = { calories: 250, protein: 5, carbs: 30, fats: 10 };

function scalePerWeight(per100, weightGrams) {
  const factor = weightGrams / 100;
  return {
    calories: Math.round(per100.calories * factor),
    protein: +(per100.protein * factor).toFixed(1),
    carbs: +(per100.carbs * factor).toFixed(1),
    fats: +(per100.fats * factor).toFixed(1)
  };
}

function recalcTotals() {
  const totals = { calories: 0, protein: 0, carbs: 0, fats: 0 };
  state.items.forEach(it => {
    totals.calories += it.scaled.calories;
    totals.protein += it.scaled.protein;
    totals.carbs += it.scaled.carbs;
    totals.fats += it.scaled.fats;
  });
  totals.protein = +totals.protein.toFixed(1);
  totals.carbs = +totals.carbs.toFixed(1);
  totals.fats = +totals.fats.toFixed(1);
  return totals;
}

app.get('/api/state', (req, res) => {
  const totals = recalcTotals();
  const remaining = state.goal.calories - totals.calories;
  res.json({ items: state.items, totals, goal: state.goal, remaining, exceeded: totals.calories > state.goal.calories });
});

// Add an item. Body: { name, weight, per100? }
app.post('/api/items', (req, res) => {
  const { name, weight, per100 } = req.body;
  const w = Number(weight) || 0;
  const p100 = per100 || DEFAULT_PER_100;
  const scaled = scalePerWeight(p100, w);
  const item = { id: uuidv4(), name: name || 'Unnamed', weight: w, per100: p100, scaled, createdAt: Date.now() };
  state.items.unshift(item);
  const totals = recalcTotals();
  res.json({ item, totals, exceeded: totals.calories > state.goal.calories });
});

app.delete('/api/items/:id', (req, res) => {
  const id = req.params.id;
  const before = state.items.length;
  state.items = state.items.filter(i => i.id !== id);
  const after = state.items.length;
  const totals = recalcTotals();
  res.json({ deleted: before - after, totals, exceeded: totals.calories > state.goal.calories });
});

// Simulate image upload: returns mock detected food values (does not add to list)
app.post('/api/simulate-image', (req, res) => {
  const mocks = [
    { name: 'Grilled Chicken', per100: { calories: 165, protein: 31, carbs: 0, fats: 3.6 }, weight: 150 },
    { name: 'Rice (cooked)', per100: { calories: 130, protein: 2.4, carbs: 28, fats: 0.3 }, weight: 200 },
    { name: 'Avocado', per100: { calories: 160, protein: 2, carbs: 9, fats: 15 }, weight: 100 },
    { name: 'Cheeseburger', per100: { calories: 295, protein: 17, carbs: 30, fats: 13 }, weight: 180 }
  ];
  const pick = mocks[Math.floor(Math.random() * mocks.length)];
  const scaled = scalePerWeight(pick.per100, pick.weight);
  res.json({ name: pick.name, weight: pick.weight, per100: pick.per100, scaled });
});

// Change goal
app.post('/api/goal', (req, res) => {
  const { goal } = req.body;
  if (!GOALS[goal]) return res.status(400).json({ error: 'invalid goal' });
  state.goal = GOALS[goal];
  const totals = recalcTotals();
  res.json({ goal: state.goal, totals, exceeded: totals.calories > state.goal.calories });
});

const PORT = process.env.PORT || 3000;
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`FitTracker server running on http://localhost:${PORT}`));
