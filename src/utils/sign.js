const crypto = require('crypto');

function sha256Hex(str) {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
}

function sha512Hex(str) {
  return crypto.createHash('sha512').update(str, 'utf8').digest('hex');
}

function hmacSha256Hex(content, secret) {
  return crypto.createHmac('sha256', secret).update(content, 'utf8').digest('hex');
}

module.exports = { sha256Hex, sha512Hex, hmacSha256Hex };
