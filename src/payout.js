const axios = require('axios');
const { sha256Hex, hmacSha256Hex } = require('./utils/sign');

const {
  MOCK_MODE,
  PAYOUT_BASE_URL,
  PAYOUT_MERCHANT_ID,
  PAYOUT_API_KEY,
  PAYOUT_API_SECRET,
} = process.env;

function buildSignedUrlAndHeaders(method, resourcePath, bodyRaw) {
  const ts = Date.now().toString();
  const hashedBody = sha256Hex(bodyRaw || '');
  const contentToSign = `${method}:${resourcePath}?timestamp=${ts}:${hashedBody}`;
  const signature = hmacSha256Hex(contentToSign, PAYOUT_API_SECRET);
  const url = `${PAYOUT_BASE_URL}${resourcePath}?timestamp=${ts}&signature=${signature}`;
  const headers = { 'monnet-api-key': PAYOUT_API_KEY, 'Content-Type': 'application/json' };
  return { url, headers, ts, signature };
}

exports.createPayout = async (req, res) => {
  try {
    const resourcePath = `/api/v1/${PAYOUT_MERCHANT_ID}/payouts`;
    const body = req.body || {};
    const bodyRaw = JSON.stringify(body);

    if (MOCK_MODE == 'true') {
      const signed = buildSignedUrlAndHeaders('POST', resourcePath, bodyRaw);
      return res.json({ mocked: true, endpoint: signed.url, headers: signed.headers, request: body, payoutId: "73" });
    }

    const signed = buildSignedUrlAndHeaders('POST', resourcePath, bodyRaw);
    const { data } = await axios.post(signed.url, body, { headers: signed.headers, timeout: 20000 });
    res.json(data);
  } catch (err) {
    console.error('Payout create error:', err.message);
    if (MOCK_MODE == 'true') {
      return res.json({ mocked: true, error: err.message });
    }
    res.status(502).json({ error: 'Upstream error', detail: err.message });
  }
};

exports.getPayoutStatus = async (req, res) => {
  try {
    const { payoutId } = req.params;
    if (!payoutId) return res.status(400).json({ error: 'payoutId is required in URL' });

    const resourcePath = `/api/v1/${PAYOUT_MERCHANT_ID}/payouts/${payoutId}`;
    if (MOCK_MODE == 'true') {
      const signed = buildSignedUrlAndHeaders('GET', resourcePath, '');
      return res.json({ mocked: true, endpoint: signed.url, headers: signed.headers, status: "SUCCESS" });
    }

    const signed = buildSignedUrlAndHeaders('GET', resourcePath, '');
    const { data } = await axios.get(signed.url, { headers: signed.headers, timeout: 20000 });
    res.json(data);
  } catch (err) {
    console.error('Payout status error:', err.message);
    if (MOCK_MODE == 'true') {
      return res.json({ mocked: true, error: err.message });
    }
    res.status(502).json({ error: 'Upstream error', detail: err.message });
  }
};
