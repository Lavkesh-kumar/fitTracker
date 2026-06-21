const e = React.createElement;
const { useState, useEffect } = React;

function App() {
  const [state, setState] = useState({ items: [], totals: { calories: 0, protein: 0, carbs: 0, fats: 0 }, goal: { calories: 2000 }, remaining: 2000, exceeded:false });
  const [name, setName] = useState('');
  const [weight, setWeight] = useState(100);
  const [showWarn, setShowWarn] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState('maintain');

  const fetchState = async () => {
    const res = await fetch('/api/state');
    const j = await res.json();
    setState(j);
    setSelectedGoal(j.goal.id);
  };

  useEffect(() => { fetchState(); }, []);

  const addItem = async () => {
    const res = await fetch('/api/items', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, weight }) });
    const j = await res.json();
    await fetchState();
    if (j.exceeded) setShowWarn(true);
    setName('');
    setWeight(100);
  };

  const simulateImage = async () => {
    const res = await fetch('/api/simulate-image', { method: 'POST' });
    const j = await res.json();
    setName(j.name);
    setWeight(j.weight);
  };

  const deleteItem = async (id) => {
    await fetch('/api/items/' + id, { method: 'DELETE' });
    await fetchState();
  };

  const changeGoal = async (goal) => {
    setSelectedGoal(goal);
    await fetch('/api/goal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ goal }) });
    await fetchState();
    setShowWarn(false);
  };

  const percent = Math.min(100, Math.round((state.totals.calories / state.goal.calories) * 100));
  const color = state.totals.calories > state.goal.calories ? 'red' : 'fill';

  return e('div', { className: 'container' },
    e('div', { className: 'header' },
      e('div', { className: 'title' }, 'FitTracker — Calorie & Macro Dashboard'),
      e('div', { className: 'goal-toggle' },
        e('button', { className: selectedGoal === 'loss' ? 'active' : '', onClick: () => changeGoal('loss') }, 'Weight Loss'),
        e('button', { className: selectedGoal === 'maintain' ? 'active' : '', onClick: () => changeGoal('maintain') }, 'Maintenance'),
        e('button', { className: selectedGoal === 'gain' ? 'active' : '', onClick: () => changeGoal('gain') }, 'Muscle Gain')
      )
    ),

    e('div', { className: 'top-dashboard' },
      e('div', { className: 'card' },
        e('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: 8 } },
          e('div', null, 'Daily Calorie Budget'),
          e('div', null, `${state.totals.calories} / ${state.goal.calories} kcal`)
        ),
        e('div', { className: 'bar' },
          e('div', { className: 'fill', style: { width: percent + '%' , background: state.totals.calories > state.goal.calories ? 'linear-gradient(90deg,#ef4444,#dc2626)' : undefined } })
        )
      ),

      e('div', { className: 'macro-row' },
        ['Protein','Carbs','Fats'].map((m, i) => {
          const val = i===0? state.totals.protein : i===1? state.totals.carbs : state.totals.fats;
          const pct = Math.min(100, Math.round((i===0? val*4 : i===1? val*4 : val*9) / state.goal.calories * 100));
          return e('div', { key: m, className: 'macro card' },
            e('div', { className: 'label' }, e('div', null, m), e('div', null, `${val}`)),
            e('div', { className: 'bar' }, e('div', { className: 'fill', style: { width: pct + '%', height: 14, background: '#7dd3fc' } }))
          );
        })
      )
    ),

    e('div', { className: 'grid' },
      e('div', { className: 'left' },
        e('div', { className: 'card' },
          e('div', { className: 'form-row' },
            e('input', { type: 'text', placeholder: 'Food name', value: name, onChange: (ev) => setName(ev.target.value) }),
            e('input', { type: 'number', min: 0, value: weight, onChange: (ev) => setWeight(Number(ev.target.value)) }),
            e('button', { className: 'btn', onClick: addItem }, 'Log')
          ),
          e('div', { style: { marginTop: 10 } },
            e('div', { className: 'upload', onClick: simulateImage }, 'Image Upload (simulate)')
          )
        ),

        e('div', { className: 'card' },
          e('div', { style: { fontWeight: 700, marginBottom: 8 } }, 'Daily History'),
          e('div', { className: 'history' },
            state.items.map(it => e('div', { key: it.id, className: 'item' },
              e('div', null, e('div', { style: { fontWeight: 600 } }, it.name), e('div', { className: 'meta' }, `${it.weight}g • ${it.scaled.calories} kcal • P ${it.scaled.protein} C ${it.scaled.carbs} F ${it.scaled.fats}`)),
              e('div', null, e('button', { className: 'trash', onClick: () => deleteItem(it.id) }, '🗑'))
            ))
          )
        )
      ),

      e('div', null,
        e('div', { className: 'card' },
          e('div', { style: { fontWeight: 700, marginBottom: 8 } }, 'Summary'),
          e('div', null, `Remaining: ${state.goal.calories - state.totals.calories} kcal`),
          e('div', { style: { marginTop: 6, color: state.totals.calories > state.goal.calories ? '#ffb4b4' : '#9ee7c2' } }, state.totals.calories > state.goal.calories ? 'Daily Budget Exceeded!' : 'Within Budget')
        )
      )
    ),

    showWarn && e('div', { className: 'warning-modal', onClick: () => setShowWarn(false) },
      e('div', { className: 'modal' }, e('h3', null, 'Daily Budget Exceeded!'), e('p', null, 'You have exceeded your daily calorie target.'))
    )
  );
}

const domRoot = document.getElementById('root');
ReactDOM.createRoot(domRoot).render(React.createElement(App));
