export interface Task {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD format
  completed: boolean;
}

export interface DailyTasks {
  [date: string]: Task[];
}
