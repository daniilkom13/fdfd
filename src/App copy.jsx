import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Seller from './pages/Seller';
import LoginModal from './components/LoginModal';
import RegisterModal from './components/RegisterModal';
import './App.css';

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const [showCartModal, setShowCartModal] = useState(false);
    const [cart, setCart] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [theme, setTheme] = useState('light');

    useEffect(() => {
        const savedCart = localStorage.getItem('cart');
        const savedFavorites = localStorage.getItem('favorites');
        const savedTheme = localStorage.getItem('theme');

        if (savedCart) setCart(JSON.parse(savedCart));
        if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
        if (savedTheme) setTheme(savedTheme);
    }, []);

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cart));
        localStorage.setItem('favorites', JSON.stringify(favorites));
        localStorage.setItem('theme', theme);

        if (theme === 'dark') {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }
    }, [cart, favorites, theme]);

    const addToCart = (item) => {
        setCart([...cart, item]);
    };

    const removeFromCart = (index) => {
        const newCart = [...cart];
        newCart.splice(index, 1);
        setCart(newCart);
    };

    const toggleFavorite = (itemId) => {
        if (favorites.includes(itemId)) {
            setFavorites(favorites.filter((id) => id !== itemId));
        } else {
            setFavorites([...favorites, itemId]);
        }
    };

    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    const handleLogin = (email, password) => {
        console.log('Вход выполнен:', email);
        setIsLoggedIn(true);
        setShowLoginModal(false);
        // Можно добавить уведомление
        // alert(`Добро пожаловать, ${email}!`);
    };

    return (
        <Router>
            <div className={`App ${theme}`}>
                <Header
                    isLoggedIn={isLoggedIn}
                    onLoginClick={() => setShowLoginModal(true)}
                    onCartClick={() => setShowCartModal(true)}
                    cartCount={cart.length}
                    favoritesCount={favorites.length}
                    onThemeToggle={toggleTheme}
                    theme={theme}
                />

                <Routes>
                    <Route
                        path="/"
                        element={
                            <Home
                                addToCart={addToCart}
                                toggleFavorite={toggleFavorite}
                                favorites={favorites}
                            />
                        }
                    />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/seller/:username" element={<Seller />} />
                </Routes>

                <Footer />

                {showLoginModal && (
                    <LoginModal
                        onClose={() => setShowLoginModal(false)}
                        onLogin={handleLogin}
                        onSwitchToRegister={() => {
                            setShowLoginModal(false);
                            setShowRegisterModal(true);
                        }}
                    />
                )}

                {showRegisterModal && (
                    <RegisterModal
                        onClose={() => setShowRegisterModal(false)}
                        onRegister={() => {
                            setIsLoggedIn(true);
                            setShowRegisterModal(false);
                        }}
                        onSwitchToLogin={() => {
                            setShowRegisterModal(false);
                            setShowLoginModal(true);
                        }}
                    />
                )}
            </div>
        </Router>
    );
}

export default App;
