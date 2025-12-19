import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Sun, Moon, Sparkles, MessageSquare, Compass, Info } from 'lucide-react';
import ChatPage from './pages/ChatPage';
import ExplorePage from './pages/ExplorePage';
import LandingPage from './pages/LandingPage';

function App() {
    const [darkMode, setDarkMode] = useState(true);
    const location = useLocation();

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [darkMode]);

    const toggleTheme = () => setDarkMode(!darkMode);

    return (
        <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300`}>
            <div className="gradient-bg" />

            {/* Navigation Bar */}
            <nav className="fixed top-0 w-full z-50 glass-panel border-b border-opacity-10 px-6 py-4 flex justify-between items-center">
                <Link to="/" className="flex items-center gap-2 text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-pink-500">
                    <Sparkles className="w-8 h-8 text-indigo-500" />
                    AIXplore
                </Link>

                <div className="hidden md:flex gap-8 text-sm font-medium">
                    <NavLink to="/" current={location.pathname}>Home</NavLink>
                    <NavLink to="/chat" current={location.pathname}>Chat Assistant</NavLink>
                </div>

                <button
                    onClick={toggleTheme}
                    className="p-2 rounded-full hover:bg-white/10 transition-colors"
                    aria-label="Toggle Theme"
                >
                    {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
            </nav>

            {/* Main Content */}
            {/* Main Content */}
            <main className="flex-grow w-full">
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/chat" element={<ChatPage />} />
                    <Route path="/explore" element={<ExplorePage />} />
                </Routes>
            </main>

            {/* Footer */}
            <footer className="mt-auto py-8 text-center text-sm opacity-60">

            </footer>
        </div>
    );
}

const NavLink = ({ to, children, current }) => {
    const isActive = current === to;
    return (
        <Link
            to={to}
            className={`relative px-2 py-1 transition-colors hover:text-indigo-400 ${isActive ? 'text-indigo-500' : 'text-inherit'}`}
        >
            {children}
            {isActive && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-500 rounded-full animate-fade-in" />
            )}
        </Link>
    );
};

export default App;
