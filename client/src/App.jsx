import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import './index.css'
import MemeEditor from './components/MemeEditor'
import TextControls from './components/TextControls'
import TemplateSelector from './components/TemplateSelector'
import ImageUpload from './components/ImageUpload'
import Login from './pages/Login'
import Register from './pages/Register'
import Gallery from './pages/Gallery'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'

const Navigation = () => {
  const { user, logout } = useAuth()
  const { darkMode, toggleDarkMode } = useTheme()

  return (
    <nav className="flex justify-between items-center mb-8">
      <Link to="/" className="no-underline">
        <h1 className="text-2xl font-extrabold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent m-0">
          Meme Creator
        </h1>
      </Link>
      <div className="flex gap-4 items-center">
        <Link to="/gallery" className="text-gray-900 dark:text-gray-100 no-underline hover:text-primary transition-colors">
          Gallery
        </Link>

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          aria-label="Toggle dark mode"
        >
          {darkMode ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-500">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-700">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          )}
        </button>

        {user ? (
          <>
            <span className="text-gray-600 dark:text-gray-400">Hi, {user.username}</span>
            <button onClick={logout} className="bg-transparent text-accent cursor-pointer hover:text-accent-hover transition-colors border-0">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-gray-900 dark:text-gray-100 no-underline hover:text-primary transition-colors">
              Login
            </Link>
            <Link to="/register" className="px-4 py-2 bg-primary text-white rounded-lg no-underline hover:bg-primary-hover transition-colors">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}

const Home = () => {
  const [image, setImage] = useState(null)
  const [texts, setTexts] = useState([
    {
      id: 1,
      content: '',
      position: { x: 50, y: 10 },
      textColor: '#ffffff',
      borderColor: '#000000'
    },
    {
      id: 2,
      content: '',
      position: { x: 50, y: 90 },
      textColor: '#ffffff',
      borderColor: '#000000'
    }
  ])

  const addText = () => {
    const newText = {
      id: Date.now(),
      content: '',
      position: { x: 50, y: 50 },
      textColor: '#ffffff',
      borderColor: '#000000'
    }
    setTexts([...texts, newText])
  }

  const removeText = (id) => {
    if (texts.length > 1) {
      setTexts(texts.filter(text => text.id !== id))
    }
  }

  const updateText = (id, updates) => {
    setTexts(texts.map(text =>
      text.id === id ? { ...text, ...updates } : text
    ))
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="text-center">
        <h1 className="text-4xl font-extrabold mb-1">Create Your Meme</h1>
        <p className="text-gray-600 dark:text-gray-400">Select a template, add text, and share.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_320px] gap-6">

        {/* Left Column: Templates */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 flex flex-col gap-4 max-h-[500px] lg:min-h-[600px] lg:max-h-[calc(100vh-200px)] overflow-y-auto">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 sticky top-0 bg-white dark:bg-gray-800 z-10 pb-2">1. Choose Template</h2>
          <ImageUpload onUpload={setImage} />
          <div className="h-px bg-gray-200 dark:bg-gray-700"></div>
          <TemplateSelector onSelect={setImage} />
        </div>

        {/* Center Column: Preview */}
        <div className="flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 border-2 border-dashed border-gray-300 dark:border-gray-600 min-h-[400px] lg:min-h-[600px]">
          <MemeEditor
            image={image}
            texts={texts}
            updateText={updateText}
          />
        </div>

        {/* Right Column: Controls */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 max-h-[500px] lg:min-h-[600px] lg:max-h-[calc(100vh-200px)] overflow-y-auto">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 sticky top-0 bg-white dark:bg-gray-800 z-10 pb-2">2. Customize & Save</h2>
          <TextControls
            texts={texts}
            updateText={updateText}
            addText={addText}
            removeText={removeText}
          />
        </div>
      </div>
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="max-w-7xl mx-auto w-full p-6">
            <Navigation />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/gallery" element={<Gallery />} />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
