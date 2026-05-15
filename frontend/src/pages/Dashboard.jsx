import { useState, useEffect } from 'react';

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    fetch('http://localhost:8000/tasks', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => {
        if (res.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return res.json();
      })
      .then(data => setTasks(Array.isArray(data) ? data : []))
      .catch(err => console.error(err));
  }, []);

  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'done').length;
  const pending = tasks.filter(t => t.status === 'pending').length;

  return (
    <div>
      <h1 className="mb-8">Dashboard</h1>
      <div className="grid grid-cols-3">
        <div className="card stat-card">
          <h3>Total Tasks</h3>
          <div className="stat-value">{total}</div>
        </div>
        <div className="card stat-card">
          <h3>Pending</h3>
          <div className="stat-value">{pending}</div>
        </div>
        <div className="card stat-card">
          <h3>Completed</h3>
          <div className="stat-value">{completed}</div>
        </div>
      </div>
      
      <div className="card mt-8">
        <h3 className="mb-4">Recent Tasks</h3>
        {tasks.slice(-5).reverse().map(task => (
          <div key={task.id} className="flex justify-between items-center mb-4 pb-4" style={{borderBottom: '1px solid var(--border)'}}>
            <div>
              <div style={{fontWeight: 500}}>{task.title}</div>
              <div style={{fontSize: '0.875rem', color: 'var(--text-muted)'}}>{task.priority} Priority</div>
            </div>
            <span className={`badge badge-${task.status}`}>{task.status}</span>
          </div>
        ))}
        {tasks.length === 0 && <p style={{color: 'var(--text-muted)'}}>No tasks yet. Go to Tasks page to create one.</p>}
      </div>
    </div>
  );
}
