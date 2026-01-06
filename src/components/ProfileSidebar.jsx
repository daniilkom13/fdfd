import React from 'react';

const ProfileSidebar = ({ user, sections, activeSection, onSectionChange }) => {
    return (
        <div className="profile-sidebar">
            <div className="sidebar-user">
                <div className="user-avatar">
                    <img src={user.avatar} alt={user.name} />
                    <div className="user-status online"></div>
                </div>
                <div className="user-info">
                    <h3>{user.name}</h3>
                    <div className="user-rating">
                        <div className="rating-stars">
                            {[...Array(5)].map((_, i) => (
                                <i
                                    key={i}
                                    className={`fas fa-star ${
                                        i < Math.floor(user.rating) ? 'active' : ''
                                    }`}></i>
                            ))}
                        </div>
                        <span className="rating-number">{user.rating}</span>
                        <span className="reviews">({user.reviews} отзывов)</span>
                    </div>
                </div>
            </div>

            <div className="sidebar-stats">
                <div className="stat-card">
                    <div className="stat-icon">
                        <i className="fas fa-shopping-cart"></i>
                    </div>
                    <div className="stat-content">
                        <div className="stat-number">{user.stats.purchases}</div>
                        <div className="stat-label">Покупок</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <i className="fas fa-store"></i>
                    </div>
                    <div className="stat-content">
                        <div className="stat-number">{user.stats.sales}</div>
                        <div className="stat-label">Продаж</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <i className="fas fa-heart"></i>
                    </div>
                    <div className="stat-content">
                        <div className="stat-number">{user.stats.favorites}</div>
                        <div className="stat-label">Избранное</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <i className="fas fa-wallet"></i>
                    </div>
                    <div className="stat-content">
                        <div className="stat-number">${user.stats.balance}</div>
                        <div className="stat-label">Баланс</div>
                    </div>
                </div>
            </div>

            <nav className="sidebar-menu">
                {sections.map((section) => (
                    <button
                        key={section.id}
                        className={`menu-item ${activeSection === section.id ? 'active' : ''}`}
                        onClick={() => onSectionChange(section.id)}>
                        <i className={`fas ${section.icon}`}></i>
                        <span>{section.name}</span>
                        {section.id === 'favorites' && user.stats.favorites > 0 && (
                            <span className="menu-badge">{user.stats.favorites}</span>
                        )}
                    </button>
                ))}

                <div className="sidebar-footer">
                    <button className="btn-logout">
                        <i className="fas fa-sign-out-alt"></i>
                        Выйти
                    </button>
                </div>
            </nav>
        </div>
    );
};

export default ProfileSidebar;
