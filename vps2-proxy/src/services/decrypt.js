import forge from 'node-forge'
import CryptoJS from 'crypto-js'

// RSA private key dari JS bundle DramaBoss (f6 variable)
const PRIVATE_KEY_B64 = 'MIICeQIBADANBgkqhkiG9w0BAQEFAASCAmMwggJfAgEAAoGBAKW9glbcz9uX1PDVSN0pYj1UPuguUiIvFc5B9FaOThXwX6F2WpAKBhMVunX68U/cK5VuaB3n3ecKiitSogaBKhIYQkpYU+FjZyMPrwlpCdvg8mV1V3SzFUXKPMEhlOQj7wYiljsablqHcnPnY08HypdUBtlI2Cdu6i6yfey5aZw/AgMBAAECgYEAiZXcEUeUtXJBLvufVRj5mHfLEOsC+6WisGpH72KKp+O3P04Et/XaPRWYiEAc+nKHK7FPdSP6LcWuFXCvWD75MFhccbT3pQxUiNbqL1teXVa66eceeAmqXxVHljy+u4M/As+hd0eMlW3OTKFCCJqSLeFm2hstTgFdXTpTp9fYCkECQQD34W2H1HJPC3qKkeCdETER95AO8yKsW1kMjjLQyyPbx+jE9MZMgGIGGM89L/Ub5nzcdOgQRXbPLNXKaatXrqLZAkEAqytNxz/v9HJyRvLuO9eTFmPNPYvLXzxIjphZGpNkO3RtKMIK4y4v8a6YTP/mzWemNGPxeZZkcC3Vxi0gyL6Y1wJBAJcyiuPqQxtR7hot5usHfH3wGo/z4DdvtL6C0h4neqTpqGLSx04MlT4QzgANi53MFmdGa/LY3CJ8v58qm1ftbukCQQCX3N6v1bEt/tAW1He7TiLorXktjrbL8u8o3E/JvVUjTsN+ctI4BwVwdogXYL9EJB6Ywsc+KclIodHVdrpsgHWXAkEAs5qPWOP3M/YxSrXyXn2udc3DsgaQbPBFRYeKOKpmYYFnwZIaQTLSac3bFoHnu98xGKF5C7tV9WLgzLElgpoQqQ=='

function toPem(b64) {
  const lines = b64.match(/.{1,64}/g).join('\n')
  return `-----BEGIN PRIVATE KEY-----\n${lines}\n-----END PRIVATE KEY-----`
}

// Konversi raw string AES key ke CryptoJS WordArray (sama dengan p6() di JS bundle)
function stringToWordArray(str) {
  const len = str.length
  const words = []
  for (let i = 0; i < len; i += 4) {
    words.push(
      (str.charCodeAt(i) << 24) |
      ((i + 1 < len ? str.charCodeAt(i + 1) : 0) << 16) |
      ((i + 2 < len ? str.charCodeAt(i + 2) : 0) << 8) |
      (i + 3 < len ? str.charCodeAt(i + 3) : 0)
    )
  }
  return CryptoJS.lib.WordArray.create(words, len)
}

/**
 * Dekripsi response DramaBoss.
 * Sama persis dengan fungsi Ep() di BfewY4io.js:
 *   - RSA-OAEP decrypt encryptedKey → AES key
 *   - AES-CBC decrypt ciphertext dengan key + iv
 *
 * @param {string} encryptedKey - dari response header "encrypt-key" (base64)
 * @param {string} iv           - dari response header "iv" (base64)
 * @param {string} ciphertext   - dari response body .data (base64)
 * @returns {object|string} data yang sudah didekripsi
 */
export function decryptResponse(encryptedKey, iv, ciphertext) {
  const privateKey = forge.pki.privateKeyFromPem(toPem(PRIVATE_KEY_B64))

  // RSA-OAEP decrypt → dapat raw AES key string
  const encKeyBytes = forge.util.decode64(encryptedKey)
  const aesKeyRaw = privateKey.decrypt(encKeyBytes, 'RSA-OAEP', {
    md: forge.md.sha256.create(),
  })

  // Convert ke CryptoJS WordArray
  const aesKey = stringToWordArray(aesKeyRaw)
  const aesIv = CryptoJS.enc.Base64.parse(iv)

  // AES-CBC decrypt
  const decrypted = CryptoJS.AES.decrypt(
    { ciphertext: CryptoJS.enc.Base64.parse(ciphertext) },
    aesKey,
    { iv: aesIv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 }
  ).toString(CryptoJS.enc.Utf8)

  try {
    return JSON.parse(decrypted)
  } catch {
    return decrypted
  }
}
