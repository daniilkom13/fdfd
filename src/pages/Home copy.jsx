import React, { useState, useEffect } from 'react';
import ListingCard from '../components/ListingCard';
import { listingsAPI, categoriesAPI } from '../services/api';

const Home = ({ addToCart, toggleFavorite, favorites }) => {
    const [categories, setCategories] = useState([]);
    const [listings, setListings] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        setError('');

        try {
            // Загружаем категории
            console.log('Загрузка категорий...');
            const categoriesResponse = await categoriesAPI.getCategories();
            console.log('Категории загружены:', categoriesResponse);

            if (categoriesResponse.data) {
                setCategories(categoriesResponse.data);
            }

            // Загружаем объявления с правильными параметрами
            console.log('Загрузка объявлений...');
            const listingsResponse = await listingsAPI.getListings({
                page: 1,
                limit: 12,
                sort: 'createdAt:DESC', // Объединяем sortBy и sortOrder
            });

            console.log('Объявления загружены:', listingsResponse);

            if (listingsResponse.data) {
                setListings(listingsResponse.data.listings);
            }
        } catch (err) {
            console.error('Полная ошибка загрузки данных:', err);
            console.error('Ответ ошибки:', err.response?.data);
            console.error('Статус ошибки:', err.response?.status);
            console.error('Заголовки запроса:', err.config?.headers);
            console.error('Параметры запроса:', err.config?.params);
            console.error('URL запроса:', err.config?.url);

            setError('Ошибка загрузки данных. Проверьте консоль для подробностей.');
        } finally {
            setLoading(false);
        }
    };

    const filteredListings =
        filter === 'all'
            ? listings
            : listings.filter((listing) =>
                  listing.category?.name?.toLowerCase().includes(filter.toLowerCase()),
              );

    const handleAddToCart = (listing) => {
        if (addToCart) {
            addToCart(listing);
        }
    };

    const handleToggleFavorite = (listingId) => {
        if (toggleFavorite) {
            toggleFavorite(listingId);
        }
    };

    return (
        <div className="home">
            {/* Hero секция */}
            <section className="hero">
                <div className="hero-bg"></div>
                <div className="particles-container" id="particles"></div>

                <div className="container">
                    <div className="hero-content">
                        <h1>Безопасный маркетплейс аккаунтов</h1>
                        <p>Покупайте и продавайте аккаунты с гарантией безопасности.</p>

                        <div
                            style={{
                                display: 'flex',
                                gap: '15px',
                                justifyContent: 'center',
                                marginBottom: '40px',
                            }}>
                            <button className="btn btn-primary">
                                Начать покупки
                                <i className="fas fa-arrow-right"></i>
                            </button>
                            <button className="btn btn-outline">Узнать больше</button>
                        </div>

                        <div className="hero-stats">
                            <div className="stat-item">
                                <div className="stat-number">{listings.length}+</div>
                                <div className="stat-label">Аккаунтов</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-number">99.8%</div>
                                <div className="stat-label">Доверие</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-number">{categories.length}+</div>
                                <div className="stat-label">Категорий</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-number">24/7</div>
                                <div className="stat-label">Поддержка</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Категории */}
            <section className="categories" id="categories">
                <div className="container">
                    <h2 className="section-title">Популярные категории</h2>

                    {error && (
                        <div className="alert alert-error">
                            <i className="fas fa-exclamation-circle"></i>
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="loading">Загрузка категорий...</div>
                    ) : (
                        <div className="category-grid">
                            {categories.slice(0, 6).map((category) => (
                                <div
                                    key={category.id}
                                    className="category-card"
                                    onClick={() => setFilter(category.name.toLowerCase())}
                                    style={{ cursor: 'pointer' }}>
                                    <div className="category-icon">
                                        <i className={`fas fa-${category.icon || 'folder'}`}></i>
                                    </div>
                                    <div style={{ fontWeight: '600' }}>{category.name}</div>
                                    <div
                                        style={{
                                            color: '#64748b',
                                            fontSize: '13px',
                                            marginTop: '5px',
                                        }}>
                                        {category.listingsCount || 0} аккаунтов
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Листинги */}
            <section className="listings" id="listings">
                <div className="container">
                    <h2 className="section-title">Рекомендуемые аккаунты</h2>

                    <div className="listing-filters">
                        <button
                            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                            onClick={() => setFilter('all')}>
                            <i className="fas fa-fire"></i>
                            Популярные
                        </button>
                        {categories.slice(0, 5).map((category) => (
                            <button
                                key={category.id}
                                className={`filter-btn ${
                                    filter === category.name.toLowerCase() ? 'active' : ''
                                }`}
                                onClick={() => setFilter(category.name.toLowerCase())}>
                                <i className={`fas fa-${category.icon || 'folder'}`}></i>
                                {category.name}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div className="loading">Загрузка объявлений...</div>
                    ) : error ? (
                        <div className="error-message">{error}</div>
                    ) : filteredListings.length === 0 ? (
                        <div className="empty-state">
                            <i className="fas fa-inbox"></i>
                            <p>Нет объявлений в этой категории</p>
                            <button
                                className="btn btn-primary"
                                onClick={loadData}
                                style={{ marginTop: '10px' }}>
                                <i className="fas fa-sync-alt"></i> Повторить загрузку
                            </button>
                        </div>
                    ) : (
                        <div className="listing-grid">
                            {filteredListings.map((listing) => (
                                <ListingCard
                                    key={listing.id}
                                    listing={{
                                        ...listing,
                                        category: listing.category?.name || 'Категория',
                                        icon: `fas fa-${listing.category?.icon || 'gamepad'}`,
                                        badges: ['verified'],
                                        details: [
                                            { label: 'Цена', value: `$${listing.price}` },
                                            { label: 'На складе', value: listing.stock },
                                            {
                                                label: 'Продавец',
                                                value: listing.seller?.username || 'Аноним',
                                            },
                                        ],
                                        seller: {
                                            name: listing.seller?.username || 'Продавец',
                                            avatar:
                                                listing.seller?.username?.charAt(0).toUpperCase() ||
                                                'P',
                                            rating: listing.seller?.rating || 4.8,
                                            color: '#4361ee',
                                        },
                                    }}
                                    onBuyClick={handleAddToCart}
                                    onFavoriteClick={() => handleToggleFavorite(listing.id)}
                                    isFavorite={favorites?.includes(listing.id)}
                                />
                            ))}
                        </div>
                    )}

                    <div style={{ textAlign: 'center', marginTop: '40px' }}>
                        <button className="btn btn-outline" onClick={loadData}>
                            <i className="fas fa-sync-alt"></i> Обновить
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
