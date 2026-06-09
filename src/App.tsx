import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Plus, Trash2, Calendar } from 'lucide-react'
import './App.css'
import { Task, DailyTasks } from './types/Task'
import { loadTasks, addTask, toggleTask, deleteTask } from './utils/storage'
import { format, addDays, parseISO, eachDayOfInterval, startOfWeek } from 'date-fns'

type AddMode = 'single' | 'range'

function App() {
  const [tasks, setTasks] = useState<DailyTasks>({})
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [newTaskName, setNewTaskName] = useState('')
  const [addMode, setAddMode] = useState<AddMode>('single')
  const [rangeStartDate, setRangeStartDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [rangeEndDate, setRangeEndDate] = useState(format(addDays(new Date(), 7), 'yyyy-MM-dd'))
  const [weekStartDate, setWeekStartDate] = useState(format(startOfWeek(new Date()), 'yyyy-MM-dd'))

  // Load tasks from localStorage on mount
  useEffect(() => {
    setTasks(loadTasks())
  }, [])

  // Auto-update dates when app is opened/focused
  useEffect(() => {
    const updateDates = () => {
      const currentDate = format(new Date(), 'yyyy-MM-dd')
      const currentWeekStart = format(startOfWeek(new Date()), 'yyyy-MM-dd')
      
      if (currentDate !== selectedDate) {
        setSelectedDate(currentDate)
      }
      
      if (currentWeekStart !== weekStartDate) {
        setWeekStartDate(currentWeekStart)
      }
    }

    // Check when app comes back into focus (works on mobile too)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        updateDates()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [selectedDate, weekStartDate])

  // Get this week's dates (Sunday to Saturday)
  const getWeekDates = (startDate: string) => {
    const start = parseISO(startDate)
    const weekStart = startOfWeek(start)
    const dates = []
    for (let i = 0; i < 7; i++) {
      const date = addDays(weekStart, i)
      dates.push(format(date, 'yyyy-MM-dd'))
    }
    return dates
  }

  const weekDates = getWeekDates(weekStartDate)

  const handleAddTask = (date: string) => {
    if (newTaskName.trim()) {
      const updatedTasks = addTask(tasks, date, newTaskName)
      setTasks(updatedTasks)
      setNewTaskName('')
    }
  }

  const handleAddTaskToRange = () => {
    if (!newTaskName.trim()) return

    const startDate = parseISO(rangeStartDate)
    const endDate = parseISO(rangeEndDate)
    
    if (startDate > endDate) {
      alert('Start date must be before or equal to end date')
      return
    }

    const datesInRange = eachDayOfInterval({ start: startDate, end: endDate })
    let updatedTasks = { ...tasks }

    datesInRange.forEach((date) => {
      const dateStr = format(date, 'yyyy-MM-dd')
      updatedTasks = addTask(updatedTasks, dateStr, newTaskName)
    })

    setTasks(updatedTasks)
    setNewTaskName('')
  }

  const handleToggleTask = (date: string, taskId: string) => {
    const updatedTasks = toggleTask(tasks, date, taskId)
    setTasks(updatedTasks)
  }

  const handleDeleteTask = (date: string, taskId: string) => {
    const updatedTasks = deleteTask(tasks, date, taskId)
    setTasks(updatedTasks)
  }

  const todayTasks = tasks[selectedDate] || []
  const selectedDateObj = parseISO(selectedDate)
  const formattedDate = format(selectedDateObj, 'EEEE, MMMM d, yyyy')

  const handleNavigateWeek = (direction: 'prev' | 'next') => {
    const currentWeekStart = parseISO(weekStartDate)
    const newWeekStart = addDays(currentWeekStart, direction === 'next' ? 7 : -7)
    setWeekStartDate(format(newWeekStart, 'yyyy-MM-dd'))
  }

  const getDayName = (dateStr: string) => {
    const dateObj = parseISO(dateStr)
    return format(dateObj, 'EEE')
  }

  const getDateNum = (dateStr: string) => {
    const dateObj = parseISO(dateStr)
    return format(dateObj, 'd')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* SESSION 1: Task Master Header */}
        <div className="animate-fade-in">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 shadow-2xl backdrop-blur-md border border-purple-500/20">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-5xl font-black text-white mb-2 tracking-tight">Task Master</h1>
                <p className="text-purple-100 text-lg font-medium">Organize, achieve, and celebrate your goals</p>
              </div>
              <div className="hidden sm:block text-6xl opacity-20">✓</div>
            </div>
          </div>
        </div>

        {/* SESSION 2: Today's Progress + Task Completion + Adding Tasks */}
        <div className="animate-fade-in">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 shadow-2xl border border-white/20">
            {/* Today's Progress Section */}
            {todayTasks.length > 0 && (
              <div className="mb-8 pb-8 border-b border-white/10">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 gap-6">
                  <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl p-4 border border-blue-400/30">
                    <div className="text-sm text-gray-300 font-semibold mb-2">📅 Today</div>
                    <div className="text-3xl font-black text-white">{formattedDate.split(',')[0]}</div>
                    <div className="text-xs text-gray-400 mt-1">{format(selectedDateObj, 'MMM d')}</div>
                  </div>
                  <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-4 border border-green-400/30">
                    <div className="text-sm text-gray-300 font-semibold mb-2">✅ Completed</div>
                    <div className="text-3xl font-black text-green-400">{todayTasks.filter(t => t.completed).length}</div>
                    <div className="text-xs text-gray-400 mt-1">of {todayTasks.length} tasks</div>
                  </div>
                  <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-xl p-4 border border-yellow-400/30">
                    <div className="text-sm text-gray-300 font-semibold mb-2">📋 Total</div>
                    <div className="text-3xl font-black text-yellow-400">{todayTasks.length}</div>
                    <div className="text-xs text-gray-400 mt-1">tasks today</div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl p-4 border border-purple-400/30">
                    <div className="text-sm text-gray-300 font-semibold mb-2">📊 Progress</div>
                    <div className="text-3xl font-black text-purple-400">
                      {todayTasks.length > 0 ? Math.round((todayTasks.filter(t => t.completed).length / todayTasks.length) * 100) : 0}%
                    </div>
                    <div className="text-xs text-gray-400 mt-1">completion</div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-6">
                  <div className="w-full bg-white/10 rounded-full h-4 overflow-hidden border border-white/20">
                    <div
                      className="bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 h-4 rounded-full transition-all duration-500 shadow-lg"
                      style={{
                        width: `${todayTasks.length > 0 ? (todayTasks.filter(t => t.completed).length / todayTasks.length) * 100 : 0}%`
                      }}
                    />
                  </div>
                </div>

                {todayTasks.filter(t => t.completed).length === todayTasks.length && todayTasks.length > 0 && (
                  <div className="mt-4 text-center">
                    <p className="text-2xl font-black bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent animate-pulse">
                      🎉 All tasks completed! Amazing work!
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Task Completion Checkboxes with Dates */}
            <div className="mb-8">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-2xl">📋</span>
                Today's Tasks - {formattedDate}
              </h3>
              
              <div className="space-y-3 mb-8">
                {todayTasks.length === 0 ? (
                  <div className="text-center py-12 bg-gradient-to-br from-white/5 to-white/10 rounded-xl border border-white/10">
                    <div className="text-5xl mb-3">🎯</div>
                    <p className="text-gray-300 text-lg font-semibold">No tasks yet</p>
                    <p className="text-gray-400 mt-1">Add a task below to get started!</p>
                  </div>
                ) : (
                  todayTasks.map((task: Task, index: number) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-4 p-4 bg-gradient-to-r from-white/10 to-white/5 hover:from-white/15 hover:to-white/10 rounded-xl transition-all duration-300 group border border-white/10 hover:border-white/20 animate-slide-in"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => handleToggleTask(selectedDate, task.id)}
                        className="w-6 h-6 rounded-lg cursor-pointer accent-blue-500 bg-white/20 border border-white/30 flex-shrink-0"
                      />
                      <span
                        className={`flex-1 text-lg font-medium transition-all duration-300 ${
                          task.completed
                            ? 'line-through text-gray-500'
                            : 'text-white'
                        }`}
                      >
                        {task.name}
                      </span>
                      <button
                        onClick={() => handleDeleteTask(selectedDate, task.id)}
                        className="p-2 text-red-400 hover:bg-red-500/20 hover:text-red-300 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-110 flex-shrink-0"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Add Task Section */}
            <div className="bg-gradient-to-br from-white/5 to-white/10 rounded-xl p-6 border border-white/10">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-2xl">➕</span>
                Add New Task
              </h3>

              {/* Mode Selector */}
              <div className="mb-6 flex gap-3 bg-white/5 p-2 rounded-xl border border-white/10 w-fit">
                <button
                  onClick={() => setAddMode('single')}
                  className={`px-6 py-3 rounded-lg font-bold transition-all duration-300 flex items-center gap-2 ${
                    addMode === 'single'
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                      : 'text-gray-300 hover:text-white'
                  }`}
                >
                  <span className="text-lg">📌</span>
                  Single Day
                </button>
                <button
                  onClick={() => setAddMode('range')}
                  className={`px-6 py-3 rounded-lg font-bold transition-all duration-300 flex items-center gap-2 ${
                    addMode === 'range'
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                      : 'text-gray-300 hover:text-white'
                  }`}
                >
                  <Calendar className="w-5 h-5" />
                  Date Range
                </button>
              </div>

              {addMode === 'single' ? (
                // Single Day Mode
                <div className="space-y-3">
                  <label className="text-sm font-bold text-gray-300 uppercase tracking-wider">Add a new task</label>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={newTaskName}
                      onChange={(e) => setNewTaskName(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAddTask(selectedDate)
                        }
                      }}
                      placeholder="What needs to be done?"
                      className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                    <button
                      onClick={() => handleAddTask(selectedDate)}
                      className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all duration-300 font-bold shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                      <Plus className="w-5 h-5" />
                      Add
                    </button>
                  </div>
                </div>
              ) : (
                // Date Range Mode
                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-300 uppercase tracking-wider block">Bulk task for multiple dates</label>
                  <input
                    type="text"
                    value={newTaskName}
                    onChange={(e) => setNewTaskName(e.target.value)}
                    placeholder="Task name (e.g., Daily Exercise, Team Standup)..."
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block mb-2">Start Date</label>
                      <input
                        type="date"
                        value={rangeStartDate}
                        onChange={(e) => setRangeStartDate(e.target.value)}
                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block mb-2">End Date</label>
                      <input
                        type="date"
                        value={rangeEndDate}
                        onChange={(e) => setRangeEndDate(e.target.value)}
                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleAddTaskToRange}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-all duration-300 font-bold shadow-lg hover:shadow-xl transform hover:scale-105"
                  >
                    <Plus className="w-5 h-5" />
                    Add to All Dates
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* SESSION 3: Schedule - This Week Only */}
        <div className="animate-fade-in">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 shadow-2xl border border-white/20">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-white flex items-center gap-2">
                <span className="text-3xl">📅</span>
                This Week's Schedule
              </h2>
              <div className="flex gap-3">
                <button
                  onClick={() => handleNavigateWeek('prev')}
                  className="p-3 hover:bg-white/10 rounded-xl transition-all duration-300 text-white hover:text-blue-400 group"
                  title="Previous week"
                >
                  <ChevronLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => handleNavigateWeek('next')}
                  className="p-3 hover:bg-white/10 rounded-xl transition-all duration-300 text-white hover:text-blue-400 group"
                  title="Next week"
                >
                  <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

            {/* Week Display */}
            <div className="grid grid-cols-7 gap-2 sm:gap-3">
              {weekDates.map((date) => {
                const dayTasks = tasks[date] || []
                const completedCount = dayTasks.filter(t => t.completed).length
                const dayName = getDayName(date)
                const dayNum = getDateNum(date)
                const isToday = date === format(new Date(), 'yyyy-MM-dd')

                return (
                  <button
                    key={date}
                    onClick={() => setSelectedDate(date)}
                    className={`p-4 rounded-xl text-center transition-all duration-300 transform hover:scale-105 flex flex-col items-center gap-2 ${
                      isToday
                        ? 'bg-gradient-to-br from-yellow-500 to-orange-500 text-white shadow-lg ring-2 ring-orange-400'
                        : 'bg-white/10 hover:bg-white/20 text-gray-200 border border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className={`text-sm font-bold ${isToday ? 'text-white' : 'text-gray-400'}`}>
                      {dayName}
                    </div>
                    <div className={`text-2xl font-black ${isToday ? 'text-white' : 'text-white'}`}>
                      {dayNum}
                    </div>
                    {dayTasks.length > 0 && (
                      <div className={`text-xs font-bold px-2 py-1 rounded-md ${
                        isToday ? 'bg-white/30' : 'bg-gradient-to-r from-green-400 to-blue-400 text-black'
                      }`}>
                        {completedCount}/{dayTasks.length}
                      </div>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Week Info */}
            <div className="mt-6 p-4 bg-white/5 rounded-lg border border-white/10">
              <div className="text-sm text-gray-300">
                <span className="font-semibold">📍 Week starting: </span>
                {format(parseISO(weekStartDate), 'MMMM d, yyyy')} - {format(addDays(parseISO(weekStartDate), 6), 'MMMM d, yyyy')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
