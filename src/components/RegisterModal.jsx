// components/RegisterModal.jsx - ИСПРАВЛЕННАЯ ВЕРСИЯ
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
    const [success, setSuccess] = useState(false);

    const { register } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess(false);

        console.log('📝 Register form submitted:', {
            username,
            email,
            passwordLength: password.length,
            confirmPasswordLength: confirmPassword.length,
            acceptTerms,
        });

        // Валидация
        if (!username.trim()) {
            setError('Введите имя пользователя');
            return;
        }

        if (!email.trim() || !email.includes('@')) {
            setError('Введите корректный email');
            return;
        }

        if (password.length < 6) {
            setError('Пароль должен быть минимум 6 символов');
            return;
        }

        if (password !== confirmPassword) {
            setError('Пароли не совпадают');
            return;
        }

        if (!acceptTerms) {
            setError('Необходимо принять условия использования');
            return;
        }

        setIsLoading(true);

        console.log('📝 Calling register function...');

        try {
            const result = await register({
                username: username.trim(),
                email: email.trim(),
                password: password,
            });

            console.log('📝 Register result:', result);

            if (result.success) {
                setSuccess(true);
                console.log('✅ Registration successful');

                // Показываем сообщение об успехе на 2 секунды
                setTimeout(() => {
                    onClose();
                    // Автоматически обновляем страницу чтобы применить авторизацию
                    window.location.reload();
                }, 2000);
            } else {
                console.error('❌ Registration failed:', result.error);
                setError(result.error || 'Ошибка регистрации');
            }
        } catch (error) {
            console.error('❌ Registration exception:', error);
            setError('Произошла непредвиденная ошибка: ' + error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <div className="modal-header">
                <button className="modal-close" onClick={onClose} disabled={isLoading || success}>
                    <i className="fas fa-times"></i>
                </button>
                <div className="modal-icon">
                    {success ? (
                        <i className="fas fa-check-circle" style={{ color: '#10b981' }}></i>
                    ) : (
                        <i className="fas fa-user-plus"></i>
                    )}
                </div>
                <h2 className="modal-title">{success ? 'Успешная регистрация!' : 'Регистрация'}</h2>
                <p className="modal-subtitle">
                    {success ? 'Аккаунт создан успешно!' : 'Создайте новый аккаунт'}
                </p>
            </div>

            <div className="modal-body">
                {success ? (
                    <div
                        className="success-message"
                        style={{
                            textAlign: 'center',
                            padding: '20px',
                            background: '#d1fae5',
                            borderRadius: '8px',
                            marginBottom: '20px',
                        }}>
                        <i
                            className="fas fa-check-circle"
                            style={{
                                fontSize: '48px',
                                color: '#10b981',
                                marginBottom: '15px',
                            }}></i>
                        <h3 style={{ color: '#065f46', margin: '10px 0' }}>Регистрация успешна!</h3>
                        <p style={{ color: '#047857' }}>
                            Вы будете автоматически перенаправлены...
                        </p>
                        <div
                            className="loading-spinner"
                            style={{
                                marginTop: '20px',
                            }}>
                            <i className="fas fa-spinner fa-spin"></i>
                        </div>
                    </div>
                ) : (
                    <>
                        {error && (
                            <div
                                className="alert alert-error"
                                style={{
                                    animation: 'shake 0.5s',
                                    marginBottom: '20px',
                                }}>
                                <i className="fas fa-exclamation-circle"></i>
                                {error}
                            </div>
                        )}

                        <form id="registerForm" onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label" htmlFor="registerUsername">
                                    Имя пользователя *
                                </label>
                                <input
                                    type="text"
                                    id="registerUsername"
                                    className="form-input"
                                    placeholder="Придумайте имя"
                                    value={username}
                                    onChange={(e) => {
                                        setUsername(e.target.value);
                                        if (error) setError('');
                                    }}
                                    required
                                    disabled={isLoading}
                                    minLength="3"
                                    maxLength="30"
                                    style={{
                                        borderColor: error && !username.trim() ? '#ef4444' : '',
                                    }}
                                />
                                <div className="form-hint">От 3 до 30 символов</div>
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="registerEmail">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    id="registerEmail"
                                    className="form-input"
                                    placeholder="your@email.com"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        if (error) setError('');
                                    }}
                                    required
                                    disabled={isLoading}
                                    style={{
                                        borderColor:
                                            error && (!email.trim() || !email.includes('@'))
                                                ? '#ef4444'
                                                : '',
                                    }}
                                />
                                <div className="form-hint">На этот email придет подтверждение</div>
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="registerPassword">
                                    Пароль *
                                </label>
                                <div className="password-input-wrapper">
                                    <input
                                        type="password"
                                        id="registerPassword"
                                        className="form-input"
                                        placeholder="Придумайте пароль"
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            if (error) setError('');
                                        }}
                                        required
                                        disabled={isLoading}
                                        minLength="6"
                                        style={{
                                            borderColor:
                                                error && password.length < 6 ? '#ef4444' : '',
                                        }}
                                    />
                                </div>
                                <div className="form-hint">Минимум 6 символов</div>
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="confirmPassword">
                                    Подтвердите пароль *
                                </label>
                                <div className="password-input-wrapper">
                                    <input
                                        type="password"
                                        id="confirmPassword"
                                        className="form-input"
                                        placeholder="Повторите пароль"
                                        value={confirmPassword}
                                        onChange={(e) => {
                                            setConfirmPassword(e.target.value);
                                            if (error) setError('');
                                        }}
                                        required
                                        disabled={isLoading}
                                        style={{
                                            borderColor:
                                                error && password !== confirmPassword
                                                    ? '#ef4444'
                                                    : '',
                                        }}
                                    />
                                </div>
                                {password && confirmPassword && password !== confirmPassword && (
                                    <div className="form-hint" style={{ color: '#ef4444' }}>
                                        Пароли не совпадают
                                    </div>
                                )}
                            </div>

                            <div
                                className="form-checkbox"
                                style={{
                                    borderColor: error && !acceptTerms ? '#ef4444' : '',
                                    padding: error && !acceptTerms ? '10px' : '0',
                                    borderRadius: error && !acceptTerms ? '6px' : '0',
                                    background: error && !acceptTerms ? '#fef2f2' : 'transparent',
                                }}>
                                <input
                                    type="checkbox"
                                    id="acceptTerms"
                                    checked={acceptTerms}
                                    onChange={(e) => {
                                        setAcceptTerms(e.target.checked);
                                        if (error) setError('');
                                    }}
                                    required
                                    disabled={isLoading}
                                />
                                <label htmlFor="acceptTerms">
                                    Я согласен с{' '}
                                    <a href="/terms" target="_blank" rel="noopener noreferrer">
                                        условиями использования
                                    </a>{' '}
                                    и{' '}
                                    <a href="/privacy" target="_blank" rel="noopener noreferrer">
                                        политикой конфиденциальности
                                    </a>
                                </label>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                style={{
                                    width: '100%',
                                    padding: '14px',
                                    marginTop: '20px',
                                    position: 'relative',
                                    opacity: isLoading ? 0.7 : 1,
                                }}
                                disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <i className="fas fa-spinner fa-spin"></i>
                                        Регистрация...
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-user-plus"></i>
                                        Зарегистрироваться
                                    </>
                                )}
                            </button>
                        </form>
                    </>
                )}
            </div>

            {!success && (
                <div className="modal-footer">
                    <p className="modal-footer-text">
                        Уже есть аккаунт?{' '}
                        <button
                            type="button"
                            onClick={onSwitchToLogin}
                            disabled={isLoading}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: '#4361ee',
                                cursor: 'pointer',
                                textDecoration: 'underline',
                                fontSize: 'inherit',
                                fontFamily: 'inherit',
                                padding: 0,
                            }}>
                            Войти
                        </button>
                    </p>
                </div>
            )}

            {/* Стили для анимации */}
            <style jsx>{`
                @keyframes shake {
                    0%,
                    100% {
                        transform: translateX(0);
                    }
                    10%,
                    30%,
                    50%,
                    70%,
                    90% {
                        transform: translateX(-5px);
                    }
                    20%,
                    40%,
                    60%,
                    80% {
                        transform: translateX(5px);
                    }
                }

                .form-hint {
                    font-size: 12px;
                    color: #666;
                    margin-top: 4px;
                }

                .success-message {
                    animation: fadeIn 0.5s ease-in;
                }

                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>
        </>
    );
}

export default RegisterModal;
