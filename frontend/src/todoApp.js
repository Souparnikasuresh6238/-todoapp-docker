import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedDueDate, setEditedDueDate] = useState('');
  const [taskError, setTaskError] = useState('');

  useEffect(() => {
    fetchTasks();
    const timer = window.setInterval(() => setCurrentTime(new Date()), 1000);

    return () => window.clearInterval(timer);
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tasks');
      setTasks(res.data);
    } catch (error) {
      setTaskError('Unable to load your tasks. Please try again.');
    }
  };

  const addTask = async (event) => {
    event.preventDefault();
    const taskTitle = title.trim();
    if (!taskTitle) return;

    try {
      const newTask = { title: taskTitle };
      if (dueDate) newTask.dueDate = dueDate;
      const res = await axios.post('http://localhost:5000/api/tasks', newTask);
      setTasks(currentTasks => [...currentTasks, res.data]);
      setTitle('');
      setDueDate('');
      setTaskError('');
    } catch (error) {
      setTaskError('Unable to add this task. Please try again.');
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/tasks/${id}`);
      setTasks(currentTasks => currentTasks.filter(task => task._id !== id));
      setTaskError('');
    } catch (error) {
      setTaskError('Unable to delete this task. Please try again.');
    }
  };

  const updateTask = async (id, changes) => {
    try {
      const res = await axios.put(`http://localhost:5000/api/tasks/${id}`, changes);
      setTasks(currentTasks => currentTasks.map(task => task._id === id ? res.data : task));
      setTaskError('');
      return true;
    } catch (error) {
      setTaskError('Unable to update this task. Please try again.');
      return false;
    }
  };

  const beginEditing = (task) => {
    setEditingTaskId(task._id);
    setEditedTitle(task.title);
    setEditedDueDate(task.dueDate ? String(task.dueDate).slice(0, 10) : '');
  };

  const saveEditedTask = async (event, id) => {
    event.preventDefault();
    const taskTitle = editedTitle.trim();
    if (!taskTitle) return;

    if (await updateTask(id, { title: taskTitle, dueDate: editedDueDate || null })) {
      setEditingTaskId(null);
      setEditedTitle('');
      setEditedDueDate('');
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#overview" aria-label="Todo home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M5 12.5 9.2 17 19 7" />
            </svg>
          </span>
          <span>todo</span>
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#overview">Overview</a>
          <a className="nav-link" href="#tasks">My tasks</a>
        </nav>

        <div className="workspace-label">
          <span className="workspace-avatar" aria-hidden="true">D</span>
          <span>My workspace</span>
          <time className="live-time" dateTime={currentTime.toISOString()}>
            {currentTime.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </time>
        </div>
      </header>

      <main className="dashboard" id="overview">
        <section className="welcome-section">
          <div className="welcome-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> YOUR PERSONAL WORKSPACE</p>
            <h1>My Todo List</h1>
            <p className="welcome-description">
              A little progress each day adds up to big results. Keep your next step in view.
            </p>
          </div>
          <div className="overview-card" aria-label={`${tasks.length} tasks in your list`}>
            <div className="overview-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M8 6.5h11M8 12h11M8 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" />
              </svg>
            </div>
            <div className="overview-stat">
              <span className="stat-label">ON YOUR LIST</span>
              <strong>{tasks.length}</strong>
              <span className="stat-caption">{tasks.length === 1 ? 'task to focus on' : 'tasks to focus on'}</span>
            </div>
            <div className="overview-accent" aria-hidden="true" />
          </div>
        </section>

        <section className="task-panel" id="tasks">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">STAY ON TRACK</p>
              <h2>Your tasks</h2>
            </div>
            <span className="task-count">{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</span>
          </div>

          <form className="task-entry" onSubmit={addTask}>
            <label className="sr-only" htmlFor="task-title">New task</label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
            />
            <label className="sr-only" htmlFor="task-due-date">Due date (optional)</label>
            <input
              id="task-due-date"
              className="task-date-input"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />
            <button className="add-button" type="submit">
              <span>Add task</span>
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10h12M10 4l6 6-6 6" />
              </svg>
            </button>
          </form>

          {taskError && <p className="task-error" role="alert">{taskError}</p>}

          {tasks.length > 0 ? (
            <ul className="task-list">
              {tasks.map((task, index) => (
                <li className={`task-row${task.completed ? ' completed' : ''}`} key={task._id}>
                  <input
                    className="task-checkbox"
                    type="checkbox"
                    checked={Boolean(task.completed)}
                    onChange={(event) => updateTask(task._id, { completed: event.target.checked })}
                    aria-label={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
                  />
                  <span className="task-marker" aria-hidden="true">
                    <span>{String(index + 1).padStart(2, '0')}</span>
                  </span>
                  {editingTaskId === task._id ? (
                    <form className="task-edit-form" onSubmit={(event) => saveEditedTask(event, task._id)}>
                      <label className="sr-only" htmlFor={`edit-task-${task._id}`}>Edit {task.title}</label>
                      <input
                        id={`edit-task-${task._id}`}
                        className="task-edit-input"
                        type="text"
                        value={editedTitle}
                        onChange={(event) => setEditedTitle(event.target.value)}
                        autoFocus
                      />
                      <label className="sr-only" htmlFor={`edit-date-${task._id}`}>Due date</label>
                      <input
                        id={`edit-date-${task._id}`}
                        className="task-date-input"
                        type="date"
                        value={editedDueDate}
                        onChange={(event) => setEditedDueDate(event.target.value)}
                      />
                      <button className="task-action-button" type="submit">Save</button>
                      <button
                        className="task-action-button"
                        type="button"
                        onClick={() => {
                          setEditingTaskId(null);
                          setEditedTitle('');
                          setEditedDueDate('');
                        }}
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <>
                      <span className="task-title">{task.title}</span>
                      {task.dueDate && (
                        <time className="task-due-date" dateTime={String(task.dueDate).slice(0, 10)}>
                          {new Date(`${String(task.dueDate).slice(0, 10)}T00:00:00`).toLocaleDateString(
                            undefined,
                            { month: 'short', day: 'numeric', year: 'numeric' }
                          )}
                        </time>
                      )}
                      <div className="task-actions">
                        <button
                          className="task-action-button"
                          onClick={() => beginEditing(task)}
                          type="button"
                          aria-label={`Edit ${task.title}`}
                          title="Edit task"
                        >
                          Edit
                        </button>
                        <button
                          className="delete-button"
                          onClick={() => deleteTask(task._id)}
                          type="button"
                          aria-label={`Delete ${task.title}`}
                          title="Delete task"
                        >
                          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                            <path d="M4.5 6h11M8 6V4.5h4V6m2.5 0-.6 9.5H6.1L5.5 6M8.2 9v4m3.6-4v4" />
                          </svg>
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none">
                  <path d="M10 16.5 14 20l8-8M16 3.5l3.1 2.2 3.8-.2 1.4 3.5 3.2 2-1 3.7 1 3.7-3.2 2-1.4 3.5-3.8-.2L16 28l-3.1-2.2-3.8.2-1.4-3.5-3.2-2 1-3.7-1-3.7 3.2-2 1.4-3.5 3.8.2L16 3.5Z" />
                </svg>
              </span>
              <h3>A fresh start</h3>
              <p>Add your first task above and turn your plans into progress.</p>
            </div>
          )}

          <div className="panel-footer">
            <span className="footer-sparkle" aria-hidden="true">✦</span>
            <span>Small steps, meaningful momentum.</span>
          </div>
        </section>

        <footer className="page-footer">
          <span>TODO <span className="footer-separator">/</span> YOUR DAY, WITH INTENTION</span>
          <span className="privacy-note"><span className="privacy-dot" /> Just for you</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
