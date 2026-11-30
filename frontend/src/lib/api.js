import axios from 'axios';

//deployed backend URL on Render, local backend when developing
const ROUTE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/";

export const backendAPI = axios.create({
    baseURL: ROUTE,
    headers: {
        'Content-Type': 'application/json',
    },
});

//signal lets an AbortController cancel the request
export const isCancelled = (error) => axios.isCancel(error);

// get car all brands
export const getCarBrands = async () => {
    try {
        const response = await backendAPI.get('/api/makes/');
        return response.data;
    } catch (error) {
        console.error('Error fetching car brands:', error);
        throw error;
    }
};

// get car models for a specific make
export const getCarModels = async (make) => {
    try {
        const response = await backendAPI.get(`/api/${make}/models`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching models for ${make}:`, error);
        throw error;
    }
};