# Daily Task Manager

A modern, responsive daily task manager web app built with React, TypeScript, and Tailwind CSS. Track your daily tasks with ease, manage your productivity, and visualize your progress.

## Features

✅ **Daily Task Tracking** - Add, complete, and delete tasks for each day
📅 **Calendar View** - See your tasks at a glance with a 20-day calendar
📊 **Progress Tracking** - Visual progress bar showing completion percentage
🎨 **Modern UI** - Beautiful gradient design with Tailwind CSS
💾 **Persistent Storage** - All tasks are saved to local storage automatically
⌨️ **Keyboard Support** - Press Enter to quickly add tasks
🎯 **Responsive Design** - Works seamlessly on desktop and mobile devices

## Getting Started

### Prerequisites
- Node.js v18+
- npm or yarn

### Installation

1. Clone or extract the project
2. Install dependencies:
```bash
npm install
```

### Development

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173/`

### Build for Production

Create a production build:
```bash
npm run build
```

Preview the build:
```bash
npm run preview
```

## Usage

1. **Add a Task** - Type a task name in the input field and click "Add" or press Enter
2. **Complete a Task** - Click the checkbox next to a task to mark it as complete
3. **Delete a Task** - Hover over a task and click the trash icon to delete it
4. **Navigate Dates** - Use the calendar on the left to select different days, or use the arrow buttons to move between days
5. **View Progress** - See your completion progress at the bottom of the task list

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS 3** - Styling
- **Lucide React** - Icons
- **date-fns** - Date utilities
- **Local Storage API** - Data persistence

## Project Structure

```
src/
├── App.tsx              # Main application component
├── index.css            # Global styles with Tailwind
├── types/
│   └── Task.ts          # TypeScript interfaces
├── utils/
│   └── storage.ts       # Local storage management
└── main.tsx             # Entry point

tailwind.config.js       # Tailwind CSS configuration
postcss.config.js        # PostCSS configuration
```

## Data Storage

All tasks are automatically saved to your browser's local storage. Your data persists even after closing the browser.

## Browser Support

Works on all modern browsers that support:
- ES6+ JavaScript
- CSS Grid and Flexbox
- Local Storage API

## Future Enhancements

- Task categories/tags
- Due dates and reminders
- Recurring tasks
- Export to CSV/PDF
- Dark mode
- Cloud synchronization

## License

MIT

---

**Happy task managing!** 🚀
      project: ['./tsconfig.node.json', './tsconfig.app.json'],
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
```

- Replace `tseslint.configs.recommended` to `tseslint.configs.recommendedTypeChecked` or `tseslint.configs.strictTypeChecked`
- Optionally add `...tseslint.configs.stylisticTypeChecked`
- Install [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react) and update the config:

```js
// eslint.config.js
import react from 'eslint-plugin-react'

export default tseslint.config({
  // Set the react version
  settings: { react: { version: '18.3' } },
  plugins: {
    // Add the react plugin
    react,
  },
  rules: {
    // other rules...
    // Enable its recommended rules
    ...react.configs.recommended.rules,
    ...react.configs['jsx-runtime'].rules,
  },
})
```
