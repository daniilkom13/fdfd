// components/AccountDataForm.jsx
import React, { useState } from 'react';
import { EncryptionService } from '../services/encryptionService';

const AccountDataForm = ({ onSave, onCancel, initialData }) => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const [accountData, setAccountData] = useState(
        initialData || {
            login: '',
            email: '',
            password: '',
            confirmPassword: '',
            twoFactorEnabled: false,
            twoFactorType: 'authenticator', // 'authenticator', 'sms', 'email'
            twoFactorSecret: '',
            recoveryCodes: ['', '', '', '', '', '', '', ''],
            additionalInfo: '',
            changePasswordInstructions: '',
            // Настройки безопасности
            encryptionLevel: 'high', // 'high', 'medium', 'low'
            autoExpire: true,
            expireAfterDays: 3,
            maxAccessAttempts: 5,
        },
    );

    const [generatedKey, setGeneratedKey] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showTwoFactor, setShowTwoFactor] = useState(false);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setAccountData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));

        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: null }));
        }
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
        const newErrors = {};

        if (!accountData.login.trim()) {
            newErrors.login = 'Введите логин или email';
        }

        if (!accountData.password.trim()) {
            newErrors.password = 'Введите пароль';
        } else if (accountData.password.length < 6) {
            newErrors.password = 'Пароль слишком короткий (минимум 6 символов)';
        }

        if (accountData.password !== accountData.confirmPassword) {
            newErrors.confirmPassword = 'Пароли не совпадают';
        }

        if (accountData.twoFactorEnabled && !accountData.twoFactorSecret.trim()) {
            newErrors.twoFactorSecret = 'Введите секрет 2FA';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateStep2 = () => {
        const newErrors = {};

        if (accountData.twoFactorEnabled) {
            const emptyCodes = accountData.recoveryCodes.filter((code) => !code.trim());
            if (emptyCodes.length > 0) {
                newErrors.recoveryCodes = 'Заполните все резервные коды';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const generateEncryptionKey = () => {
        const key = EncryptionService.generateKeyPair();
        setGeneratedKey(key);

        // Автоматически шифруем пароль и 2FA секрет
        const encryptedData = {
            ...accountData,
            encryptedPassword: EncryptionService.encryptData(accountData.password, key.publicKey),
            encryptedTwoFactorSecret:
                accountData.twoFactorEnabled && accountData.twoFactorSecret
                    ? EncryptionService.encryptData(accountData.twoFactorSecret, key.publicKey)
                    : null,
            encryptedRecoveryCodes: accountData.twoFactorEnabled
                ? accountData.recoveryCodes.map((code) =>
                      EncryptionService.encryptData(code, key.publicKey),
                  )
                : [],
            // Удаляем plain text пароли
            password: undefined,
            confirmPassword: undefined,
            twoFactorSecret: undefined,
            recoveryCodes: undefined,
        };

        setAccountData(encryptedData);

        return key;
    };

    const handleSubmit = async () => {
        if (step === 1) {
            if (validateStep1()) {
                // Генерируем ключ шифрования
                generateEncryptionKey();
                setStep(2);
            }
        } else if (step === 2) {
            if (validateStep2()) {
                setLoading(true);
                try {
                    // Шифруем все чувствительные данные
                    const finalData = {
                        ...accountData,
                        // Добавляем метаданные шифрования
                        encryptionMetadata: {
                            keyId: generatedKey.id,
                            algorithm: 'AES-256-CBC',
                            createdAt: new Date().toISOString(),
                        },
                        // Указываем настройки безопасности
                        securitySettings: {
                            autoExpire: accountData.autoExpire,
                            expireAfterDays: accountData.expireAfterDays,
                            maxAccessAttempts: accountData.maxAccessAttempts,
                            encryptionLevel: accountData.encryptionLevel,
                        },
                    };

                    onSave(finalData);
                } catch (error) {
                    console.error('Error processing account data:', error);
                    alert('Ошибка при обработке данных');
                } finally {
                    setLoading(false);
                }
            }
        }
    };

    const Step1Form = () => (
        <div className="account-form-step">
            <div className="form-header">
                <h3>Данные для входа в аккаунт</h3>
                <p className="form-description">
                    Эти данные будут зашифрованы и автоматически переданы покупателю после оплаты.
                </p>
            </div>

            <div className="security-notice important">
                <i className="fas fa-shield-alt"></i>
                <div>
                    <strong>Важная информация:</strong> Все введенные данные будут автоматически
                    зашифрованы. После сохранения вы не сможете их просмотреть или изменить.
                </div>
            </div>

            <div className="form-group">
                <label htmlFor="login">Логин или Email *</label>
                <input
                    type="text"
                    id="login"
                    name="login"
                    value={accountData.login}
                    onChange={handleInputChange}
                    placeholder="username или user@example.com"
                    className={errors.login ? 'error' : ''}
                />
                {errors.login && <div className="error-message">{errors.login}</div>}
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
                <div className="field-hint">Используется для восстановления пароля</div>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label htmlFor="password">Пароль *</label>
                    <div className="password-input">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            id="password"
                            name="password"
                            value={accountData.password}
                            onChange={handleInputChange}
                            placeholder="Текущий пароль аккаунта"
                            className={errors.password ? 'error' : ''}
                        />
                        <button
                            type="button"
                            className="show-password"
                            onClick={() => setShowPassword(!showPassword)}>
                            <i className={`fas fa-eye${showPassword ? '-slash' : ''}`}></i>
                        </button>
                    </div>
                    {errors.password && <div className="error-message">{errors.password}</div>}
                </div>

                <div className="form-group">
                    <label htmlFor="confirmPassword">Подтвердите пароль *</label>
                    <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={accountData.confirmPassword}
                        onChange={handleInputChange}
                        placeholder="Повторите пароль"
                        className={errors.confirmPassword ? 'error' : ''}
                    />
                    {errors.confirmPassword && (
                        <div className="error-message">{errors.confirmPassword}</div>
                    )}
                </div>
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

            {accountData.twoFactorEnabled && (
                <>
                    <div className="form-group">
                        <label htmlFor="twoFactorType">Тип 2FA</label>
                        <select
                            id="twoFactorType"
                            name="twoFactorType"
                            value={accountData.twoFactorType}
                            onChange={handleInputChange}>
                            <option value="authenticator">Аутентификатор (Google, Authy)</option>
                            <option value="sms">SMS</option>
                            <option value="email">Email</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="twoFactorSecret">Секрет 2FA или код восстановления *</label>
                        <div className="password-input">
                            <textarea
                                id="twoFactorSecret"
                                name="twoFactorSecret"
                                value={accountData.twoFactorSecret}
                                onChange={handleInputChange}
                                placeholder={
                                    accountData.twoFactorType === 'authenticator'
                                        ? 'Секретный ключ (например: JBSWY3DPEHPK3PXP)'
                                        : accountData.twoFactorType === 'sms'
                                        ? 'Номер телефона для SMS'
                                        : 'Email для кодов'
                                }
                                rows={3}
                                className={errors.twoFactorSecret ? 'error' : ''}
                            />
                            <button
                                type="button"
                                className="show-password"
                                onClick={() => setShowTwoFactor(!showTwoFactor)}>
                                <i className={`fas fa-eye${showTwoFactor ? '-slash' : ''}`}></i>
                            </button>
                        </div>
                        {errors.twoFactorSecret && (
                            <div className="error-message">{errors.twoFactorSecret}</div>
                        )}
                        <div className="field-hint">
                            {accountData.twoFactorType === 'authenticator'
                                ? 'Ключ из аутентификатора для настройки 2FA на новом устройстве'
                                : 'Контакт для получения кодов 2FA'}
                        </div>
                    </div>
                </>
            )}
        </div>
    );

    const Step2Form = () => (
        <div className="account-form-step">
            <div className="form-header">
                <h3>Дополнительная информация и безопасность</h3>
                <div className="encryption-status">
                    <i className="fas fa-lock"></i>
                    <span>Данные зашифрованы ключом: {generatedKey?.id?.slice(0, 8)}...</span>
                </div>
            </div>

            {accountData.twoFactorEnabled && (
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
                    {errors.recoveryCodes && (
                        <div className="error-message">{errors.recoveryCodes}</div>
                    )}
                    <div className="field-hint">
                        Заполните все 8 резервных кодов. Каждый код можно использовать один раз.
                    </div>
                </div>
            )}

            <div className="form-group">
                <label htmlFor="additionalInfo">Дополнительная информация об аккаунте</label>
                <textarea
                    id="additionalInfo"
                    name="additionalInfo"
                    value={accountData.additionalInfo}
                    onChange={handleInputChange}
                    placeholder="Привязанные сервисы, история покупок, особенности аккаунта, ограничения..."
                    rows={4}
                />
                <div className="field-hint">
                    Эта информация поможет покупателю лучше понять особенности аккаунта
                </div>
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
                    Рекомендуем покупателям менять пароль сразу после получения аккаунта
                </div>
            </div>

            <div className="security-settings">
                <h4>Настройки безопасности</h4>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="encryptionLevel">Уровень шифрования</label>
                        <select
                            id="encryptionLevel"
                            name="encryptionLevel"
                            value={accountData.encryptionLevel}
                            onChange={handleInputChange}>
                            <option value="high">Высокий (AES-256)</option>
                            <option value="medium">Средний (AES-192)</option>
                            <option value="low">Базовый (AES-128)</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="expireAfterDays">Срок действия данных (дней)</label>
                        <select
                            id="expireAfterDays"
                            name="expireAfterDays"
                            value={accountData.expireAfterDays}
                            onChange={handleInputChange}>
                            <option value="1">1 день</option>
                            <option value="3">3 дня</option>
                            <option value="7">7 дней</option>
                            <option value="14">14 дней</option>
                            <option value="30">30 дней</option>
                        </select>
                    </div>
                </div>

                <div className="form-group checkbox-group">
                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            name="autoExpire"
                            checked={accountData.autoExpire}
                            onChange={handleInputChange}
                        />
                        <span className="checkbox-custom"></span>
                        <span className="checkbox-text">
                            Автоматически удалять данные после истечения срока
                        </span>
                    </label>
                </div>

                <div className="form-group">
                    <label htmlFor="maxAccessAttempts">
                        Максимальное количество попыток доступа
                    </label>
                    <input
                        type="number"
                        id="maxAccessAttempts"
                        name="maxAccessAttempts"
                        value={accountData.maxAccessAttempts}
                        onChange={handleInputChange}
                        min="1"
                        max="10"
                    />
                    <div className="field-hint">
                        После превышения лимита доступ к данным будет заблокирован
                    </div>
                </div>
            </div>

            <div className="final-confirmation">
                <div className="confirmation-item">
                    <input type="checkbox" id="confirmOwnership" required />
                    <label htmlFor="confirmOwnership">
                        Я подтверждаю, что являюсь законным владельцем этого аккаунта и имею право
                        его продавать
                    </label>
                </div>

                <div className="confirmation-item">
                    <input type="checkbox" id="confirmAccuracy" required />
                    <label htmlFor="confirmAccuracy">
                        Я подтверждаю, что все предоставленные данные являются точными и актуальными
                    </label>
                </div>

                <div className="confirmation-item">
                    <input type="checkbox" id="confirmEncryption" required />
                    <label htmlFor="confirmEncryption">
                        Я понимаю, что данные будут зашифрованы и после сохранения их невозможно
                        будет изменить
                    </label>
                </div>
            </div>
        </div>
    );

    return (
        <div className="account-data-form-modal">
            <div className="modal-header">
                <h2>Данные аккаунта для мгновенной доставки</h2>
                <button onClick={onCancel} className="modal-close">
                    <i className="fas fa-times"></i>
                </button>
            </div>

            <div className="form-steps">
                <div className={`step ${step >= 1 ? 'active' : ''}`}>
                    <div className="step-number">1</div>
                    <div className="step-label">Основные данные</div>
                </div>
                <div className={`step ${step >= 2 ? 'active' : ''}`}>
                    <div className="step-number">2</div>
                    <div className="step-label">Дополнительно</div>
                </div>
            </div>

            <div className="modal-body">{step === 1 ? <Step1Form /> : <Step2Form />}</div>

            <div className="modal-footer">
                <button onClick={onCancel} className="btn btn-outline" disabled={loading}>
                    Отмена
                </button>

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
                            Обработка...
                        </>
                    ) : step === 2 ? (
                        'Сохранить данные'
                    ) : (
                        'Продолжить'
                    )}
                </button>
            </div>
        </div>
    );
};

export default AccountDataForm;
