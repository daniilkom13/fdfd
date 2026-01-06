import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Seller from './pages/Seller';
import LoginModal from './components/LoginModal';
import RegisterModal from './components/RegisterModal';
import './App.css';
import Modal from './components/Modal';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';

function AppContent() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState('login');
    const { user } = useAuth();

    const openLoginModal = () => {
        setModalContent('login');
        setIsModalOpen(true);
    };

    const openRegisterModal = () => {
        setModalContent('register');
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    return (
        <div className={`App`}>
            <Header onLoginClick={openLoginModal} user={user} />

            <Routes>
                <Route path="/" element={<Home />} />
                <Route
                    path="/profile"
                    element={
                        <PrivateRoute>
                            <Profile />
                        </PrivateRoute>
                    }
                />
                <Route path="/seller/:username" element={<Seller />} />
            </Routes>

            <Footer />

            {isModalOpen && (
                <Modal onClose={closeModal}>
                    {modalContent === 'login' ? (
                        <LoginModal onClose={closeModal} onSwitchToRegister={openRegisterModal} />
                    ) : (
                        <RegisterModal onClose={closeModal} onSwitchToLogin={openLoginModal} />
                    )}
                </Modal>
            )}
        </div>
    );
}

function App() {
    return (
        <Router>
            <AuthProvider>
                <AppContent />
            </AuthProvider>
        </Router>
    );
}

export default App;
