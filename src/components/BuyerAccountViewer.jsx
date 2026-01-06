// components/BuyerAccountViewer.jsx
import React, { useState, useEffect } from 'react';
import { ordersAPI } from '../services/api';
import { EncryptionService } from '../services/encryptionService';

const BuyerAccountViewer = ({ order }) => {
    const [accountData, setAccountData] = useState(null);
    const [decryptedData, setDecryptedData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [show2FASecret, setShow2FASecret] = useState(false);
    const [copiedField, setCopiedField] = useState('');
    const [privateKey, setPrivateKey] = useState('');

    // Загружаем данные аккаунта
    useEffect(() => {
        fetchAccountData();

        // Пытаемся получить приватный ключ из localStorage
        const savedKey = localStorage.getItem(`order_key_${order.id}`);
        if (savedKey) {
            setPrivateKey(savedKey);
        }
    }, [order]);

    const fetchAccountData = async () => {
        setLoading(true);
        try {
            const response = await ordersAPI.getAccountData(order.id);
            setAccountData(response.data);

            // Если есть приватный ключ, пытаемся расшифровать
            if (privateKey && response.data.encryptedPassword) {
                tryDecryptData(response.data);
            }
        } catch (error) {
            console.error('Error fetching account data:', error);
            setError('Ошибка загрузки данных аккаунта');
        } finally {
            setLoading(false);
        }
    };

    // Генерация ключа для расшифровки
    const generateDecryptionKey = async () => {
        try {
            // Запрашиваем ключ у сервера (он пришлет зашифрованный ключом покупателя)
            const response = await ordersAPI.requestDecryptionKey(order.id);

            // Сохраняем ключ локально
            localStorage.setItem(`order_key_${order.id}`, response.key);
            setPrivateKey(response.key);

            // Пытаемся расшифровать данные
            if (accountData) {
                tryDecryptData(accountData);
            }
        } catch (error) {
            console.error('Error generating key:', error);
            setError('Ошибка генерации ключа расшифровки');
        }
    };

    const tryDecryptData = (encryptedData) => {
        try {
            const decrypted = {
                login: encryptedData.login,
                email: encryptedData.email,
                password: EncryptionService.decryptData(
                    encryptedData.encryptedPassword,
                    privateKey,
                ),
                twoFactorSecret: encryptedData.encryptedTwoFactorSecret
                    ? EncryptionService.decryptData(
                          encryptedData.encryptedTwoFactorSecret,
                          privateKey,
                      )
                    : null,
                recoveryCodes:
                    encryptedData.encryptedRecoveryCodes?.map((code) =>
                        EncryptionService.decryptData(code, privateKey),
                    ) || [],
                additionalInfo: encryptedData.additionalInfo,
                changePasswordInstructions: encryptedData.changePasswordInstructions,
            };

            setDecryptedData(decrypted);

            // Отмечаем как просмотренные
            markAsViewed();
        } catch (error) {
            console.error('Decryption error:', error);
            setError('Неверный ключ расшифровки. Попробуйте снова.');
        }
    };

    const markAsViewed = async () => {
        try {
            await ordersAPI.markAccountDataAsViewed(order.id);
        } catch (error) {
            console.error('Error marking as viewed:', error);
        }
    };

    const copyToClipboard = async (text, fieldName) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedField(fieldName);

            // Сбрасываем через 2 секунды
            setTimeout(() => setCopiedField(''), 2000);

            // Логируем действие
            await ordersAPI.logAccess(order.id, 'copy', fieldName);
        } catch (error) {
            console.error('Copy error:', error);
        }
    };

    const confirmReceipt = async () => {
        setLoading(true);
        try {
            await ordersAPI.confirmDelivery(order.id);
            showSuccessNotification('Получение подтверждено! Средства переведены продавцу.');

            // Перенаправляем на страницу отзыва
            setTimeout(() => {
                window.location.href = `/reviews/create/${order.id}`;
            }, 2000);
        } catch (error) {
            console.error('Error confirming receipt:', error);
            setError('Ошибка подтверждения получения');
        } finally {
            setLoading(false);
        }
    };

    const openDispute = () => {
        const reason = prompt('Укажите причину спора:');
        if (reason) {
            ordersAPI.openDispute(order.id, reason);
            alert('Спор открыт. Администрация свяжется с вами.');
        }
    };

    if (loading && !accountData) {
        return (
            <div className="loading-account">
                <i className="fas fa-spinner fa-spin"></i>
                <p>Загрузка данных аккаунта...</p>
            </div>
        );
    }

    if (!accountData) {
        return (
            <div className="no-account-data">
                <i className="fas fa-clock"></i>
                <h3>Ожидание данных от продавца</h3>
                <p>Продавец передаст данные аккаунта в течение {order.deliveryTime} часов</p>
            </div>
        );
    }

    if (!decryptedData) {
        return (
            <div className="decryption-required">
                <div className="decryption-header">
                    <i className="fas fa-lock"></i>
                    <h3>Данные аккаунта защищены</h3>
                    <p>Для просмотра данных необходимо сгенерировать ключ доступа</p>
                </div>

                <div className="decryption-info">
                    <div className="info-card">
                        <i className="fas fa-shield-alt"></i>
                        <h4>Безопасная передача</h4>
                        <p>Данные зашифрованы и доступны только вам</p>
                    </div>

                    <div className="info-card">
                        <i className="fas fa-history"></i>
                        <h4>Одноразовый доступ</h4>
                        <p>Ключ действует 24 часа с момента генерации</p>
                    </div>

                    <div className="info-card">
                        <i className="fas fa-eye-slash"></i>
                        <h4>Конфиденциальность</h4>
                        <p>Продавец не видит ваш ключ доступа</p>
                    </div>
                </div>

                <button
                    onClick={generateDecryptionKey}
                    className="btn btn-primary btn-large"
                    disabled={loading}>
                    {loading ? (
                        <>
                            <i className="fas fa-spinner fa-spin"></i>
                            Генерация ключа...
                        </>
                    ) : (
                        <>
                            <i className="fas fa-key"></i>
                            Получить доступ к данным
                        </>
                    )}
                </button>

                <div className="security-notice">
                    <i className="fas fa-exclamation-triangle"></i>
                    <p>
                        После получения данных рекомендуется сразу сменить пароль и включить
                        двухфакторную аутентификацию.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="buyer-account-viewer">
            <div className="viewer-header">
                <h3>Данные аккаунта</h3>
                <div className="viewer-status">
                    <span className="status-badge delivered">
                        <i className="fas fa-check-circle"></i>
                        Данные получены
                    </span>
                    <span className="view-time">
                        <i className="fas fa-eye"></i>
                        Просмотрено{' '}
                        {accountData.viewedAt
                            ? new Date(accountData.viewedAt).toLocaleTimeString()
                            : 'только что'}
                    </span>
                </div>
            </div>

            {error && (
                <div className="alert alert-error">
                    <i className="fas fa-exclamation-circle"></i>
                    {error}
                </div>
            )}

            <div className="account-details">
                {/* Логин */}
                <div className="detail-section">
                    <div className="detail-header">
                        <h4>
                            <i className="fas fa-user"></i> Логин для входа
                        </h4>
                        <button
                            onClick={() => copyToClipboard(decryptedData.login, 'login')}
                            className="btn-copy">
                            <i className="fas fa-copy"></i>
                            {copiedField === 'login' ? 'Скопировано!' : 'Копировать'}
                        </button>
                    </div>
                    <div className="detail-value">{decryptedData.login}</div>
                </div>

                {/* Email */}
                {decryptedData.email && (
                    <div className="detail-section">
                        <div className="detail-header">
                            <h4>
                                <i className="fas fa-envelope"></i> Email аккаунта
                            </h4>
                            <button
                                onClick={() => copyToClipboard(decryptedData.email, 'email')}
                                className="btn-copy">
                                <i className="fas fa-copy"></i>
                                {copiedField === 'email' ? 'Скопировано!' : 'Копировать'}
                            </button>
                        </div>
                        <div className="detail-value">{decryptedData.email}</div>
                    </div>
                )}

                {/* Пароль */}
                <div className="detail-section password-section">
                    <div className="detail-header">
                        <h4>
                            <i className="fas fa-key"></i> Пароль
                        </h4>
                        <div className="password-actions">
                            <button
                                onClick={() => setShowPassword(!showPassword)}
                                className="btn-toggle">
                                <i className={`fas fa-eye${showPassword ? '-slash' : ''}`}></i>
                                {showPassword ? 'Скрыть' : 'Показать'}
                            </button>
                            <button
                                onClick={() => copyToClipboard(decryptedData.password, 'password')}
                                className="btn-copy">
                                <i className="fas fa-copy"></i>
                                {copiedField === 'password' ? 'Скопировано!' : 'Копировать'}
                            </button>
                        </div>
                    </div>
                    <div className="detail-value password-value">
                        {showPassword ? decryptedData.password : '••••••••••••'}
                    </div>
                </div>

                {/* 2FA Секрет */}
                {decryptedData.twoFactorSecret && (
                    <div className="detail-section">
                        <div className="detail-header">
                            <h4>
                                <i className="fas fa-mobile-alt"></i> Секрет 2FA
                            </h4>
                            <div className="password-actions">
                                <button
                                    onClick={() => setShow2FASecret(!show2FASecret)}
                                    className="btn-toggle">
                                    <i className={`fas fa-eye${show2FASecret ? '-slash' : ''}`}></i>
                                    {show2FASecret ? 'Скрыть' : 'Показать'}
                                </button>
                                <button
                                    onClick={() =>
                                        copyToClipboard(decryptedData.twoFactorSecret, '2fa')
                                    }
                                    className="btn-copy">
                                    <i className="fas fa-copy"></i>
                                    {copiedField === '2fa' ? 'Скопировано!' : 'Копировать'}
                                </button>
                            </div>
                        </div>
                        <div className="detail-value">
                            {show2FASecret ? decryptedData.twoFactorSecret : '••••••••••••••••••••'}
                        </div>
                        <div className="field-hint">
                            Используйте этот код для настройки аутентификатора (Google
                            Authenticator, Authy)
                        </div>
                    </div>
                )}

                {/* Резервные коды */}
                {decryptedData.recoveryCodes.length > 0 && (
                    <div className="detail-section">
                        <div className="detail-header">
                            <h4>
                                <i className="fas fa-file-code"></i> Резервные коды восстановления
                            </h4>
                            <button
                                onClick={() =>
                                    copyToClipboard(
                                        decryptedData.recoveryCodes.join('\n'),
                                        'recovery',
                                    )
                                }
                                className="btn-copy">
                                <i className="fas fa-copy"></i>
                                Скопировать все
                            </button>
                        </div>
                        <div className="recovery-codes">
                            {decryptedData.recoveryCodes.map((code, index) => (
                                <div key={index} className="recovery-code">
                                    <span className="code-number">{index + 1}.</span>
                                    <span className="code-value">{code}</span>
                                    <button
                                        onClick={() => copyToClipboard(code, `recovery-${index}`)}
                                        className="btn-copy-small">
                                        <i className="fas fa-copy"></i>
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className="field-hint">
                            Сохраните эти коды в безопасном месте. Каждый код можно использовать
                            один раз.
                        </div>
                    </div>
                )}

                {/* Дополнительная информация */}
                {decryptedData.additionalInfo && (
                    <div className="detail-section">
                        <h4>
                            <i className="fas fa-info-circle"></i> Дополнительная информация
                        </h4>
                        <div className="detail-value text-content">
                            {decryptedData.additionalInfo}
                        </div>
                    </div>
                )}

                {/* Инструкции по смене пароля */}
                {decryptedData.changePasswordInstructions && (
                    <div className="detail-section">
                        <h4>
                            <i className="fas fa-user-shield"></i> Как сменить пароль
                        </h4>
                        <div className="detail-value text-content">
                            {decryptedData.changePasswordInstructions}
                        </div>
                    </div>
                )}
            </div>

            <div className="viewer-actions">
                <div className="action-warning">
                    <i className="fas fa-exclamation-triangle"></i>
                    <div>
                        <strong>ВАЖНО:</strong> Рекомендуем сразу сменить пароль и включить
                        двухфакторную аутентификацию. После смены пароля данные в этой системе
                        станут недействительны.
                    </div>
                </div>

                <div className="action-buttons">
                    <button
                        onClick={confirmReceipt}
                        className="btn btn-success"
                        disabled={loading || accountData.isPasswordChanged}>
                        {loading ? (
                            <>
                                <i className="fas fa-spinner fa-spin"></i>
                                Подтверждение...
                            </>
                        ) : (
                            <>
                                <i className="fas fa-check"></i>
                                Подтвердить получение
                            </>
                        )}
                    </button>

                    <button
                        onClick={() => {
                            if (
                                confirm(
                                    'Вы уверены, что хотите открыть спор? Это остановит перевод средств продавцу.',
                                )
                            ) {
                                openDispute();
                            }
                        }}
                        className="btn btn-warning">
                        <i className="fas fa-exclamation-triangle"></i>
                        Открыть спор
                    </button>

                    <button
                        onClick={() => {
                            localStorage.setItem('account_backup', JSON.stringify(decryptedData));
                            alert('Резервная копия сохранена локально');
                        }}
                        className="btn btn-outline">
                        <i className="fas fa-download"></i>
                        Сохранить локально
                    </button>
                </div>
            </div>

            <div className="access-log">
                <h4>
                    <i className="fas fa-history"></i> История доступа
                </h4>
                <div className="log-entries">
                    {accountData.accessLog?.map((entry, index) => (
                        <div key={index} className="log-entry">
                            <span className="log-time">
                                {new Date(entry.timestamp).toLocaleTimeString()}
                            </span>
                            <span className="log-action">
                                {entry.action === 'view'
                                    ? 'Просмотр'
                                    : entry.action === 'copy'
                                    ? 'Копирование'
                                    : 'Скачивание'}
                            </span>
                            <span className="log-field">
                                {entry.field ? `(${entry.field})` : ''}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default BuyerAccountViewer;
