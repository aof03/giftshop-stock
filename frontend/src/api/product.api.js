import axios from "./axios";

const API_URL ="http://localhost:3000/api/products";

export const getProducts = async (token) => {
    return axios.get(API_URL, {
        headers: {Authorization: `Bearer ${token}`},
    });
};

export const createProduct = async (productData, token) => {
  return axios.post(API_URL, productData, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const updateProduct = async (productId, productData, token) => {
  return axios.put(`${API_URL}/${productId}`, productData, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const deleteProduct = async (productId, token) => {
  return axios.delete(`${API_URL}/${productId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const getProductById = async (productId, token) => {
  return axios.get(`${API_URL}/${productId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};


export const stockIn = async (id, qty, token) => {
  return axios.post(
    `${API_URL}/${id}/stock-in`,
    { qty },
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
};

export const stockOut = async (id, qty, token) => {
  return axios.post(
    `${API_URL}/${id}/stock-out`,       
    { qty },
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
};

