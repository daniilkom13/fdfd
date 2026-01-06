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

// Интерцептор для добавления токена к каждому запросу
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    },
);

// Интерцептор для обработки ошибок и обновления токена
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refresh_token');
                if (!refreshToken) {
                    throw new Error('No refresh token');
                }

                const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
                    refresh_token: refreshToken,
                });

                const { access_token, refresh_token } = response.data;

                localStorage.setItem('access_token', access_token);
                localStorage.setItem('refresh_token', refresh_token);

                apiClient.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
                originalRequest.headers['Authorization'] = `Bearer ${access_token}`;

                return apiClient(originalRequest);
            } catch (refreshError) {
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                localStorage.removeItem('user');
                window.location.href = '/';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    },
);

// Auth API
export const authAPI = {
    // Регистрация
    register: async (userData) => {
        const response = await apiClient.post('/auth/register', userData);
        return response.data;
    },

    // Логин
    login: async (credentials) => {
        const response = await apiClient.post('/auth/login', credentials);
        return response.data;
    },

    // Получение профиля
    getProfile: async () => {
        const response = await apiClient.get('/auth/profile');
        return response.data;
    },

    // Выход
    logout: async () => {
        const response = await apiClient.post('/auth/logout');
        return response.data;
    },

    // Обновление токена
    refreshToken: async (refreshToken) => {
        const response = await apiClient.post('/auth/refresh', {
            refresh_token: refreshToken,
        });
        return response.data;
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
