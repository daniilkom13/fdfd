// src/components/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    <div className="footer-section">
                        <div className="logo">
                            <div className="logo-icon">
                                <i className="fas fa-shield-alt"></i>
                            </div>
                            <span>AccHub</span>
                        </div>
                        <p className="footer-description">
                            Безопасный маркетплейс для покупки и продажи аккаунтов
                        </p>
                    </div>

                    <div className="footer-section">
                        <h3 className="footer-title">Категории</h3>
                        <ul className="footer-links">
                            <li>
                                <Link to="/category/steam">Steam аккаунты</Link>
                            </li>
                            <li>
                                <Link to="/category/games">Игровые аккаунты</Link>
                            </li>
                            <li>
                                <Link to="/category/social">Социальные сети</Link>
                            </li>
                            <li>
                                <Link to="/category/subscriptions">Подписки</Link>
                            </li>
                        </ul>
                    </div>

                    <div className="footer-section">
                        <h3 className="footer-title">Помощь</h3>
                        <ul className="footer-links">
                            <li>
                                <Link to="/support">Поддержка</Link>
                            </li>
                            <li>
                                <Link to="/security">Безопасность</Link>
                            </li>
                            <li>
                                <Link to="/faq">FAQ</Link>
                            </li>
                            <li>
                                <Link to="/contact">Контакты</Link>
                            </li>
                        </ul>
                    </div>

                    <div className="footer-section">
                        <h3 className="footer-title">Контакты</h3>
                        <ul className="footer-links">
                            <li>
                                <a href="mailto:support@acchub.com">support@acchub.com</a>
                            </li>
                            <li>
                                <a href="https://t.me/acchub">Telegram канал</a>
                            </li>
                            <li>
                                <span>Поддержка 24/7</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} AccHub. Все права защищены.</p>
                    <div className="footer-bottom-links">
                        <Link to="/privacy">Политика конфиденциальности</Link>
                        <Link to="/terms">Условия использования</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
