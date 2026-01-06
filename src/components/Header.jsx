import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import CreateListingModal from '../components/CreateListingModal'; // Импортируем компонент

function Header({ onLoginClick, user }) {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);

    const handleLogout = async () => {
        await logout();
        setIsProfileMenuOpen(false);
        navigate('/');
    };

    const handleCreateListing = () => {
        if (!user) {
            // Если пользователь не авторизован, показываем модалку входа
            onLoginClick();
            return;
        }
        setShowCreateModal(true);
    };

    const handleListingSuccess = (listing) => {
        // После успешного создания переходим на страницу объявления
        navigate(`/listings/${listing.id}`);
    };

    return (
        <>
            <header>
                <div className="container">
                    <nav>
                        <a href="/" className="logo">
                            <div className="logo-icon">
                                <i className="fas fa-shield-alt"></i>
                            </div>
                            AccHub
                        </a>

                        <div className="nav-links">
                            <a href="/" className="nav-link active">
                                <i className="fas fa-home"></i>
                                Главная
                            </a>
                            <a href="#categories" className="nav-link">
                                <i className="fas fa-th-large"></i>
                                Категории
                            </a>
                            <a href="#listings" className="nav-link">
                                <i className="fas fa-store"></i>
                                Аккаунты
                            </a>
                            <a href="#" className="nav-link">
                                <i className="fas fa-shield-alt"></i>
                                Безопасность
                            </a>
                            <a href="#" className="nav-link">
                                <i className="fas fa-question-circle"></i>
                                FAQ
                            </a>
                        </div>

                        <div className="user-actions">
                            <button
                                className="btn btn-outline"
                                onClick={handleCreateListing}
                                style={{
                                    marginRight: '10px',
                                    backgroundColor: '#f8f9fa',
                                    borderColor: '#dee2e6',
                                    color: '#495057',
                                }}>
                                <i className="fas fa-plus"></i>
                                Разместить объявление
                            </button>
                            {user ? (
                                <>
                                    <button className="btn-icon" style={{ position: 'relative' }}>
                                        <i className="fas fa-heart"></i>
                                        <span className="notification-badge">3</span>
                                    </button>
                                    <button className="btn-icon" style={{ position: 'relative' }}>
                                        <i className="fas fa-shopping-cart"></i>
                                        <span className="notification-badge">1</span>
                                    </button>

                                    <div className="user-menu">
                                        <button
                                            className="btn btn-primary"
                                            onClick={() =>
                                                setIsProfileMenuOpen(!isProfileMenuOpen)
                                            }>
                                            <i className="fas fa-user"></i>
                                            {user.username}
                                        </button>

                                        {isProfileMenuOpen && (
                                            <div className="dropdown-menu">
                                                <a href="/profile" className="dropdown-item">
                                                    <i className="fas fa-user"></i> Профиль
                                                </a>
                                                <a
                                                    href="/profile?tab=purchases"
                                                    className="dropdown-item">
                                                    <i className="fas fa-shopping-bag"></i> Мои
                                                    покупки
                                                </a>
                                                <a
                                                    href="/profile?tab=sales"
                                                    className="dropdown-item">
                                                    <i className="fas fa-store"></i> Мои продажи
                                                </a>
                                                <button
                                                    onClick={handleLogout}
                                                    className="dropdown-item">
                                                    <i className="fas fa-sign-out-alt"></i> Выйти
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <button className="btn btn-primary" onClick={onLoginClick}>
                                    <i className="fas fa-user"></i>
                                    Войти
                                </button>
                            )}
                        </div>
                    </nav>
                </div>
            </header>
            {showCreateModal && (
                <CreateListingModal
                    onClose={() => setShowCreateModal(false)}
                    onSuccess={handleListingSuccess}
                />
            )}
        </>
    );
}

export default Header;
