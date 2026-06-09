import { Task, DailyTasks } from '../types/Task';

const STORAGE_KEY = 'taskmanager_tasks';

export const loadTasks = (): DailyTasks => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

export const saveTasks = (tasks: DailyTasks): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Failed to save tasks:', error);
  }
};

export const addTask = (tasks: DailyTasks, date: string, taskName: string): DailyTasks => {
  const newTask: Task = {
    id: `${date}-${Date.now()}`,
    name: taskName,
    date,
    completed: false,
  };
  
  if (!tasks[date]) {
    tasks[date] = [];
  }
  
  tasks[date].push(newTask);
  saveTasks(tasks);
  return { ...tasks };
};

export const toggleTask = (tasks: DailyTasks, date: string, taskId: string): DailyTasks => {
  if (tasks[date]) {
    const task = tasks[date].find(t => t.id === taskId);
    if (task) {
      task.completed = !task.completed;
      saveTasks(tasks);
    }
  }
  return { ...tasks };
};

export const deleteTask = (tasks: DailyTasks, date: string, taskId: string): DailyTasks => {
  if (tasks[date]) {
    tasks[date] = tasks[date].filter(t => t.id !== taskId);
    if (tasks[date].length === 0) {
      delete tasks[date];
    }
    saveTasks(tasks);
  }
  return { ...tasks };
};
