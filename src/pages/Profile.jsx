import React, { useState } from 'react';
import ProfileSidebar from '../components/ProfileSidebar';
import ProfileContent from '../components/ProfileContent';

const Profile = () => {
    const [activeSection, setActiveSection] = useState('dashboard');
    const [user, setUser] = useState({
        name: 'Иван Иванов',
        avatar: 'https://i.pravatar.cc/150',
        rating: 4.8,
        reviews: 42,
        stats: {
            purchases: 12,
            sales: 3,
            favorites: 28,
            balance: 850,
        },
    });

    const sections = [
        { id: 'dashboard', name: 'Обзор', icon: 'fa-tachometer-alt' },
        { id: 'purchases', name: 'Мои покупки', icon: 'fa-shopping-bag' },
        { id: 'sales', name: 'Мои продажи', icon: 'fa-store' },
        { id: 'listings', name: 'Мои объявления', icon: 'fa-list' },
        { id: 'favorites', name: 'Избранное', icon: 'fa-heart' },
        { id: 'balance', name: 'Баланс', icon: 'fa-wallet' },
        { id: 'settings', name: 'Настройки', icon: 'fa-cog' },
        { id: 'security', name: 'Безопасность', icon: 'fa-shield-alt' },
    ];

    return (
        <div className="profile-page">
            <div className="container" style={{ paddingTop: '30px' }}>
                <div className="breadcrumbs">
                    <a href="/">Главная</a>
                    <i className="fas fa-chevron-right"></i>
                    <span>Мой профиль</span>
                </div>

                <div className="profile-container">
                    <ProfileSidebar
                        user={user}
                        sections={sections}
                        activeSection={activeSection}
                        onSectionChange={setActiveSection}
                    />

                    <ProfileContent user={user} activeSection={activeSection} sections={sections} />
                </div>
            </div>
        </div>
    );
};

export default Profile;
