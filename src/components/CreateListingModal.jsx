// components/CreateListingModal.jsx
import React, { useState, useEffect } from 'react';
import { categories, getAllCategoryParameters } from '../data/categories';
import { listingsAPI } from '../services/api';
import AccountDataForm from './AccountDataForm';
import '../styles/CreateListingModal.css';

const CreateListingModal = ({ onClose, onSuccess }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: '',
        category: '',
        stock: 1,
        images: [],
        parameters: {},
        deliveryTime: 24, // часов
        warranty: 7, // дней
        // НОВОЕ: настройки передачи данных
        deliveryType: 'after_payment', // 'after_payment' или 'immediate'
        immediateDelivery: false, // Старая версия для совместимости
        accountData: null, // Данные аккаунта для immediate доставки
        requireBuyerVerification: false, // Требовать верификацию покупателя
    });
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [showAccountDataForm, setShowAccountDataForm] = useState(false);

    // Автоматически показываем форму данных при переключении на immediate
    useEffect(() => {
        if (formData.deliveryType === 'immediate' && !formData.accountData) {
            setShowAccountDataForm(true);
        }
    }, [formData.deliveryType, formData.accountData]);

    // Получаем все параметры выбранной категории
    const categoryParameters = selectedCategory ? getAllCategoryParameters(selectedCategory) : [];

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        // Очищаем ошибку при изменении
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: null }));
        }
    };

    const handleParameterChange = (paramId, value) => {
        setFormData((prev) => ({
            ...prev,
            parameters: {
                ...prev.parameters,
                [paramId]: value,
            },
        }));
    };

    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length + formData.images.length > 5) {
            alert('Максимум 5 изображений');
            return;
        }

        // Здесь должна быть загрузка на сервер
        // Для демо просто добавляем объекты URL
        const newImages = files.map((file) => ({
            file,
            preview: URL.createObjectURL(file),
            name: file.name,
        }));

        setFormData((prev) => ({
            ...prev,
            images: [...prev.images, ...newImages],
        }));
    };

    const removeImage = (index) => {
        const newImages = [...formData.images];
        URL.revokeObjectURL(newImages[index].preview);
        newImages.splice(index, 1);
        setFormData((prev) => ({ ...prev, images: newImages }));
    };

    // НОВОЕ: Обработка переключателя доставки
    const handleDeliveryTypeChange = (type) => {
        setFormData((prev) => ({
            ...prev,
            deliveryType: type,
            immediateDelivery: type === 'immediate',
        }));

        if (type === 'immediate' && !prev.accountData) {
            setShowAccountDataForm(true);
        }
    };

    // НОВОЕ: Сохранение данных аккаунта из формы
    const handleAccountDataSave = (accountData) => {
        setFormData((prev) => ({
            ...prev,
            accountData: accountData,
        }));
        setShowAccountDataForm(false);
    };

    // НОВОЕ: Удаление данных аккаунта
    const handleRemoveAccountData = () => {
        if (confirm('Удалить введенные данные аккаунта?')) {
            setFormData((prev) => ({
                ...prev,
                accountData: null,
            }));
        }
    };

    const validateStep1 = () => {
        const newErrors = {};

        if (!formData.title.trim()) newErrors.title = 'Введите название';
        if (formData.title.length < 10)
            newErrors.title = 'Название слишком короткое (минимум 10 символов)';
        if (formData.title.length > 100)
            newErrors.title = 'Название слишком длинное (максимум 100 символов)';

        if (!formData.description.trim()) newErrors.description = 'Введите описание';
        if (formData.description.length < 50)
            newErrors.description = 'Описание слишком короткое (минимум 50 символов)';

        if (!formData.price || parseFloat(formData.price) <= 0)
            newErrors.price = 'Укажите корректную цену';

        if (!formData.category) newErrors.category = 'Выберите категорию';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateStep2 = () => {
        // Валидация параметров в зависимости от типа
        const newErrors = {};

        categoryParameters.forEach((param) => {
            const value = formData.parameters[param.id];

            if (param.required && (value === undefined || value === '')) {
                newErrors[param.id] = `Поле "${param.name}" обязательно`;
            }

            if (param.type === 'number' && value !== undefined && value !== '') {
                const numValue = parseFloat(value);
                if (param.min !== undefined && numValue < param.min) {
                    newErrors[param.id] = `Минимальное значение: ${param.min}`;
                }
                if (param.max !== undefined && numValue > param.max) {
                    newErrors[param.id] = `Максимальное значение: ${param.max}`;
                }
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (step === 1) {
            if (validateStep1()) {
                // Если выбран immediate delivery, но данные не введены
                if (formData.deliveryType === 'immediate' && !formData.accountData) {
                    setShowAccountDataForm(true);
                    return;
                }

                setStep(2);
            }
        } else if (step === 2) {
            if (validateStep2()) {
                await createListing();
            }
        }
    };

    const createListing = async () => {
        setLoading(true);

        try {
            // Подготавливаем данные для отправки
            const listingData = {
                ...formData,
                price: parseFloat(formData.price),
                stock: parseInt(formData.stock),
                deliveryTime: parseInt(formData.deliveryTime),
                warranty: parseInt(formData.warranty),
                parameters: JSON.stringify(formData.parameters),
                // НОВОЕ: Добавляем данные аккаунта если immediate delivery
                accountData:
                    formData.deliveryType === 'immediate'
                        ? JSON.stringify(formData.accountData)
                        : null,
                deliveryType: formData.deliveryType,
                requireBuyerVerification: formData.requireBuyerVerification,
            };

            // Удаляем ненужные поля
            delete listingData.immediateDelivery;

            const response = await listingsAPI.create(listingData);

            onSuccess(response.data);
            onClose();

            showSuccessNotification('Объявление успешно создано!');
        } catch (error) {
            console.error('Error creating listing:', error);
            alert(error.response?.data?.message || 'Ошибка при создании объявления');
        } finally {
            setLoading(false);
        }
    };

    const renderParameterField = (param) => {
        const value = formData.parameters[param.id] || '';
        const error = errors[param.id];

        let inputField;

        switch (param.type) {
            case 'select':
                inputField = (
                    <select
                        id={`param-${param.id}`}
                        value={value}
                        onChange={(e) => handleParameterChange(param.id, e.target.value)}
                        className={error ? 'error' : ''}>
                        <option value="">Выберите...</option>
                        {param.options.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                );
                break;

            case 'number':
                inputField = (
                    <input
                        type="number"
                        id={`param-${param.id}`}
                        value={value}
                        onChange={(e) => handleParameterChange(param.id, e.target.value)}
                        min={param.min || 0}
                        max={param.max}
                        step={param.step || 1}
                        className={error ? 'error' : ''}
                    />
                );
                break;

            case 'boolean':
                inputField = (
                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            id={`param-${param.id}`}
                            checked={value === 'true' || value === true}
                            onChange={(e) => handleParameterChange(param.id, e.target.checked)}
                        />
                        <span className="checkbox-custom"></span>
                        <span className="checkbox-text">{param.name}</span>
                    </label>
                );
                break;

            case 'text':
            default:
                inputField = (
                    <input
                        type="text"
                        id={`param-${param.id}`}
                        value={value}
                        onChange={(e) => handleParameterChange(param.id, e.target.value)}
                        placeholder={param.placeholder || ''}
                        className={error ? 'error' : ''}
                    />
                );
        }
    };

    const renderDeliveryTypeSection = () => (
        <div className="delivery-type-section">
            <h4>Способ передачи данных</h4>
            <p className="section-description">
                Выберите, когда вы предоставите данные аккаунта покупателю
            </p>

            <div className="delivery-options">
                <div
                    className={`delivery-option ${
                        formData.deliveryType === 'after_payment' ? 'selected' : ''
                    }`}>
                    <label>
                        <input
                            type="radio"
                            name="deliveryType"
                            value="after_payment"
                            checked={formData.deliveryType === 'after_payment'}
                            onChange={(e) => handleDeliveryTypeChange(e.target.value)}
                        />
                        <div className="option-content">
                            <div className="option-icon">
                                <i className="fas fa-clock"></i>
                            </div>
                            <div className="option-info">
                                <div className="option-title">После оплаты</div>
                                <div className="option-desc">
                                    Я предоставлю данные вручную после получения уведомления о
                                    покупке
                                </div>
                                <ul className="option-features">
                                    <li>
                                        <i className="fas fa-check"></i> Максимальная безопасность
                                    </li>
                                    <li>
                                        <i className="fas fa-check"></i> Контроль над временем
                                        передачи
                                    </li>
                                    <li>
                                        <i className="fas fa-check"></i> Подходит для редких/ценных
                                        аккаунтов
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </label>
                </div>

                <div
                    className={`delivery-option ${
                        formData.deliveryType === 'immediate' ? 'selected' : ''
                    }`}>
                    <label>
                        <input
                            type="radio"
                            name="deliveryType"
                            value="immediate"
                            checked={formData.deliveryType === 'immediate'}
                            onChange={(e) => handleDeliveryTypeChange(e.target.value)}
                        />
                        <div className="option-content">
                            <div className="option-icon">
                                <i className="fas fa-bolt"></i>
                            </div>
                            <div className="option-info">
                                <div className="option-title">Мгновенная доставка</div>
                                <div className="option-desc">
                                    Данные будут переданы автоматически сразу после оплаты
                                </div>
                                <ul className="option-features">
                                    <li>
                                        <i className="fas fa-check"></i> Покупатель получает данные
                                        сразу
                                    </li>
                                    <li>
                                        <i className="fas fa-check"></i> Меньше работы для вас
                                    </li>
                                    <li>
                                        <i className="fas fa-check"></i> Выше конверсия в продажи
                                    </li>
                                </ul>

                                {/* Индикатор заполнения данных */}
                                {formData.deliveryType === 'immediate' && (
                                    <div className="account-data-status">
                                        {formData.accountData ? (
                                            <div className="status-complete">
                                                <i className="fas fa-check-circle"></i>
                                                <span>Данные аккаунта заполнены</span>
                                                <button
                                                    type="button"
                                                    onClick={handleRemoveAccountData}
                                                    className="btn-text">
                                                    Изменить
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="status-incomplete">
                                                <i className="fas fa-exclamation-circle"></i>
                                                <span>Требуется заполнить данные аккаунта</span>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowAccountDataForm(true)}
                                                    className="btn-text">
                                                    Заполнить
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </label>
                </div>
            </div>

            {/* Дополнительные настройки безопасности */}
            <div className="security-settings">
                <div className="form-group checkbox-group">
                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            name="requireBuyerVerification"
                            checked={formData.requireBuyerVerification}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    requireBuyerVerification: e.target.checked,
                                }))
                            }
                        />
                        <span className="checkbox-custom"></span>
                        <span className="checkbox-text">
                            Требовать верификацию покупателя
                            <span className="hint">(ID, телефон, email)</span>
                        </span>
                    </label>
                    <div className="field-hint">
                        Для дорогих аккаунтов рекомендуется включать эту опцию
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="modal-overlay active">
            <div className="modal-container create-listing-modal">
                <div className="modal-header">
                    <h2>Создание объявления</h2>
                    <button onClick={onClose} className="modal-close" disabled={loading}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                {/* Шаги прогресса */}
                <div className="listing-steps">
                    <div className={`step ${step >= 1 ? 'active' : ''}`}>
                        <div className="step-number">1</div>
                        <div className="step-label">Основная информация</div>
                    </div>
                    <div className={`step ${step >= 2 ? 'active' : ''}`}>
                        <div className="step-number">2</div>
                        <div className="step-label">Детали аккаунта</div>
                    </div>
                    <div className={`step ${step >= 3 ? 'active' : ''}`}>
                        <div className="step-number">3</div>
                        <div className="step-label">Публикация</div>
                    </div>
                </div>

                <div className="modal-body">
                    {step === 1 && (
                        <div className="step-content step1">
                            <h3>Основная информация</h3>

                            <div className="form-group">
                                <label htmlFor="title">
                                    Название объявления *
                                    <span className="char-count">{formData.title.length}/100</span>
                                </label>
                                <input
                                    type="text"
                                    id="title"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    placeholder="Например: CS2 Global Elite с скинами"
                                    maxLength={100}
                                    className={errors.title ? 'error' : ''}
                                />
                                {errors.title && (
                                    <div className="error-message">{errors.title}</div>
                                )}
                                <div className="field-hint">Будьте конкретны и описательны</div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="description">
                                    Описание *
                                    <span className="char-count">
                                        {formData.description.length}/2000
                                    </span>
                                </label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    placeholder="Опишите подробно что продаете. Укажите особенности, преимущества, историю аккаунта..."
                                    rows={6}
                                    maxLength={2000}
                                    className={errors.description ? 'error' : ''}
                                />
                                {errors.description && (
                                    <div className="error-message">{errors.description}</div>
                                )}
                                <div className="field-hint">
                                    Чем подробнее описание, тем больше доверия у покупателей
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="price">Цена ($) *</label>
                                    <input
                                        type="number"
                                        id="price"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleInputChange}
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0.01"
                                        className={errors.price ? 'error' : ''}
                                    />
                                    {errors.price && (
                                        <div className="error-message">{errors.price}</div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label htmlFor="stock">Количество (шт.)</label>
                                    <input
                                        type="number"
                                        id="stock"
                                        name="stock"
                                        value={formData.stock}
                                        onChange={handleInputChange}
                                        min="1"
                                        max="100"
                                    />
                                    <div className="field-hint">
                                        Сколько одинаковых аккаунтов продаете
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="category">Категория *</label>
                                <div className="category-selector">
                                    {categories.map((category) => (
                                        <div key={category.id} className="main-category">
                                            <div className="main-category-header">
                                                <i className={category.icon}></i>
                                                <span>{category.name}</span>
                                            </div>
                                            <div className="subcategories">
                                                {category.subcategories.map((subcat) => (
                                                    <label
                                                        key={subcat.id}
                                                        className={`subcategory ${
                                                            formData.category === subcat.id
                                                                ? 'selected'
                                                                : ''
                                                        }`}>
                                                        <input
                                                            type="radio"
                                                            name="category"
                                                            value={subcat.id}
                                                            checked={
                                                                formData.category === subcat.id
                                                            }
                                                            onChange={(e) => {
                                                                handleInputChange(e);
                                                                setSelectedCategory(e.target.value);
                                                            }}
                                                        />
                                                        <div className="subcategory-content">
                                                            <i className={subcat.icon}></i>
                                                            <span>{subcat.name}</span>
                                                        </div>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {errors.category && (
                                    <div className="error-message">{errors.category}</div>
                                )}
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="deliveryTime">Время передачи (часов)</label>
                                    <select
                                        id="deliveryTime"
                                        name="deliveryTime"
                                        value={formData.deliveryTime}
                                        onChange={handleInputChange}>
                                        <option value="1">1 час</option>
                                        <option value="3">3 часа</option>
                                        <option value="6">6 часов</option>
                                        <option value="12">12 часов</option>
                                        <option value="24">24 часа</option>
                                        <option value="48">48 часов</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="warranty">Гарантия (дней)</label>
                                    <select
                                        id="warranty"
                                        name="warranty"
                                        value={formData.warranty}
                                        onChange={handleInputChange}>
                                        <option value="0">Без гарантии</option>
                                        <option value="1">1 день</option>
                                        <option value="3">3 дня</option>
                                        <option value="7">7 дней</option>
                                        <option value="14">14 дней</option>
                                        <option value="30">30 дней</option>
                                    </select>
                                </div>
                            </div>
                            {renderDeliveryTypeSection()}
                        </div>
                    )}

                    {/* {showAccountDataForm && (
                        <div className="account-data-modal">
                            <AccountDataForm
                                onSave={handleAccountDataSave}
                                onCancel={() => setShowAccountDataForm(false)}
                                initialData={formData.accountData}
                            />
                        </div>
                    )} */}

                    {step === 2 && selectedCategory && (
                        <div className="step-content step2">
                            <h3>Детали аккаунта</h3>
                            <p className="step-description">
                                Заполните параметры вашего аккаунта. Эта информация поможет
                                покупателям сделать правильный выбор.
                            </p>

                            <div className="parameters-grid">
                                {categoryParameters.map((param) => renderParameterField(param))}
                            </div>

                            <div className="image-upload-section">
                                <h4>Изображения (максимум 5)</h4>
                                <div className="images-preview">
                                    {formData.images.map((image, index) => (
                                        <div key={index} className="image-preview">
                                            <img src={image.preview} alt={`Preview ${index}`} />
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="remove-image">
                                                <i className="fas fa-times"></i>
                                            </button>
                                        </div>
                                    ))}

                                    {formData.images.length < 5 && (
                                        <label className="image-upload-btn">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                multiple
                                                onChange={handleImageUpload}
                                                style={{ display: 'none' }}
                                            />
                                            <i className="fas fa-plus"></i>
                                            <span>Добавить фото</span>
                                        </label>
                                    )}
                                </div>
                                <div className="field-hint">
                                    Скриншоты игры, профиля, инвентаря или другие подтверждающие
                                    фото
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="modal-footer">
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
                            'Опубликовать объявление'
                        ) : (
                            'Продолжить'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateListingModal;
