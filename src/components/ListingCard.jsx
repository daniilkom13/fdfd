import React, { useState } from 'react';

const ListingCard = ({ listing, onBuyClick, onFavoriteClick, isFavorite }) => {
    const [isBuying, setIsBuying] = useState(false);
    const [isAdded, setIsAdded] = useState(false);

    const handleBuyClick = () => {
        setIsBuying(true);

        setTimeout(() => {
            setIsBuying(false);
            setIsAdded(true);
            onBuyClick(listing);

            setTimeout(() => {
                setIsAdded(false);
            }, 2000);
        }, 800);
    };

    const handleFavoriteClick = () => {
        onFavoriteClick(listing.id);
    };

    return (
        <div className="listing-card">
            <div className="listing-header" style={{ background: listing.gradient }}>
                <div className="listing-badges">
                    {listing.badges?.map((badge, index) => (
                        <span
                            key={index}
                            className={`badge ${
                                badge === 'verified' ? 'badge-verified' : 'badge-warranty'
                            }`}>
                            <i
                                className={`fas fa-${
                                    badge === 'verified' ? 'check' : 'shield-alt'
                                }`}></i>
                            {badge === 'verified' ? 'Проверено' : 'Гарантия'}
                        </span>
                    ))}
                </div>
                <div className="listing-game">
                    <i className={listing.icon}></i>
                    {listing.category}
                </div>
                <div className="listing-title">{listing.title}</div>
                <div className="listing-price">${listing.price}</div>
            </div>

            <div className="listing-content">
                <div className="listing-details">
                    {listing.details?.map((detail, index) => (
                        <div key={index} className="detail-item">
                            <span className="detail-label">{detail.label}:</span>
                            <span className="detail-value">{detail.value}</span>
                        </div>
                    ))}
                </div>

                <div className="listing-footer">
                    <div className="seller-info">
                        <div
                            className="seller-avatar"
                            style={{ background: listing.seller?.color }}>
                            {listing.seller?.avatar}
                        </div>
                        <div>
                            <div className="seller-name">{listing.seller?.name}</div>
                            <div className="seller-rating">
                                <i className="fas fa-star"></i> {listing.seller?.rating}
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                            className={`btn ${isAdded ? 'btn-success' : 'btn-primary'}`}
                            onClick={handleBuyClick}
                            disabled={isBuying || isAdded}
                            style={{ padding: '8px 20px', fontSize: '13px' }}>
                            {isBuying ? (
                                <i className="fas fa-spinner fa-spin"></i>
                            ) : isAdded ? (
                                <>
                                    <i className="fas fa-check"></i> Добавлено
                                </>
                            ) : (
                                'Купить'
                            )}
                        </button>

                        <button className="btn btn-outline" onClick={handleFavoriteClick}>
                            <i
                                className="fas fa-heart"
                                style={{ color: isFavorite ? '#ff4757' : '' }}></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ListingCard;
