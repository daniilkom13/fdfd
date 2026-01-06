// components/SellerDeliveryForm.jsx
import React, { useState, useEffect } from 'react';
import { ordersAPI } from '../services/api';
import { EncryptionService } from '../services/encryptionService';

const SellerDeliveryForm = ({ order, onSuccess }) => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Форма данных аккаунта
    const [accountData, setAccountData] = useState({
        login: '',
        email: '',
        password: '',
        twoFactorEnabled: false,
        twoFactorSecret: '',
        recoveryCodes: ['', '', '', '', '', '', '', ''],
        additionalInfo: '',
        changePasswordInstructions: '',
    });

    // Генерируем ключ шифрования при загрузке
    useEffect(() => {
        if (order?.buyerPublicKey) {
            // Ключ покупателя уже получен
        } else {
            // Запрашиваем публичный ключ покупателя
            fetchBuyerPublicKey();
        }
    }, [order]);

    const fetchBuyerPublicKey = async () => {
        try {
            const response = await ordersAPI.getBuyerPublicKey(order.id);
            // Сохраняем ключ для шифрования
        } catch (error) {
            console.error('Error fetching buyer key:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setAccountData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleRecoveryCodeChange = (index, value) => {
        const newCodes = [...accountData.recoveryCodes];
        newCodes[index] = value;
        setAccountData((prev) => ({
            ...prev,
            recoveryCodes: newCodes,
        }));
    };

    const validateStep1 = () => {
        if (!accountData.login.trim()) {
            setError('Введите логин');
            return false;
        }

        if (!accountData.password.trim()) {
            setError('Введите пароль');
            return false;
        }

        if (accountData.password.length < 6) {
            setError('Пароль слишком короткий');
            return false;
        }

        return true;
    };

    const validateStep2 = () => {
        // Проверяем, что все recovery codes заполнены если 2FA включен
        if (accountData.twoFactorEnabled) {
            if (!accountData.twoFactorSecret.trim()) {
                setError('Введите секрет 2FA');
                return false;
            }

            const emptyCodes = accountData.recoveryCodes.filter((code) => !code.trim());
            if (emptyCodes.length > 0) {
                setError('Заполните все резервные коды');
                return false;
            }
        }

        return true;
    };

    const handleSubmit = async () => {
        if (step === 1) {
            if (validateStep1()) {
                setStep(2);
                setError('');
            }
        } else if (step === 2) {
            if (validateStep2()) {
                await deliverAccountData();
            }
        }
    };

    const deliverAccountData = async () => {
        setLoading(true);
        setError('');

        try {
            // 1. Шифруем чувствительные данные
            const encryptedData = {
                ...accountData,
                // Шифруем пароль и 2FA секрет
                password: EncryptionService.encryptData(accountData.password, order.buyerPublicKey),
                twoFactorSecret: accountData.twoFactorEnabled
                    ? EncryptionService.encryptData(
                          accountData.twoFactorSecret,
                          order.buyerPublicKey,
                      )
                    : null,
                recoveryCodes: accountData.twoFactorEnabled
                    ? accountData.recoveryCodes.map((code) =>
                          EncryptionService.encryptData(code, order.buyerPublicKey),
                      )
                    : [],
            };

            // 2. Отправляем на сервер
            const response = await ordersAPI.deliverAccountData(order.id, encryptedData);

            // 3. Уведомляем покупателя
            await ordersAPI.notifyBuyer(order.id, 'Данные аккаунта готовы');

            onSuccess(response.data);

            showSuccessNotification('Данные аккаунта успешно переданы!');
        } catch (error) {
            console.error('Delivery error:', error);
            setError(error.response?.data?.message || 'Ошибка при передаче данных');
        } finally {
            setLoading(false);
        }
    };

    const Step1Form = () => (
        <div className="delivery-step">
            <h3>Основные данные аккаунта</h3>
            <p className="step-description">
                Введите данные для входа в аккаунт. Они будут зашифрованы и переданы только
                покупателю.
            </p>

            <div className="security-warning">
                <i className="fas fa-shield-alt"></i>
                <p>
                    <strong>Внимание!</strong> Эти данные будут автоматически зашифрованы. После
                    отправки вы не сможете их просмотреть.
                </p>
            </div>

            <div className="form-group">
                <label htmlFor="login">Логин или Email *</label>
                <input
                    type="text"
                    id="login"
                    name="login"
                    value={accountData.login}
                    onChange={handleInputChange}
                    placeholder="steam_username или user@example.com"
                    className={error.includes('логин') ? 'error' : ''}
                />
            </div>

            <div className="form-group">
                <label htmlFor="email">Email аккаунта (если отличается)</label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    value={accountData.email}
                    onChange={handleInputChange}
                    placeholder="account@example.com"
                />
            </div>

            <div className="form-group">
                <label htmlFor="password">Пароль *</label>
                <div className="password-input">
                    <input
                        type="password"
                        id="password"
                        name="password"
                        value={accountData.password}
                        onChange={handleInputChange}
                        placeholder="Текущий пароль аккаунта"
                        className={error.includes('пароль') ? 'error' : ''}
                    />
                    <button
                        type="button"
                        className="show-password"
                        onClick={() => {
                            const input = document.getElementById('password');
                            input.type = input.type === 'password' ? 'text' : 'password';
                        }}>
                        <i className="fas fa-eye"></i>
                    </button>
                </div>
                <div className="field-hint">Пароль будет зашифрован</div>
            </div>

            <div className="form-group checkbox-group">
                <label className="checkbox-label">
                    <input
                        type="checkbox"
                        name="twoFactorEnabled"
                        checked={accountData.twoFactorEnabled}
                        onChange={handleInputChange}
                    />
                    <span className="checkbox-custom"></span>
                    <span className="checkbox-text">
                        На аккаунте включена двухфакторная аутентификация (2FA)
                    </span>
                </label>
            </div>
        </div>
    );

    const Step2Form = () => (
        <div className="delivery-step">
            <h3>Дополнительная безопасность</h3>

            {accountData.twoFactorEnabled ? (
                <>
                    <div className="form-group">
                        <label htmlFor="twoFactorSecret">Секрет 2FA или код восстановления *</label>
                        <textarea
                            id="twoFactorSecret"
                            name="twoFactorSecret"
                            value={accountData.twoFactorSecret}
                            onChange={handleInputChange}
                            placeholder="Введите секретный ключ 2FA или код восстановления"
                            rows={3}
                            className={error.includes('2FA') ? 'error' : ''}
                        />
                        <div className="field-hint">
                            Это необходимо для настройки 2FA на новом устройстве
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Резервные коды восстановления *</label>
                        <div className="recovery-codes-grid">
                            {accountData.recoveryCodes.map((code, index) => (
                                <div key={index} className="recovery-code-input">
                                    <input
                                        type="text"
                                        value={code}
                                        onChange={(e) =>
                                            handleRecoveryCodeChange(index, e.target.value)
                                        }
                                        placeholder={`Код ${index + 1}`}
                                        maxLength={10}
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="field-hint">Все 8 кодов должны быть заполнены</div>
                    </div>
                </>
            ) : (
                <div className="info-message">
                    <i className="fas fa-info-circle"></i>
                    <p>
                        Если на аккаунте нет 2FA, рекомендуем покупателю включить её сразу после
                        входа.
                    </p>
                </div>
            )}

            <div className="form-group">
                <label htmlFor="additionalInfo">Дополнительная информация</label>
                <textarea
                    id="additionalInfo"
                    name="additionalInfo"
                    value={accountData.additionalInfo}
                    onChange={handleInputChange}
                    placeholder="Любая дополнительная информация об аккаунте: привязанные сервисы, история покупок, особенности..."
                    rows={4}
                />
            </div>

            <div className="form-group">
                <label htmlFor="changePasswordInstructions">Инструкции по смене пароля</label>
                <textarea
                    id="changePasswordInstructions"
                    name="changePasswordInstructions"
                    value={accountData.changePasswordInstructions}
                    onChange={handleInputChange}
                    placeholder="Пошаговая инструкция как сменить пароль в этом аккаунте..."
                    rows={3}
                />
                <div className="field-hint">
                    Рекомендуем покупателям менять пароль сразу после получения
                </div>
            </div>

            <div className="final-check">
                <h4>Подтверждение передачи</h4>
                <div className="check-item">
                    <input type="checkbox" id="confirm-transfer" required />
                    <label htmlFor="confirm-transfer">
                        Я подтверждаю, что передаю реальные данные аккаунта и являюсь его законным
                        владельцем
                    </label>
                </div>
                <div className="check-item">
                    <input type="checkbox" id="confirm-escrow" required />
                    <label htmlFor="confirm-escrow">
                        Я понимаю, что средства будут переведены мне только после подтверждения
                        получения покупателем
                    </label>
                </div>
            </div>
        </div>
    );

    return (
        <div className="seller-delivery-form">
            <div className="delivery-steps">
                <div className={`step ${step >= 1 ? 'active' : ''}`}>
                    <div className="step-number">1</div>
                    <div className="step-label">Данные для входа</div>
                </div>
                <div className={`step ${step >= 2 ? 'active' : ''}`}>
                    <div className="step-number">2</div>
                    <div className="step-label">Дополнительно</div>
                </div>
            </div>

            <div className="delivery-content">
                {error && (
                    <div className="alert alert-error">
                        <i className="fas fa-exclamation-circle"></i>
                        {error}
                    </div>
                )}

                {step === 1 ? <Step1Form /> : <Step2Form />}
            </div>

            <div className="delivery-actions">
                {step > 1 && (
                    <button
                        onClick={() => setStep(step - 1)}
                        className="btn btn-outline"
                        disabled={loading}>
                        Назад
                    </button>
                )}

                <button onClick={handleSubmit} className="btn btn-primary" disabled={loading}>
                    {loading ? (
                        <>
                            <i className="fas fa-spinner fa-spin"></i>
                            Отправка...
                        </>
                    ) : step === 2 ? (
                        'Передать данные покупателю'
                    ) : (
                        'Продолжить'
                    )}
                </button>
            </div>

            <div className="delivery-tips">
                <h4>
                    <i className="fas fa-lightbulb"></i> Советы по безопасной передаче:
                </h4>
                <ul>
                    <li>Убедитесь, что данные актуальны</li>
                    <li>Проверьте работоспособность аккаунта перед передачей</li>
                    <li>Не передавайте данные третьим лицам</li>
                    <li>После передачи рекомендуйте покупателю сменить пароль</li>
                    <li>Сохраняйте доказательства передачи (скриншоты переписки)</li>
                </ul>
            </div>
        </div>
    );
};

export default SellerDeliveryForm;
