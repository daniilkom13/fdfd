// src/data/categories.js
export const categories = [
    {
        id: 'games',
        name: 'Игры',
        icon: 'fas fa-gamepad',
        subcategories: [
            {
                id: 'steam',
                name: 'Steam',
                icon: 'fab fa-steam',
                parameters: [
                    { id: 'steam_level', name: 'Уровень Steam', type: 'number', min: 0, max: 100 },
                    { id: 'friends', name: 'Количество друзей', type: 'number' },
                    { id: 'games_count', name: 'Количество игр', type: 'number' },
                    { id: 'account_age', name: 'Возраст аккаунта (лет)', type: 'number' },
                    { id: 'market_allowed', name: 'Разблокирован маркет', type: 'boolean' },
                    {
                        id: 'vac_status',
                        name: 'Статус VAC',
                        type: 'select',
                        options: ['Чистый', 'VAC-бан'],
                    },
                ],
            },
            {
                id: 'cs2',
                name: 'CS2',
                icon: 'fas fa-crosshairs',
                parentId: 'steam',
                parameters: [
                    {
                        id: 'rank',
                        name: 'Ранг',
                        type: 'select',
                        options: [
                            'Silver I',
                            'Silver II',
                            'Gold Nova I',
                            'LEM',
                            'Supreme',
                            'Global Elite',
                        ],
                    },
                    { id: 'faceit_level', name: 'Уровень Faceit', type: 'number', min: 1, max: 10 },
                    { id: 'hours', name: 'Часы игры', type: 'number' },
                    { id: 'prime', name: 'Prime статус', type: 'boolean' },
                    { id: 'skins', name: 'Количество скинов', type: 'number' },
                    { id: 'inventory_value', name: 'Стоимость инвентаря ($)', type: 'number' },
                ],
            },
            {
                id: 'dota2',
                name: 'Dota 2',
                icon: 'fas fa-dragon',
                parentId: 'steam',
                parameters: [
                    { id: 'mmr', name: 'MMR (рейтинг)', type: 'number' },
                    {
                        id: 'behavior_score',
                        name: 'Behavior Score',
                        type: 'number',
                        min: 0,
                        max: 10000,
                    },
                    { id: 'dota_plus', name: 'Dota Plus', type: 'boolean' },
                    { id: 'battle_pass_level', name: 'Уровень Battle Pass', type: 'number' },
                ],
            },
            {
                id: 'valorant',
                name: 'Valorant',
                icon: 'fas fa-bomb',
                parameters: [
                    {
                        id: 'valorant_rank',
                        name: 'Ранг',
                        type: 'select',
                        options: [
                            'Iron',
                            'Bronze',
                            'Silver',
                            'Gold',
                            'Platinum',
                            'Diamond',
                            'Immortal',
                            'Radiant',
                        ],
                    },
                    {
                        id: 'agents_unlocked',
                        name: 'Разблокированные агенты',
                        type: 'number',
                        min: 1,
                        max: 23,
                    },
                    { id: 'skins_count', name: 'Количество скинов', type: 'number' },
                ],
            },
            {
                id: 'epic_games',
                name: 'Epic Games',
                icon: 'fab fa-epic-games',
                parameters: [{ id: 'games_count', name: 'Количество игр', type: 'number' }],
            },
        ],
    },
    {
        id: 'social',
        name: 'Социальные сети',
        icon: 'fas fa-users',
        subcategories: [
            {
                id: 'instagram',
                name: 'Instagram',
                icon: 'fab fa-instagram',
                parameters: [
                    { id: 'followers', name: 'Подписчики', type: 'number' },
                    { id: 'posts', name: 'Публикации', type: 'number' },
                    { id: 'is_verified', name: 'Подтвержденный аккаунт', type: 'boolean' },
                ],
            },
            {
                id: 'telegram',
                name: 'Telegram',
                icon: 'fab fa-telegram',
                parameters: [
                    { id: 'subscribers', name: 'Подписчики (канал)', type: 'number' },
                    { id: 'is_channel', name: 'Это канал', type: 'boolean' },
                ],
            },
            {
                id: 'tiktok',
                name: 'TikTok',
                icon: 'fab fa-tiktok',
                parameters: [
                    { id: 'followers', name: 'Подписчики', type: 'number' },
                    { id: 'likes', name: 'Лайки', type: 'number' },
                ],
            },
        ],
    },
    {
        id: 'subscriptions',
        name: 'Подписки',
        icon: 'fas fa-crown',
        subcategories: [
            {
                id: 'spotify',
                name: 'Spotify',
                icon: 'fab fa-spotify',
                parameters: [
                    {
                        id: 'plan_type',
                        name: 'Тип подписки',
                        type: 'select',
                        options: ['Individual', 'Duo', 'Family', 'Student'],
                    },
                    { id: 'expiry_date', name: 'Дата окончания', type: 'date' },
                ],
            },
            {
                id: 'netflix',
                name: 'Netflix',
                icon: 'fas fa-tv',
                parameters: [
                    {
                        id: 'plan_type',
                        name: 'Тип подписки',
                        type: 'select',
                        options: ['Basic', 'Standard', 'Premium'],
                    },
                ],
            },
        ],
    },
];

// Функция для получения полной иерархии категорий
export const getCategoryHierarchy = (categoryId) => {
    for (const category of categories) {
        for (const subcategory of category.subcategories) {
            if (subcategory.id === categoryId) {
                return {
                    mainCategory: category,
                    subcategory: subcategory,
                    parent: subcategory.parentId
                        ? category.subcategories.find((sc) => sc.id === subcategory.parentId)
                        : null,
                };
            }
        }
    }
    return null;
};

// Функция для получения всех параметров категории (включая родительские)
export const getAllCategoryParameters = (categoryId) => {
    const hierarchy = getCategoryHierarchy(categoryId);
    if (!hierarchy) return [];

    const parameters = [...hierarchy.subcategory.parameters];

    // Добавляем параметры родительской категории если есть
    if (hierarchy.parent) {
        parameters.push(...hierarchy.parent.parameters);
    }

    // Добавляем параметры основной категории если есть общие
    if (hierarchy.mainCategory.parameters) {
        parameters.push(...hierarchy.mainCategory.parameters);
    }

    // Удаляем дубликаты по id
    return parameters.filter(
        (param, index, self) => index === self.findIndex((p) => p.id === param.id),
    );
};
