import CryptoJS from 'crypto-js';

export class EncryptionService {
  // Генерация ключа для покупателя
  static generateKeyPair() {
    const key = CryptoJS.lib.WordArray.random(32).toString();
    const iv = CryptoJS.lib.WordArray.random(16).toString();
    return { key, iv };
  }

  // Продавец шифрует данные ключом покупателя
  static encryptData(data, buyerPublicKey) {
    try {
      const encrypted = CryptoJS.AES.encrypt(
        JSON.stringify(data),
        buyerPublicKey,
        {
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7,
        },
      ).toString();

      return encrypted;
    } catch (error) {
      console.error('Encryption error:', error);
      throw new Error('Ошибка шифрования данных');
    }
  }

  // Покупатель расшифровывает данные своим ключом
  static decryptData(encryptedData, buyerPrivateKey) {
    try {
      const decrypted = CryptoJS.AES.decrypt(encryptedData, buyerPrivateKey, {
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });

      return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      console.error('Decryption error:', error);
      throw new Error('Ошибка расшифровки данных');
    }
  }

  // Одноразовый просмотр пароля
  static createOneTimeView(data, expiresIn = 300) {
    // 5 минут
    const token = CryptoJS.lib.WordArray.random(32).toString();
    const expiry = Date.now() + expiresIn * 1000;

    return {
      token,
      expiry,
      encryptedData: this.encryptData(data, token),
    };
  }
}
