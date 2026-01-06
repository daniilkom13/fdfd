import axios from 'axios';

// Базовый URL API (ваш NestJS бэкенд)
const API_BASE_URL = import.meta.env.REACT_APP_API_URL || 'http://localhost:3000';

// Создаем экземпляр axios
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

apiClient.interceptors.request.use(
    (config) => {
        console.log('🔧 Axios Request:', {
            url: config.url,
            method: config.method,
            data: config.data ? { ...config.data, password: '***' } : 'no data',
        });

        // Добавляем токен если есть
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        console.error('🔧 Request Error:', error);
        return Promise.reject(error);
    },
);

// Интерцептор для логирования ответов
apiClient.interceptors.response.use(
    (response) => {
        console.log('🔧 Axios Response:', {
            url: response.config.url,
            status: response.status,
            data: response.data,
        });
        return response;
    },
    (error) => {
        console.error('🔧 Response Error:', {
            url: error.config?.url,
            method: error.config?.method,
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
        });

        // Если 401 - очищаем токен
        if (error.response?.status === 401) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
        }

        return Promise.reject(error);
    },
);

// Auth API с улучшенной обработкой ошибок
export const authAPI = {
    // Регистрация с детальной обработкой ошибок
    register: async (userData) => {
        console.log('🔧 authAPI.register called with:', {
            ...userData,
            password: '***',
        });

        try {
            const response = await apiClient.post('/auth/register', userData);
            console.log('🔧 authAPI.register success:', response.data);
            return response.data;
        } catch (error) {
            console.error('🔧 authAPI.register error:', {
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                message: error.message,
            });

            // Создаем понятную ошибку
            const customError = new Error(
                error.response?.data?.message ||
                    error.response?.data?.error ||
                    'Ошибка регистрации. Попробуйте позже.',
            );
            customError.status = error.response?.status;
            customError.data = error.response?.data;
            throw customError;
        }
    },

    // Логин
    login: async (credentials) => {
        console.log('🔧 authAPI.login called with:', {
            ...credentials,
            password: '***',
        });

        try {
            const response = await apiClient.post('/auth/login', credentials);
            console.log('🔧 authAPI.login success:', response.data);
            return response.data;
        } catch (error) {
            console.error('🔧 authAPI.login error:', error.response?.data || error.message);
            throw error;
        }
    },

    // Профиль
    getProfile: async () => {
        try {
            const response = await apiClient.get('/auth/profile');
            return response.data;
        } catch (error) {
            console.error('🔧 authAPI.getProfile error:', error);
            throw error;
        }
    },

    // Выход
    logout: async () => {
        try {
            const response = await apiClient.post('/auth/logout');
            return response.data;
        } catch (error) {
            console.error('🔧 authAPI.logout error:', error);
            throw error;
        }
    },

    // Обновление токена
    refreshToken: async (refreshToken) => {
        try {
            const response = await apiClient.post('/auth/refresh', { refresh_token: refreshToken });
            return response.data;
        } catch (error) {
            console.error('🔧 authAPI.refreshToken error:', error);
            throw error;
        }
    },
};

