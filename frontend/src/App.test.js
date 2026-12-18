import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import App from './App';

jest.mock('axios');

test('shows the task workspace and tasks returned by the API', async () => {
  axios.get.mockResolvedValue({
    data: [{ _id: 'task-1', title: 'Review project brief' }],
  });

  render(<App />);

  expect(screen.getByRole('heading', { name: /my todo list/i })).toBeInTheDocument();
  expect(await screen.findByText('Review project brief')).toBeInTheDocument();
  expect(screen.getByText('1 task')).toBeInTheDocument();
});

test('adds tasks with Enter and supports completing, editing, and deleting them', async () => {
  const task = { _id: 'task-1', title: 'Review project brief', completed: false };
  axios.get.mockResolvedValue({ data: [task] });
  axios.post.mockResolvedValue({
    data: { _id: 'task-2', title: 'Prepare notes', completed: false, dueDate: '2026-12-20T00:00:00.000Z' },
  });
  axios.put.mockImplementation((url, changes) => Promise.resolve({
    data: { ...task, ...changes },
  }));
  axios.delete.mockResolvedValue({ data: { message: 'Task deleted' } });

  render(<App />);

  const newTaskInput = await screen.findByLabelText('New task');
  fireEvent.change(screen.getByLabelText('Due date (optional)'), {
    target: { value: '2026-12-20' },
  });
  await userEvent.type(newTaskInput, 'Prepare notes{enter}');
  expect(await screen.findByText('Prepare notes')).toBeInTheDocument();
  expect(axios.post).toHaveBeenCalledWith(
    'http://localhost:5000/api/tasks',
    { title: 'Prepare notes', dueDate: '2026-12-20' }
  );

  fireEvent.click(screen.getByRole('checkbox', { name: 'Mark Review project brief as complete' }));
  await waitFor(() => expect(axios.put).toHaveBeenCalledWith(
    'http://localhost:5000/api/tasks/task-1',
    { completed: true }
  ));

  fireEvent.click(screen.getByRole('button', { name: 'Edit Review project brief' }));
  const editInput = screen.getByRole('textbox', { name: 'Edit Review project brief' });
  fireEvent.change(editInput, { target: { value: 'Review final brief' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  await waitFor(() => expect(screen.getByText('Review final brief')).toBeInTheDocument());

  fireEvent.click(screen.getByRole('button', { name: 'Delete Review final brief' }));
  await waitFor(() => expect(screen.queryByText('Review final brief')).not.toBeInTheDocument());
});

test('Pomodoro timer starts, pauses, and resets', () => {
  axios.get.mockResolvedValue({ data: [] });
  jest.useFakeTimers();
  const { unmount } = render(<App />);

  try {
    expect(screen.getByText('25:00')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    act(() => jest.advanceTimersByTime(1000));
    expect(screen.getByText('24:59')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    act(() => jest.advanceTimersByTime(5000));
    expect(screen.getByText('24:59')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('25:00')).toBeInTheDocument();
  } finally {
    unmount();
    jest.useRealTimers();
  }
});
