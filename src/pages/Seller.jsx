import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ListingCard from '../components/ListingCard';

const Seller = () => {
    const { username } = useParams();
    const [seller, setSeller] = useState(null);
    const [activeTab, setActiveTab] = useState('listings');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Загружаем данные продавца
        const loadSellerData = async () => {
            setLoading(true);

            setTimeout(() => {
                setSeller({
                    username: username,
                    name: 'John Doe',
                    avatar: 'https://i.pravatar.cc/150',
                    rating: 4.9,
                    reviews: 127,
                    joined: '2022',
                    stats: {
                        sales: 342,
                        positive: 99.8,
                        responseTime: '24ч',
                    },
                    listings: [
                        // ... список объявлений продавца
                    ],
                });

                setLoading(false);
            }, 1000);
        };

        loadSellerData();
    }, [username]);

    if (loading) {
        return <div className="loading">Загрузка...</div>;
    }

    if (!seller) {
        return <div className="error">Продавец не найден</div>;
    }

    return (
        <div className="seller-page">
            <div className="seller-header">
                <div className="container">
                    <div className="seller-profile">
                        <div className="seller-cover">
                            <img
                                src="https://images.unsplash.com/photo-1518709268805-4e9042af2176"
                                alt="Обложка"
                            />
                        </div>

                        <div className="seller-info">
                            <div className="seller-avatar-large">
                                <img src={seller.avatar} alt="Аватар" />
                                <div className="seller-status verified">
                                    <i className="fas fa-check-circle"></i>
                                </div>
                            </div>

                            <div className="seller-details">
                                <h1>{seller.username}</h1>
                                <div className="seller-meta">
                                    <span className="seller-rating">
                                        <i className="fas fa-star"></i> {seller.rating} (
                                        {seller.reviews} отзывов)
                                    </span>
                                    <span className="seller-joined">
                                        <i className="far fa-calendar"></i> На сайте с{' '}
                                        {seller.joined}
                                    </span>
                                </div>

                                <div className="seller-stats">
                                    <div className="stat">
                                        <div className="stat-number">{seller.stats.sales}</div>
                                        <div className="stat-label">Продаж</div>
                                    </div>
                                    <div className="stat">
                                        <div className="stat-number">{seller.stats.positive}%</div>
                                        <div className="stat-label">Положительных</div>
                                    </div>
                                    <div className="stat">
                                        <div className="stat-number">
                                            {seller.stats.responseTime}
                                        </div>
                                        <div className="stat-label">Время ответа</div>
                                    </div>
                                </div>

                                <div className="seller-actions">
                                    <button className="btn btn-primary">
                                        <i className="fas fa-comment"></i>
                                        Написать сообщение
                                    </button>
                                    <button className="btn btn-outline">
                                        <i className="fas fa-user-plus"></i>
                                        Подписаться
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container" style={{ padding: '30px 0' }}>
                <div className="seller-tabs">
                    {[
                        { id: 'listings', label: `Объявления (${seller.listings?.length || 0})` },
                        { id: 'reviews', label: `Отзывы (${seller.reviews})` },
                        { id: 'about', label: 'О продавце' },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}>
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Контент вкладок */}
                <div
                    className={`tab-content ${activeTab === 'listings' ? 'active' : ''}`}
                    id="listings">
                    <div className="seller-listings">
                        {seller.listings?.map((listing) => (
                            <ListingCard key={listing.id} listing={listing} />
                        ))}
                    </div>
                </div>

                {/* Другие вкладки... */}
            </div>
        </div>
    );
};

export default Seller;
