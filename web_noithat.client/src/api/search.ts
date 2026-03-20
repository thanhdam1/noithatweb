// src/api/search.ts
import apiClient from './client';

export const searchApi = {
    getSuggestions: async (q: string) => {
        const { data } = await apiClient.get('/search/suggest', { params: { q } });
        return data;
    },
    getTrending: async () => {
        const { data } = await apiClient.get('/search/trending');
        return data;
    }
};
