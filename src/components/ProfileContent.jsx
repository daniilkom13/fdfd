import React, { useState } from 'react';

const ProfileContent = ({ user, activeSection, sections }) => {
    const [activeTab, setActiveTab] = useState('all');

    // Имитация данных
    const dashboardStats = {
        totalSpent: 2450,
        activeListings: 3,
        pendingOrders: 2,
        messages: 5,
    };

    const purchases = [
        {
            id: 1,
            title: 'CS2 | Global Elite, 12 скинов',
            price: 249,
            date: '2024-12-15',
            status: 'completed',
            seller: 'JohnDoe',
        },
        {
            id: 2,
            title: 'Spotify Premium Family',
            price: 89,
            date: '2024-12-10',
            status: 'active',
            seller: 'MusicSeller',
        },
        {
            id: 3,
            title: 'Valorant | Radiant, All Skins',
            price: 450,
            date: '2024-12-01',
            status: 'completed',
            seller: 'GameMaster',
        },
    ];

    const renderDashboard = () => (
        <div className="dashboard-content">
            <div className="dashboard-stats">
                <div className="stat-card large">
                    <div className="stat-icon">
                        <i className="fas fa-chart-line"></i>
                    </div>
                    <div className="stat-content">
                        <div className="stat-number">${dashboardStats.totalSpent}</div>
                        <div className="stat-label">Всего потрачено</div>
                    </div>
                </div>

                <div className="stat-card large">
                    <div className="stat-icon">
                        <i className="fas fa-list"></i>
                    </div>
                    <div className="stat-content">
                        <div className="stat-number">{dashboardStats.activeListings}</div>
                        <div className="stat-label">Активные объявления</div>
                    </div>
                </div>

                <div className="stat-card large">
                    <div className="stat-icon">
                        <i className="fas fa-clock"></i>
                    </div>
                    <div className="stat-content">
                        <div className="stat-number">{dashboardStats.pendingOrders}</div>
                        <div className="stat-label">Ожидают оплаты</div>
                    </div>
                </div>

                <div className="stat-card large">
                    <div className="stat-icon">
                        <i className="fas fa-envelope"></i>
                    </div>
                    <div className="stat-content">
                        <div className="stat-number">{dashboardStats.messages}</div>
                        <div className="stat-label">Новые сообщения</div>
                    </div>
                </div>
            </div>

            <div className="dashboard-sections">
                <div className="recent-activity">
                    <h3>Последняя активность</h3>
                    <div className="activity-list">
                        {[
                            { text: 'Купили аккаунт CS2 за $249', time: '2 часа назад' },
                            { text: 'Добавили в избранное аккаунт Steam', time: 'Вчера' },
                            { text: 'Опубликовали новый отзыв', time: '2 дня назад' },
                            { text: 'Вывод средств $150', time: '3 дня назад' },
                        ].map((activity, index) => (
                            <div key={index} className="activity-item">
                                <div className="activity-icon">
                                    <i className="fas fa-circle"></i>
                                </div>
                                <div className="activity-content">
                                    <p>{activity.text}</p>
                                    <span className="activity-time">{activity.time}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="quick-actions">
                    <h3>Быстрые действия</h3>
                    <div className="actions-grid">
                        <button className="action-btn">
                            <i className="fas fa-plus"></i>
                            <span>Создать объявление</span>
                        </button>
                        <button className="action-btn">
                            <i className="fas fa-wallet"></i>
                            <span>Пополнить баланс</span>
                        </button>
                        <button className="action-btn">
                            <i className="fas fa-cog"></i>
                            <span>Настройки профиля</span>
                        </button>
                        <button className="action-btn">
                            <i className="fas fa-question-circle"></i>
                            <span>Помощь</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderPurchases = () => (
        <div className="purchases-content">
            <div className="content-header">
                <h3>Мои покупки</h3>
                <div className="tabs">
                    {['all', 'active', 'completed', 'cancelled'].map((tab) => (
                        <button
                            key={tab}
                            className={`tab ${activeTab === tab ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab)}>
                            {tab === 'all' && 'Все'}
                            {tab === 'active' && 'Активные'}
                            {tab === 'completed' && 'Завершенные'}
                            {tab === 'cancelled' && 'Отмененные'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="purchases-list">
                {purchases
                    .filter((purchase) => activeTab === 'all' || purchase.status === activeTab)
                    .map((purchase) => (
                        <div key={purchase.id} className="purchase-card">
                            <div className="purchase-info">
                                <div className="purchase-title">{purchase.title}</div>
                                <div className="purchase-meta">
                                    <span className="purchase-price">${purchase.price}</span>
                                    <span className="purchase-date">{purchase.date}</span>
                                    <span className={`purchase-status ${purchase.status}`}>
                                        {purchase.status === 'completed' ? 'Завершено' : 'Активно'}
                                    </span>
                                </div>
                                <div className="purchase-seller">
                                    Продавец: <strong>{purchase.seller}</strong>
                                </div>
                            </div>

                            <div className="purchase-actions">
                                <button className="btn btn-sm btn-outline">
                                    <i className="fas fa-eye"></i>
                                    Посмотреть
                                </button>
                                {purchase.status === 'active' && (
                                    <button className="btn btn-sm btn-primary">
                                        <i className="fas fa-check"></i>
                                        Подтвердить получение
                                    </button>
                                )}
                                <button className="btn btn-sm btn-outline">
                                    <i className="fas fa-comment"></i>
                                    Написать отзыв
                                </button>
                            </div>
                        </div>
                    ))}
            </div>
        </div>
    );

    const renderSales = () => (
        <div className="sales-content">
            <div className="content-header">
                <h3>Мои продажи</h3>
                <button className="btn btn-primary">
                    <i className="fas fa-plus"></i>
                    Создать объявление
                </button>
            </div>

            <div className="empty-state">
                <div className="empty-icon">
                    <i className="fas fa-store-slash"></i>
                </div>
                <h4>У вас нет активных объявлений</h4>
                <p>Начните продавать свои аккаунты прямо сейчас!</p>
                <button className="btn btn-primary">Создать первое объявление</button>
            </div>
        </div>
    );

    const renderFavorites = () => (
        <div className="favorites-content">
            <div className="content-header">
                <h3>Избранное</h3>
                <div className="favorites-count">{user.stats.favorites} товаров</div>
            </div>

            <div className="favorites-grid">
                {[1, 2, 3].map((item) => (
                    <div key={item} className="favorite-item">
                        <div className="favorite-item-header">
                            <div className="item-badge verified">
                                <i className="fas fa-check"></i>
                                Проверено
                            </div>
                            <button className="btn-icon remove-favorite">
                                <i className="fas fa-times"></i>
                            </button>
                        </div>

                        <div className="favorite-item-content">
                            <div className="item-game">
                                <i className="fab fa-steam"></i>
                                Steam
                            </div>
                            <h4 className="item-title">CS2 | Global Elite Account</h4>
                            <div className="item-price">$249</div>

                            <div className="item-details">
                                <div className="detail">
                                    <span className="detail-label">Ранг:</span>
                                    <span className="detail-value">Global Elite</span>
                                </div>
                                <div className="detail">
                                    <span className="detail-label">Часы:</span>
                                    <span className="detail-value">2,500+</span>
                                </div>
                            </div>
                        </div>

                        <div className="favorite-item-footer">
                            <button className="btn btn-primary btn-sm">Купить сейчас</button>
                            <button className="btn btn-outline btn-sm">
                                <i className="fas fa-shopping-cart"></i>В корзину
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderSettings = () => (
        <div className="settings-content">
            <h3>Настройки профиля</h3>

            <div className="settings-form">
                <div className="form-section">
                    <h4>Личная информация</h4>
                    <div className="form-group">
                        <label>Имя пользователя</label>
                        <input type="text" defaultValue={user.name} />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" defaultValue="user@example.com" />
                    </div>
                    <div className="form-group">
                        <label>Телефон</label>
                        <input type="tel" placeholder="+7 (999) 123-45-67" />
                    </div>
                </div>

                <div className="form-section">
                    <h4>Уведомления</h4>
                    {[
                        { label: 'Уведомления о новых сообщениях', checked: true },
                        { label: 'Уведомления о покупках', checked: true },
                        { label: 'Уведомления о продажах', checked: true },
                        { label: 'Новости и акции', checked: false },
                    ].map((setting, index) => (
                        <div key={index} className="checkbox-group">
                            <input
                                type="checkbox"
                                id={`setting-${index}`}
                                defaultChecked={setting.checked}
                            />
                            <label htmlFor={`setting-${index}`}>{setting.label}</label>
                        </div>
                    ))}
                </div>

                <div className="form-section">
                    <h4>Язык и регион</h4>
                    <div className="form-group">
                        <label>Язык</label>
                        <select defaultValue="ru">
                            <option value="ru">Русский</option>
                            <option value="en">English</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Валюта</label>
                        <select defaultValue="USD">
                            <option value="USD">USD ($)</option>
                            <option value="EUR">EUR (€)</option>
                            <option value="RUB">RUB (₽)</option>
                        </select>
                    </div>
                </div>

                <button className="btn btn-primary">Сохранить изменения</button>
            </div>
        </div>
    );

    const renderContent = () => {
        switch (activeSection) {
            case 'dashboard':
                return renderDashboard();
            case 'purchases':
                return renderPurchases();
            case 'sales':
                return renderSales();
            case 'favorites':
                return renderFavorites();
            case 'settings':
                return renderSettings();
            default:
                return (
                    <div className="section-placeholder">
                        <i
                            className={`fas fa-${
                                sections.find((s) => s.id === activeSection)?.icon
                            }`}></i>
                        <h3>{sections.find((s) => s.id === activeSection)?.name}</h3>
                        <p>Раздел находится в разработке</p>
                    </div>
                );
        }
    };

    return (
        <div className="profile-content">
            <div className="content-header">
                <h2>
                    <i
                        className={`fas fa-${
                            sections.find((s) => s.id === activeSection)?.icon
                        }`}></i>
                    {sections.find((s) => s.id === activeSection)?.name}
                </h2>

                {activeSection === 'dashboard' && (
                    <div className="header-actions">
                        <button className="btn btn-primary">
                            <i className="fas fa-plus"></i>
                            Новое объявление
                        </button>
                        <button className="btn btn-outline">
                            <i className="fas fa-download"></i>
                            Экспорт данных
                        </button>
                    </div>
                )}
            </div>

            <div className="content-body">{renderContent()}</div>
        </div>
    );
};

export default ProfileContent;
