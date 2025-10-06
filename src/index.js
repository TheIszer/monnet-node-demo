require('dotenv').config();
const express = require('express');
const morgan = require('morgan');

const payin = require('./payin');
const payout = require('./payout');



const app = express();
app.use(express.json());
app.use(morgan('dev'));

// DEMO: Allow request from any origin
const cors = require('cors');
app.use(cors());
app.use(express.static('public'));

app.get('/', (_, res) => {
  res.json({ ok: true, name: 'Monnet Node Demo', time: new Date().toISOString() });
});

// Payin routes
app.post('/payin', payin.createPayin);
app.post('/payin/status', payin.getPayinStatus);

// Payout routes
app.post('/payout', payout.createPayout);
app.get('/payout/:payoutId', payout.getPayoutStatus);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