// Users API
export const usersAPI = {
    // Получение пользователя по ID
    getUserById: async (userId) => {
        const response = await apiClient.get(`/users/${userId}`);
        return response.data;
    },

    // Обновление пользователя
    updateUser: async (userId, userData) => {
        const response = await apiClient.put(`/users/${userId}`, userData);
        return response.data;
    },

    // Обновление аватара
    updateAvatar: async (formData) => {
        const response = await apiClient.post('/users/avatar', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
};

// Listings API
export const listingsAPI = {
    // Получение списка объявлений
    getListings: async (params = {}) => {
        // Упрощаем параметры для дебага
        const safeParams = {
            page: params.page || 1,
            limit: params.limit || 12,
            // Убираем сложные параметры для начала
            ...(params.search && { search: params.search }),
            ...(params.categoryId && { categoryId: params.categoryId }),
        };

        console.log('Отправляю запрос на /listings с параметрами:', safeParams);

        const response = await apiClient.get('/listings', {
            params: safeParams,
            // Добавляем timeout
            timeout: 10000,
        });

        console.log('Ответ от /listings:', response.data);
        return response.data;
    },

    // Получение объявления по ID
    getListingById: async (listingId) => {
        const response = await apiClient.get(`/listings/${listingId}`);
        return response.data;
    },

    // Создание объявления
    createListing: async (listingData) => {
        const response = await apiClient.post('/listings', listingData);
        return response.data;
    },

    // Обновление объявления
    updateListing: async (listingId, listingData) => {
        const response = await apiClient.put(`/listings/${listingId}`, listingData);
        return response.data;
    },

    // Удаление объявления
    deleteListing: async (listingId) => {
        const response = await apiClient.delete(`/listings/${listingId}`);
        return response.data;
    },

    // Получение моих объявлений
    getMyListings: async (params = {}) => {
        const response = await apiClient.get('/listings/me', { params });
        return response.data;
    },

    // Получение объявлений продавца
    getSellerListings: async (sellerId, params = {}) => {
        const response = await apiClient.get(`/listings/seller/${sellerId}`, { params });
        return response.data;
    },
};

// Categories API
export const categoriesAPI = {
    // Получение всех категорий
    getCategories: async () => {
        const response = await apiClient.get('/categories');
        return response.data;
    },

    // Получение категории по ID
    getCategoryById: async (categoryId) => {
        const response = await apiClient.get(`/categories/${categoryId}`);
        return response.data;
    },

    // Получение категории по slug
    getCategoryBySlug: async (slug) => {
        const response = await apiClient.get(`/categories/slug/${slug}`);
        return response.data;
    },
};

// Orders API
export const ordersAPI = {
    // Получение заказов
    getOrders: async (params = {}) => {
        const response = await apiClient.get('/orders', { params });
        return response.data;
    },

    // Создание заказа
    createOrder: async (orderData) => {
        const response = await apiClient.post('/orders', orderData);
        return response.data;
    },

    // Получение заказа по ID
    getOrderById: async (orderId) => {
        const response = await apiClient.get(`/orders/${orderId}`);
        return response.data;
    },

    // Обновление заказа
    updateOrder: async (orderId, orderData) => {
        const response = await apiClient.put(`/orders/${orderId}`, orderData);
        return response.data;
    },

    // Отмена заказа
    cancelOrder: async (orderId) => {
        const response = await apiClient.put(`/orders/${orderId}/cancel`);
        return response.data;
    },

    // Завершение заказа
    completeOrder: async (orderId, accountData) => {
        const response = await apiClient.put(`/orders/${orderId}/complete`, null, {
            params: { accountData },
        });
        return response.data;
    },

    // Покупка с проверкой типа доставки
    purchase: async (orderData) => {
        try {
            const response = await apiClient.post('/orders/purchase', orderData);

            // Если immediate delivery, сразу запрашиваем данные
            if (response.data.listing?.deliveryType === 'immediate') {
                const deliveryResponse = await apiClient.post(
                    `/orders/${response.data.order.id}/immediate-delivery`,
                );
                return {
                    ...response.data,
                    immediateDelivery: true,
                    accountDataReady: true,
                    deliveryInfo: deliveryResponse.data,
                };
            }

            return response.data;
        } catch (error) {
            console.error('❌ Purchase error:', error);
            throw error;
        }
    },

    // Получение immediate delivery данных
    getImmediateDelivery: async (orderId) => {
        try {
            const response = await apiClient.get(`/orders/${orderId}/immediate-delivery`);
            return response.data;
        } catch (error) {
            console.error('❌ Immediate delivery error:', error);
            throw error;
        }
    },
};

// Reviews API
export const reviewsAPI = {
    // Получение отзывов
    getReviews: async (params = {}) => {
        const response = await apiClient.get('/reviews', { params });
        return response.data;
    },

    // Создание отзыва
    createReview: async (reviewData) => {
        const response = await apiClient.post('/reviews', reviewData);
        return response.data;
    },

    // Получение отзывов пользователя
    getUserReviews: async (userId, type = 'received') => {
        const response = await apiClient.get(`/reviews/user/${userId}`, {
            params: { type },
        });
        return response.data;
    },

    // Отметить как полезный
    markHelpful: async (reviewId) => {
        const response = await apiClient.post(`/reviews/${reviewId}/helpful`);
        return response.data;
    },
};

// File Upload API
export const fileUploadAPI = {
    // Загрузка файла
    uploadFile: async (file, resize = true) => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await apiClient.post('/file-upload/single', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            params: { resize },
        });
        return response.data;
    },

    // Загрузка нескольких файлов
    uploadMultipleFiles: async (files, resize = true) => {
        const formData = new FormData();
        files.forEach((file) => {
            formData.append('files', file);
        });

        const response = await apiClient.post('/file-upload/multiple', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            params: { resize },
        });
        return response.data;
    },

    // Удаление файла
    deleteFile: async (filename) => {
        const response = await apiClient.delete(`/file-upload/${filename}`);
        return response.data;
    },
};

export default apiClient;
