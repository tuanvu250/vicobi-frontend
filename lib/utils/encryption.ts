import CryptoJS from 'crypto-js'
const SECRET_KEY =
  process.env.NEXT_PUBLIC_ENCRYPTION_KEY || 'your-secret-key-min-32-chars-long'

/**
 * Mã hóa email để truyền qua URL
 */
export function encryptEmail(email: string): string {
  try {
    const encrypted = CryptoJS.AES.encrypt(email, SECRET_KEY).toString()
    // Convert to URL-safe base64
    return encodeURIComponent(encrypted)
  } catch (error) {
    console.error('Encryption failed:', error)
    throw new Error('Failed to encrypt email')
  }
}

/**
 * Giải mã email từ URL
 */
export function decryptEmail(encryptedEmail: string): string | null {
  try {
    const decrypted = CryptoJS.AES.decrypt(
      decodeURIComponent(encryptedEmail),
      SECRET_KEY,
    )
    const email = decrypted.toString(CryptoJS.enc.Utf8)

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return null
    }

    return email
  } catch (error) {
    console.error('Decryption failed:', error)
    return null
  }
}

/**
 * Tạo token reset password với timestamp
 */
export function createResetToken(email: string): string {
  const payload = {
    email,
    timestamp: Date.now(),
    expiresAt: Date.now() + 15 * 60 * 1000, // 15 phút
  }

  const encrypted = CryptoJS.AES.encrypt(
    JSON.stringify(payload),
    SECRET_KEY,
  ).toString()

  return encodeURIComponent(encrypted)
}

/**
 * Verify và decode reset token
 */
export function verifyResetToken(token: string): { email: string } | null {
  try {
    const decrypted = CryptoJS.AES.decrypt(
      decodeURIComponent(token),
      SECRET_KEY,
    )
    const payload = JSON.parse(decrypted.toString(CryptoJS.enc.Utf8))

    // Check expiration
    if (Date.now() > payload.expiresAt) {
      return null
    }

    return { email: payload.email }
  } catch (error) {
    console.error('Token verification failed:', error)
    return null
  }
}
