import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

function App() {
  const [data, setData] = useState({ source: '', items: [] });
  const [name, setName] = useState('');

  const load = () => fetch('/api/items').then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const add = async (event) => {
    event.preventDefault();
    await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    setName('');
    load();
  };

  return (
    <main>
      <h1>Items</h1>
      <form onSubmit={add}>
        <input aria-label="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
        <button type="submit">Add</button>
      </form>
      <p>Source: {data.source}</p>
      <ul>{data.items.map((item, i) => <li key={i}>{item.name}</li>)}</ul>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
