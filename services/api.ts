import { Broadcast } from '../types';

const API_BASE_URL = 'http://localhost:4000/api';

export const api = {
    async getBroadcasts(): Promise<Broadcast[]> {
        try {
            const response = await fetch(`${API_BASE_URL}/broadcasts`);
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching broadcasts:', error);
            // Fallback to empty array or handle error appropriately
            return [];
        }
    },

    async getBroadcast(id: string): Promise<Broadcast | null> {
        try {
            const response = await fetch(`${API_BASE_URL}/broadcasts/${id}`);
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return await response.json();
        } catch (error) {
            console.error(`Error fetching broadcast ${id}:`, error);
            return null;
        }
    },

    async translateText(text: string, targetLang: string = 'Chinese'): Promise<string> {
        try {
            const response = await fetch(`${API_BASE_URL}/ai/translate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, targetLang })
            });
            const data = await response.json();
            return data.translation;
        } catch (error) {
            console.error('Translation error:', error);
            return '';
        }
    },

    async defineWord(word: string, context?: string): Promise<any> {
        try {
            const response = await fetch(`${API_BASE_URL}/ai/define`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ word, context })
            });
            return await response.json();
        } catch (error) {
            console.error('Definition error:', error);
            return null;
        }
    }
};
