import axios from 'axios';

const API = axios.create({
  baseURL: 'https://fintrack-kh90.onrender.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default API;