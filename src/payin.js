const axios = require('axios');
const { sha256Hex, sha512Hex } = require('./utils/sign');

const {
  MOCK_MODE,
  PAYIN_BASE_URL,
  PAYIN_CREATE_PATH,
  PAYIN_STATUS_PATH_PREFIX,
  PAYIN_MERCHANT_ID,
  PAYIN_KEY_MONNET,
  PAYIN_CURRENCY
} = process.env;

function buildPayinVerification({ merchantId, opNumber, amount, currency, keyMonnet }) {
  const toHash = `${merchantId}${opNumber}${amount}${currency}${keyMonnet}`;
  return sha512Hex(toHash);
}

exports.createPayin = async (req, res) => {
  try {
    const {
      amount = '100.00',
      currency = process.env.PAYIN_CURRENCY || 'MXN',
      merchantOperationNumber,
      method = 'BankTransfer',
      customer = {},
      okUrl,
      errorUrl,
      language = 'ES',
      expirationTime = '030',
      date = new Date().toISOString().slice(0,10)
    } = req.body;

    if (!merchantOperationNumber) {
      return res.status(400).json({ error: 'merchantOperationNumber is required' });
    }
    // Minimal customer validation
    const { name, lastName, email, phone } = customer;
    if (!name || !lastName || !email || !phone) {
      return res.status(400).json({ error: 'customer.name, lastName, email, phone are required' });
    }

    const verification = buildPayinVerification({
      merchantId: PAYIN_MERCHANT_ID,
      opNumber: merchantOperationNumber,
      amount,
      currency,
      keyMonnet: PAYIN_KEY_MONNET
    });

    const body = {
      payinMerchantID: PAYIN_MERCHANT_ID,
      payinAmount: amount,
      payinCurrency: currency,
      payinMerchantOperationNumber: merchantOperationNumber,
      payinMethod: method,
      payinVerification: verification,
      payinCustomerName: name,
      payinCustomerLastName: lastName,
      payinCustomerEmail: email,
      payinCustomerPhone: phone,
      payinLanguage: language,
      payinExpirationTime: expirationTime,
      payinDateTime: date,
      payinTransactionOKURL: okUrl,
      payinTransactionErrorURL: errorUrl,
      URLMonnet: `${PAYIN_BASE_URL}/api-payin/v1/online-payments`,
      typePost: "json"
    };

    // Mocked answer for testing propourses
    if (MOCK_MODE == 'true') {
      return res.json({ mocked: true, endpoint: `${PAYIN_BASE_URL}${PAYIN_CREATE_PATH}`, request: body, url: "https://cert.monnetpayments.com/fake-redirect/123" });
    }

    const { data } = await axios.post(`${PAYIN_BASE_URL}${PAYIN_CREATE_PATH}`, body, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 15000
    });
    res.json(data);
  } catch (err) {
    console.error('Payin create error:', err.message);
    if (MOCK_MODE == 'true') {
      return res.json({ mocked: true, error: err.message, url: "https://cert.monnetpayments.com/fake-redirect/123" });
    }
    res.status(502).json({ error: 'Upstream error', detail: err.message });
  }
};

exports.getPayinStatus = async (req, res) => {
  try {
    const { merchantOperationNumber } = req.body;
    if (!merchantOperationNumber) {
      return res.status(400).json({ error: 'merchantOperationNumber is required' });
    }

    const authorization = sha256Hex(`${PAYIN_MERCHANT_ID}${PAYIN_KEY_MONNET}`);
    const body = { payinMerchantOperationNumber: merchantOperationNumber };

    if (MOCK_MODE == 'true') {
      return res.json({ mocked: true, endpoint: `${PAYIN_BASE_URL}${PAYIN_STATUS_PATH_PREFIX}/${PAYIN_MERCHANT_ID}/operations`, request: body, state: "PAID" });
    }

    const { data } = await axios.post(
      `${PAYIN_BASE_URL}${PAYIN_STATUS_PATH_PREFIX}/${PAYIN_MERCHANT_ID}/operations`,
      body,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization
        },
        timeout: 15000
      }
    );
    res.json(data);
  } catch (err) {
    console.error('Payin status error:', err.message);
    if (MOCK_MODE == 'true') {
      return res.json({ mocked: true, error: err.message, state: "UNKNOWN" });
    }
    res.status(502).json({ error: 'Upstream error', detail: err.message });
  }
};
