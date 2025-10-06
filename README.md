# Monnet Node.js Demo — Payin (v3) & Payout

Simple and Small Node.js Express server that can handle:

Payin V3:
    - Create a Transaction
    - Get Status Transaction
    - 
Payout (V1):
    - Create Payout
    - Get Payout Status

## 1) Requirements
- Node.js 18+
- Sandbox credentials or set Mock=true in .env

## 2) Instalation
```bash
npm install
cp .env.example .env
# Fill .env with your credentials or MOCK_MODE=true
```

## 3) Execution
For running the server:
```bash
npm start
# Server listening on http://localhost:3000

# You can visualize a small front end demo at: http://localhost:3000
```
---

## 4) Endpoints and testing cases

### A) Payin — Create a Transaction (v3)
`POST /payin`
Example Body:
```json
{
  "amount": "100.00",
  "currency": "MXN",
  "merchantOperationNumber": "ORDER-12345",
  "method": "BankTransfer",
  "customer": {
    "name": "Juan",
    "lastName": "Perez",
    "email": "juan.perez@example.com",
    "phone": "5555555555"
  },
  "okUrl": "https://merchant.test/ok",
  "errorUrl": "https://merchant.test/error"
}
```
Expected response: JSON

### B) Payin — Get Status Transaction
`POST /payin/status`
Body example:
```json
{ "merchantOperationNumber": "ORDER-12345" }
```

### C) Payout — Create Payout
`POST /payout`
Example body:
```json
{
  "country": "MEX",
  "amount": 10000,
  "currency": "MXN",
  "orderId": "R123456",
  "description": "Opcional",
  "beneficiary": {
    "customerId": "12345",
    "userName": "testUser",
    "name": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "phoneNumber": "5555555555",
    "document": { "type": 3, "number": "PEGM9007151H0" },
    "address": {
      "street": "9 de Julio",
      "houseNumber": "123",
      "additionalInfo": "Extra info",
      "city": "CDMX",
      "province": "CDMX",
      "country": "MEX",
      "zipCode": "01000"
    }
  },
  "destination": {
    "bankAccount": {
      "bankCode": "002",
      "accountType": 1,
      "clabe": "002123451234534510"
    }
  },
  "subMerchantInfo": {
    "code": "1111",
    "name": "Prueba",
    "url": "http://prueba.com"
  }
}
```

### D) Payout — Get Status
`GET /payout/:payoutId`

---

## 5) Credentials 

### Payin `payinVerification` (SHA-512)
```
SHA512(
  payinMerchantID +
  payinMerchantOperationNumber +
  payinAmount +
  payinCurrency +
  KeyMonnet
)
```

### Payin Status — Header `authorization` (SHA-256)
```
authorization = SHA256(PAYIN_MERCHANT_ID + PAYIN_KEY_MONNET)
```

### Payout — HMAC-SHA256 Signature
```
hashedBody = SHA256(JSON.stringify(body) || "")
contentToSign = METHOD + ":" + resourcePath + "?timestamp=" + timestamp + ":" + hashedBody
signature = HMAC_SHA256(contentToSign, PAYOUT_API_SECRET)
# Send:
#   - Header: monnet-api-key: {PAYOUT_API_KEY}
#   - Query: ?timestamp={ts}&signature={signature}
```

---

## 6) cURL Example

### Create Payin
```bash
curl -X POST http://localhost:3000/payin   -H "Content-Type: application/json"   -d '{
    "amount": "100.00",
    "currency": "MXN",
    "merchantOperationNumber": "ORDER-12345",
    "method": "BankTransfer",
    "customer": {
      "name": "Juan",
      "lastName": "Perez",
      "email": "juan.perez@example.com",
      "phone": "5555555555"
    },
    "okUrl": "https://merchant.test/ok",
    "errorUrl": "https://merchant.test/error"
  }'
```

### Status Payin
```bash
curl -X POST http://localhost:3000/payin/status   -H "Content-Type: application/json"   -d '{"merchantOperationNumber":"ORDER-12345"}'
```

### Create Payout
```bash
curl -X POST http://localhost:3000/payout   -H "Content-Type: application/json"   -d @payout.json
```

### Status Payout
```bash
curl http://localhost:3000/payout/73
```

---

## 7) Estructura
```
public/
  index.html
  script.js
src/
  index.js
  payin.js
  payout.js
  utils/
    sign.js
.env.example
```
