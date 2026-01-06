// contexts/AuthContext.jsx - ИСПРАВЛЕННАЯ ВЕРСИЯ
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState('');

    // Проверяем авторизацию при загрузке
    useEffect(() => {
        console.log('🔄 AuthProvider: Checking initial auth...');
        checkInitialAuth();
    }, []);

    const checkInitialAuth = async () => {
        const token = localStorage.getItem('access_token');
        const storedUser = localStorage.getItem('user');

        console.log('🔄 Initial auth check:', {
            hasToken: !!token,
            hasStoredUser: !!storedUser,
        });

        if (token && storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                setIsAuthenticated(true);
                console.log('🔄 User restored from localStorage:', parsedUser.email);
            } catch (error) {
                console.error('🔄 Error parsing stored user:', error);
                localStorage.removeItem('user');
            }
        }

        setLoading(false);
    };

    const register = async (userData) => {
        console.log('🔄 AuthContext.register called:', {
            username: userData.username,
            email: userData.email,
            passwordLength: userData.password?.length,
        });

        setAuthError('');

        try {
            // Вызываем API регистрации
            const response = await authAPI.register(userData);
            console.log('🔄 Register API response structure:', {
                keys: Object.keys(response),
                hasAccessToken: !!response.accessToken,
                hasRefreshToken: !!response.refreshToken,
                hasUser: !!response.user,
            });
            console.log('🔄 Register API response data:', response);

            // Формат от вашего сервера:
            // { accessToken, refreshToken, expiresIn }
            // НЕТ ПОЛЯ user!

            let extractedUser, accessToken, refreshToken;

            // Формат от вашего сервера (на основе логов)
            if (response.accessToken && response.refreshToken) {
                // Создаем user объект из данных регистрации
                extractedUser = {
                    id: response.userId, // если есть
                    email: userData.email,
                    username: userData.username,
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    role: 'user', // по умолчанию
                };
                accessToken = response.accessToken;
                refreshToken = response.refreshToken;
            }
            // Другие возможные форматы (оставим на всякий случай)
            else if (response.user && response.access_token) {
                extractedUser = response.user;
                accessToken = response.access_token;
                refreshToken = response.refresh_token;
            } else if (response.data?.user && response.data?.access_token) {
                extractedUser = response.data.user;
                accessToken = response.data.access_token;
                refreshToken = response.data.refresh_token;
            } else if (response.access_token) {
                extractedUser = {
                    email: userData.email,
                    username: userData.username,
                };
                accessToken = response.access_token;
                refreshToken = response.refresh_token;
            } else {
                console.warn('🔄 Unknown response format, trying to extract anyway:', response);

                // Пытаемся найти токен в любом поле
                const tokenKeys = Object.keys(response).filter(
                    (key) =>
                        key.toLowerCase().includes('token') &&
                        response[key] &&
                        typeof response[key] === 'string' &&
                        response[key].length > 50,
                );

                if (tokenKeys.length > 0) {
                    accessToken = response[tokenKeys[0]];
                    refreshToken =
                        response[tokenKeys.find((k) => k.toLowerCase().includes('refresh'))];
                    extractedUser = {
                        email: userData.email,
                        username: userData.username,
                    };
                } else {
                    throw new Error(
                        `Неизвестный формат ответа сервера: ${JSON.stringify(response)}`,
                    );
                }
            }

            if (!accessToken) {
                throw new Error('Токен доступа не получен');
            }

            console.log('🔄 Extracted registration data:', {
                user: extractedUser?.email,
                tokenLength: accessToken?.length,
                hasRefreshToken: !!refreshToken,
            });

            // Декодируем токен чтобы получить информацию о пользователе
            try {
                const tokenPayload = JSON.parse(atob(accessToken.split('.')[1]));
                console.log('🔄 Token payload:', tokenPayload);

                // Обновляем extractedUser данными из токена если есть
                if (tokenPayload) {
                    extractedUser = {
                        ...extractedUser,
                        id: tokenPayload.sub || tokenPayload.userId,
                        email: tokenPayload.email || extractedUser.email,
                        username:
                            tokenPayload.username || tokenPayload.name || extractedUser.username,
                        role: tokenPayload.role || 'user',
                    };
                }
            } catch (tokenError) {
                console.warn('🔄 Could not decode token:', tokenError);
            }

            // Сохраняем в localStorage
            localStorage.setItem('access_token', accessToken);
            if (refreshToken) {
                localStorage.setItem('refresh_token', refreshToken);
            }
            if (extractedUser) {
                localStorage.setItem('user', JSON.stringify(extractedUser));
            }

            // Обновляем состояние
            setUser(extractedUser);
            setIsAuthenticated(true);
            setAuthError('');

            console.log('🔄 Registration successful! User:', extractedUser);

            return {
                success: true,
                user: extractedUser,
                message: 'Регистрация выполнена успешно!',
                token: accessToken,
            };
        } catch (error) {
            console.error('🔄 Registration error in AuthContext:', error);

            // Формируем понятное сообщение об ошибке
            let errorMessage = 'Ошибка регистрации';

            if (error.message.includes('Неизвестный формат')) {
                errorMessage = 'Ошибка обработки ответа сервера';
            } else if (error.response?.data) {
                // NestJS формат
                if (error.response.data.message) {
                    if (Array.isArray(error.response.data.message)) {
                        errorMessage = error.response.data.message.join(', ');
                    } else {
                        errorMessage = error.response.data.message;
                    }
                } else if (error.response.data.error) {
                    errorMessage = error.response.data.error;
                }
            } else if (error.message) {
                errorMessage = error.message;
            }

            setAuthError(errorMessage);

            return {
                success: false,
                error: errorMessage,
                details: error.response?.data,
            };
        }
    };

    const login = async (email, password) => {
        console.log('🔄 AuthContext.login called for:', email);
        setAuthError('');

        try {
            const response = await authAPI.login({ email, password });
            console.log('🔄 Login API response:', response);

            // Формат от вашего сервера (аналогично регистрации)
            let extractedUser, accessToken, refreshToken;

            if (response.accessToken && response.refreshToken) {
                // Декодируем токен чтобы получить информацию о пользователе
                try {
                    const tokenPayload = JSON.parse(atob(response.accessToken.split('.')[1]));
                    extractedUser = {
                        id: tokenPayload.sub,
                        email: tokenPayload.email,
                        username: tokenPayload.username,
                        role: tokenPayload.role || 'user',
                    };
                } catch (tokenError) {
                    extractedUser = {
                        email: email,
                        username: email.split('@')[0],
                    };
                }
                accessToken = response.accessToken;
                refreshToken = response.refreshToken;
            } else if (response.access_token) {
                try {
                    const tokenPayload = JSON.parse(atob(response.access_token.split('.')[1]));
                    extractedUser = {
                        id: tokenPayload.sub,
                        email: tokenPayload.email,
                        username: tokenPayload.username,
                        role: tokenPayload.role || 'user',
                    };
                } catch (tokenError) {
                    extractedUser = { email: email };
                }
                accessToken = response.access_token;
                refreshToken = response.refresh_token;
            } else {
                throw new Error('Неизвестный формат ответа сервера');
            }

            if (!accessToken) {
                throw new Error('Токен доступа не получен');
            }

            // Сохраняем
            localStorage.setItem('access_token', accessToken);
            if (refreshToken) {
                localStorage.setItem('refresh_token', refreshToken);
            }
            if (extractedUser) {
                localStorage.setItem('user', JSON.stringify(extractedUser));
            }

            // Обновляем состояние
            setUser(extractedUser);
            setIsAuthenticated(true);
            setAuthError('');

            console.log('🔄 Login successful! User:', extractedUser);

            return {
                success: true,
                user: extractedUser,
                message: 'Вход выполнен успешно',
            };
        } catch (error) {
            console.error('🔄 Login error:', error);

            let errorMessage = 'Ошибка входа';

            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.message) {
                errorMessage = error.message;
            }

            setAuthError(errorMessage);

            return {
                success: false,
                error: errorMessage,
            };
        }
    };

    const logout = async () => {
        console.log('🔄 Logging out...');

        try {
            await authAPI.logout();
        } catch (error) {
            console.warn('🔄 Logout API error (ignored):', error);
        } finally {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user');

            setUser(null);
            setIsAuthenticated(false);
            setAuthError('');
        }
    };

    const updateUser = (updatedUser) => {
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
    };

    const value = {
        user,
        isAuthenticated,
        loading,
        authError,
        register,
        login,
        logout,
        updateUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
