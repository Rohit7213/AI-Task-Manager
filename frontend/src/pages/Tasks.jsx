import { useState, useEffect } from 'react';

export default function Tasks() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'Medium', project_id: '', assignee_id: '' });
  const [aiLoading, setAiLoading] = useState(false);

  const token = localStorage.getItem('token');
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };

  const fetchData = async () => {
    try {
      const [projRes, taskRes, userRes] = await Promise.all([
        fetch('http://localhost:8000/projects', { headers }),
        fetch('http://localhost:8000/tasks', { headers }),
        fetch('http://localhost:8000/users', { headers })
      ]);
      
      if (projRes.status === 401 || taskRes.status === 401 || userRes.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
        return;
      }

      setProjects(await projRes.json() || []);
      setTasks(await taskRes.json() || []);
      setUsers(await userRes.json() || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    await fetch('http://localhost:8000/projects', {
      method: 'POST',
      headers,
      body: JSON.stringify({ name: newProjectName })
    });
    setNewProjectName('');
    setShowProjectForm(false);
    fetchData();
  };

  const handleAIEnhance = async () => {
    if (!newTask.description) return alert("Please enter a description first.");
    setAiLoading(true);
    try {
      const res = await fetch('http://localhost:8000/ai-task', {
        method: 'POST',
        headers,
        body: JSON.stringify({ description: newTask.description })
      });
      const data = await res.json();
      setNewTask({ ...newTask, title: data.title, priority: data.priority, description: data.description });
    } catch (err) {
      console.error(err);
    }
    setAiLoading(false);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.project_id) return alert("Please select a project.");
    const payload = { ...newTask };
    if (!payload.assignee_id) delete payload.assignee_id;
    
    await fetch('http://localhost:8000/tasks', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });
    setNewTask({ title: '', description: '', priority: 'Medium', project_id: newTask.project_id, assignee_id: '' });
    fetchData();
  };

  const toggleTaskStatus = async (task) => {
    const newStatus = task.status === 'pending' ? 'done' : 'pending';
    await fetch(`http://localhost:8000/tasks/${task.id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ status: newStatus })
    });
    fetchData();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1>Tasks</h1>
        <button className="btn btn-secondary" onClick={() => setShowProjectForm(!showProjectForm)}>
          {showProjectForm ? 'Cancel' : 'New Project'}
        </button>
      </div>

      {showProjectForm && (
        <div className="card mb-8">
          <form onSubmit={handleCreateProject} className="flex gap-4 items-end">
            <div className="form-group mb-0 flex-1">
              <label className="form-label">Project Name</label>
              <input type="text" className="form-input" value={newProjectName} onChange={e => setNewProjectName(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary">Create Project</button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-3" style={{gridTemplateColumns: '1fr 2fr'}}>
        <div>
          <div className="card">
            <h3 className="mb-4">Create Task</h3>
            <form onSubmit={handleCreateTask}>
              <div className="form-group">
                <label className="form-label">Project</label>
                <select className="form-input" value={newTask.project_id} onChange={e => setNewTask({...newTask, project_id: e.target.value})} required disabled={projects.length === 0}>
                  {projects.length === 0 ? (
                    <option value="">⚠️ Create a project first</option>
                  ) : (
                    <option value="">Select Project</option>
                  )}
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Raw Description (Use AI to enhance)</label>
                <textarea 
                  className="form-input" 
                  rows="3" 
                  value={newTask.description} 
                  onChange={e => setNewTask({...newTask, description: e.target.value})}
                  placeholder="e.g. fix the bug in login asap"
                ></textarea>
                <button type="button" className="btn btn-secondary btn-sm mt-2" style={{width: '100%', background: 'linear-gradient(to right, #4f46e5, #9333ea)', color: 'white'}} onClick={handleAIEnhance} disabled={aiLoading}>
                  {aiLoading ? 'Enhancing...' : '✨ AI Enhance Task'}
                </button>
              </div>

              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input type="text" className="form-input" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} required />
              </div>

              <div className="form-group flex gap-4">
                <div style={{flex: 1}}>
                  <label className="form-label">Priority</label>
                  <select className="form-input" value={newTask.priority} onChange={e => setNewTask({...newTask, priority: e.target.value})}>
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
                <div style={{flex: 1}}>
                  <label className="form-label">Assignee</label>
                  <select className="form-input" value={newTask.assignee_id} onChange={e => setNewTask({...newTask, assignee_id: e.target.value})}>
                    <option value="">Self (Default)</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-primary mt-4" style={{width: '100%'}}>Save Task</button>
            </form>
          </div>
        </div>

        <div>
          <div className="card" style={{height: '100%'}}>
            <h3 className="mb-4">Task List</h3>
            {tasks.length === 0 ? <p style={{color: 'var(--text-muted)'}}>No tasks found.</p> : (
              <div className="grid gap-4">
                {tasks.map(task => {
                  const proj = projects.find(p => p.id === task.project_id);
                  const isDone = task.status === 'done';
                  return (
                    <div key={task.id} className="card" style={{padding: '1rem', background: 'var(--bg-color)'}}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-4">
                          <input 
                            type="checkbox" 
                            checked={isDone} 
                            onChange={() => toggleTaskStatus(task)}
                            style={{width: '1.25rem', height: '1.25rem', cursor: 'pointer'}}
                          />
                          <div>
                            <h4 style={{textDecoration: isDone ? 'line-through' : 'none', color: isDone ? 'var(--text-muted)' : 'inherit'}}>{task.title}</h4>
                            <div style={{fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem'}}>
                              Project: {proj?.name || 'Unknown'} | Priority: <span className={task.priority === 'High' ? 'badge badge-high' : ''}>{task.priority}</span>
                            </div>
                          </div>
                        </div>
                        <span className={`badge badge-${task.status}`}>{task.status}</span>
                      </div>
                      {task.description && (
                        <p style={{fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.5rem', paddingLeft: '2.25rem'}}>
                          {task.description}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
