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

    // Функция для нормализации данных из API
    const normalizeListing = (listing) => {
        console.log('🔄 Нормализация объявления:', listing);

        // Получаем категорию из данных
        const category = listing.category || {};
        const categoryName = typeof category === 'object' ? category.name : category;

        // Получаем продавца из данных
        const seller = listing.seller || {};
        const sellerName = seller.username || seller.name || 'Продавец';

        // Генерируем аватар из имени
        const sellerAvatar = sellerName.charAt(0).toUpperCase();

        // Генерируем цвет для градиента на основе категории
        const getGradient = (catName) => {
            const gradients = {
                steam: 'linear-gradient(135deg, #171a21 0%, #2a475e 100%)',
                cs2: 'linear-gradient(135deg, #e6ac00 0%, #ffd700 100%)',
                valorant: 'linear-gradient(135deg, #fa4454 0%, #ff7a7a 100%)',
                instagram: 'linear-gradient(135deg, #e1306c 0%, #833ab4 100%)',
                spotify: 'linear-gradient(135deg, #1db954 0%, #1ed760 100%)',
                youtube: 'linear-gradient(135deg, #ff0000 0%, #ff4d4d 100%)',
                netflix: 'linear-gradient(135deg, #e50914 0%, #b20710 100%)',
                telegram: 'linear-gradient(135deg, #0088cc 0%, #00aced 100%)',
            };

            const cat = catName?.toLowerCase() || 'steam';
            return gradients[cat] || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        };

        // Генерируем детали в зависимости от данных
        const generateDetails = (listingData) => {
            const details = [];

            if (listingData.price) {
                details.push({ label: 'Цена', value: `$${listingData.price}` });
            }

            if (listingData.stock !== undefined) {
                details.push({ label: 'На складе', value: listingData.stock });
            }

            if (sellerName) {
                details.push({ label: 'Продавец', value: sellerName });
            }

            if (listingData.metadata?.hours) {
                details.push({ label: 'Часы', value: listingData.metadata.hours });
            }

            if (listingData.metadata?.rating) {
                details.push({ label: 'Рейтинг', value: listingData.metadata.rating });
            }

            // Если деталей нет, добавляем базовые
            if (details.length === 0) {
                details.push(
                    { label: 'Цена', value: `$${listingData.price || 0}` },
                    { label: 'На складе', value: listingData.stock || 1 },
                    { label: 'Продавец', value: sellerName },
                );
            }

            return details;
        };

        // Генерируем иконку на основе категории
        const getIcon = (catName) => {
            const icons = {
                steam: 'fab fa-steam',
                cs2: 'fas fa-gamepad',
                valorant: 'fas fa-crosshairs',
                instagram: 'fab fa-instagram',
                spotify: 'fab fa-spotify',
                youtube: 'fab fa-youtube',
                netflix: 'fas fa-film',
                telegram: 'fab fa-telegram',
                discord: 'fab fa-discord',
                fortnite: 'fas fa-mask',
                minecraft: 'fas fa-cube',
            };

            const cat = catName?.toLowerCase() || 'gamepad';
            return icons[cat] || 'fas fa-gamepad';
        };

        return {
            id: listing.id || Math.random(),
            title: listing.title || 'Без названия',
            category: categoryName || 'Категория',
            price: listing.price || 0,
            gradient: getGradient(categoryName),
            icon: getIcon(categoryName),
            badges: listing.badges || ['verified'], // Всегда добавляем verified
            details: generateDetails(listing),
            seller: {
                name: sellerName,
                avatar: sellerAvatar,
                rating: seller.rating || 4.8,
                color: '#4361ee',
            },
            stock: listing.stock || 1,
            status: listing.status || 'active',
            images: listing.images || [],
        };
    };

    const loadData = async () => {
        setLoading(true);
        setError('');

        try {
            // 1. Загружаем категории
            console.log('🔍 Загружаем категории...');
            const categoriesResponse = await categoriesAPI.getCategories();
            console.log('🔍 Ответ categoriesAPI:', categoriesResponse);

            if (categoriesResponse) {
                let categoriesData = categoriesResponse;

                // Если ответ имеет вложенную структуру
                if (categoriesResponse.categories) {
                    categoriesData = categoriesResponse.categories;
                } else if (categoriesResponse.data) {
                    categoriesData = categoriesResponse.data;
                }

                if (Array.isArray(categoriesData)) {
                    console.log(`✅ Загружено категорий: ${categoriesData.length}`);
                    setCategories(categoriesData);
                }
            }

            // 2. Загружаем объявления
            console.log('🔍 Загружаем объявления...');
            const listingsResponse = await listingsAPI.getListings({
                page: 1,
                limit: 12,
            });

            console.log('🔍 Ответ listingsAPI:', listingsResponse);

            if (listingsResponse) {
                let listingsData = [];

                // Извлекаем данные из ответа
                if (listingsResponse.listings) {
                    listingsData = listingsResponse.listings;
                } else if (listingsResponse.data?.listings) {
                    listingsData = listingsResponse.data.listings;
                } else if (Array.isArray(listingsResponse.data)) {
                    listingsData = listingsResponse.data;
                } else if (Array.isArray(listingsResponse)) {
                    listingsData = listingsResponse;
                }

                if (Array.isArray(listingsData) && listingsData.length > 0) {
                    console.log(`✅ Загружено объявлений: ${listingsData.length}`);

                    // Нормализуем каждое объявление
                    const normalizedListings = listingsData.map(normalizeListing);
                    console.log('✅ Нормализованные объявления:', normalizedListings[0]);

                    setListings(normalizedListings);
                }
            }
        } catch (err) {
            console.error('❌ Ошибка загрузки данных:', err);
            setError('Ошибка загрузки данных. Пожалуйста, обновите страницу.');
        } finally {
            setLoading(false);
        }
    };

    const filteredListings =
        filter === 'all'
            ? listings
            : listings.filter((listing) =>
                  listing.category.toLowerCase().includes(filter.toLowerCase()),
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
                            <button className="btn btn-primary" onClick={loadData}>
                                {loading ? (
                                    <>
                                        <i className="fas fa-spinner fa-spin"></i>
                                        Загрузка...
                                    </>
                                ) : (
                                    <>
                                        Начать покупки
                                        <i className="fas fa-arrow-right"></i>
                                    </>
                                )}
                            </button>
                            <button className="btn btn-outline" onClick={loadData}>
                                <i className="fas fa-sync-alt"></i>
                                Обновить
                            </button>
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
                        <div className="loading">
                            <i className="fas fa-spinner fa-spin"></i>
                            Загрузка категорий...
                        </div>
                    ) : categories.length === 0 ? (
                        <div className="empty-state">
                            <i className="fas fa-inbox"></i>
                            <h4>Нет категорий</h4>
                            <p>Категории не загрузились. Попробуйте обновить.</p>
                        </div>
                    ) : (
                        <div className="category-grid">
                            {categories.slice(0, 10).map((category) => (
                              
                                <div
                                    key={category.id}
                                    className="category-card"
                                    onClick={() => setFilter(category.name.toLowerCase())}
                                    style={{ cursor: 'pointer' }}>
                                    <div className="category-icon">
                                        <i className={category.icon || 'fas fa-folder'}></i>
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
                            Все
                        </button>
                        {categories.slice(0, 5).map((category) => (
                            <button
                                key={category.id}
                                className={`filter-btn ${
                                    filter === category.name.toLowerCase() ? 'active' : ''
                                }`}
                                onClick={() => setFilter(category.name.toLowerCase())}>
                                <i className={category.icon || 'fas fa-folder'}></i>
                                {category.name}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div className="loading">
                            <i className="fas fa-spinner fa-spin"></i>
                            Загрузка объявлений...
                        </div>
                    ) : error ? (
                        <div className="error-message">
                            <i className="fas fa-exclamation-triangle"></i>
                            {error}
                        </div>
                    ) : filteredListings.length === 0 ? (
                        <div className="empty-state">
                            <i className="fas fa-inbox"></i>
                            <h4>Нет объявлений</h4>
                            <p>Попробуйте выбрать другую категорию или обновить список</p>
                            <button
                                className="btn btn-primary"
                                onClick={loadData}
                                style={{ marginTop: '10px' }}>
                                <i className="fas fa-sync-alt"></i> Обновить
                            </button>
                        </div>
                    ) : (
                        <div className="listing-grid">
                            {filteredListings.map((listing) => (
                                <ListingCard
                                    key={listing.id}
                                    listing={listing}
                                    onBuyClick={handleAddToCart}
                                    onFavoriteClick={() => handleToggleFavorite(listing.id)}
                                    isFavorite={favorites?.includes(listing.id)}
                                />
                            ))}
                        </div>
                    )}

                    <div style={{ textAlign: 'center', marginTop: '40px' }}>
                        <button className="btn btn-outline" onClick={loadData}>
                            <i className="fas fa-sync-alt"></i> Обновить список
                        </button>
                    </div>
                </div>
            </section>

            {/* Как это работает */}
            <section className="process">
                <div className="container">
                    <h2 className="section-title">Как это работает?</h2>
                    <p
                        style={{
                            textAlign: 'center',
                            color: 'var(--gray-500)',
                            marginBottom: '40px',
                            maxWidth: '600px',
                            marginLeft: 'auto',
                            marginRight: 'auto',
                        }}>
                        Простой и безопасный процесс покупки аккаунтов
                    </p>

                    <div className="process-steps">
                        {[
                            {
                                icon: 'fa-search',
                                title: 'Выберите аккаунт',
                                desc: 'Найдите подходящий аккаунт с помощью фильтров',
                            },
                            {
                                icon: 'fa-lock',
                                title: 'Безопасная оплата',
                                desc: 'Оплата удерживается системой до передачи',
                            },
                            {
                                icon: 'fa-key',
                                title: 'Получите доступ',
                                desc: 'Мгновенная передача данных после оплаты',
                            },
                            {
                                icon: 'fa-shield-alt',
                                title: 'Гарантия 30 дней',
                                desc: 'Полная гарантия возврата средств',
                            },
                        ].map((step, index) => (
                            <div key={index} className="process-step">
                                <div className="step-icon">
                                    <i className={`fas ${step.icon}`}></i>
                                </div>
                                <div className="step-title">{step.title}</div>
                                <p style={{ color: 'var(--gray-500)', fontSize: '14px' }}>
                                    {step.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
