require('dotenv').config();
const axios = require('axios');

const PAGBANK_API_URL = process.env.PAGBANK_API_URL;
let accessToken = null;

async function getAccessToken() {
  if (accessToken) return accessToken;
  const { data } = await axios.post(
    `${PAGBANK_API_URL}/oauth2/token`,
    'grant_type=client_credentials',
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization:
          'Basic ' +
          Buffer.from(
            `${process.env.PAGBANK_CLIENT_ID}:${process.env.PAGBANK_CLIENT_SECRET}`
          ).toString('base64'),
      },
    }
  );
  accessToken = data.access_token;
  return accessToken;
}

async function createOrder(orderData) {
  const token = await getAccessToken();
  const { data } = await axios.post(
    `${PAGBANK_API_URL}/orders`,
    orderData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );
  return data;
}

async function getOrder(orderId) {
  const token = await getAccessToken();
  const { data } = await axios.get(
    `${PAGBANK_API_URL}/orders/${orderId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return data;
}

module.exports = { createOrder, getOrder };
