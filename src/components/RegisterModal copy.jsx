import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

function RegisterModal({ onClose, onSwitchToLogin }) {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const { register } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Пароли не совпадают');
            return;
        }

        if (!acceptTerms) {
            setError('Необходимо принять условия использования');
            return;
        }

        setIsLoading(true);

        const result = await register({ username, email, password });

        if (result.success) {
            onClose();
        } else {
            setError(result.error || 'Ошибка регистрации');
        }

        setIsLoading(false);
    };

    return (
        <>
            <div className="modal-header">
                <button className="modal-close" onClick={onClose}>
                    <i className="fas fa-times"></i>
                </button>
                <div className="modal-icon">
                    <i className="fas fa-user-plus"></i>
                </div>
                <h2 className="modal-title">Регистрация</h2>
                <p className="modal-subtitle">Создайте новый аккаунт</p>
            </div>
            <div className="modal-body">
                {error && (
                    <div className="alert alert-error">
                        <i className="fas fa-exclamation-circle"></i>
                        {error}
                    </div>
                )}

                <form id="registerForm" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="registerUsername">
                            Имя пользователя
                        </label>
                        <input
                            type="text"
                            id="registerUsername"
                            className="form-input"
                            placeholder="Придумайте имя"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            disabled={isLoading}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="registerEmail">
                            Email
                        </label>
                        <input
                            type="email"
                            id="registerEmail"
                            className="form-input"
                            placeholder="your@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={isLoading}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="registerPassword">
                            Пароль
                        </label>
                        <div className="password-input-wrapper">
                            <input
                                type="password"
                                id="registerPassword"
                                className="form-input"
                                placeholder="Придумайте пароль"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="confirmPassword">
                            Подтвердите пароль
                        </label>
                        <div className="password-input-wrapper">
                            <input
                                type="password"
                                id="confirmPassword"
                                className="form-input"
                                placeholder="Повторите пароль"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    <div className="form-checkbox">
                        <input
                            type="checkbox"
                            id="acceptTerms"
                            checked={acceptTerms}
                            onChange={(e) => setAcceptTerms(e.target.checked)}
                            required
                            disabled={isLoading}
                        />
                        <label htmlFor="acceptTerms">
                            Я согласен с <a>условиями использования</a> и{' '}
                            <a>политикой конфиденциальности</a>
                        </label>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '14px' }}
                        disabled={isLoading}>
                        {isLoading ? (
                            <i className="fas fa-spinner fa-spin"></i>
                        ) : (
                            <>
                                <i className="fas fa-user-plus"></i>
                                Зарегистрироваться
                            </>
                        )}
                    </button>
                </form>
            </div>
            <div className="modal-footer">
                <p className="modal-footer-text">
                    Уже есть аккаунт?{' '}
                    <button type="button" onClick={onSwitchToLogin} disabled={isLoading}>
                        Войти
                    </button>
                </p>
            </div>
        </>
    );
}

export default RegisterModal;
