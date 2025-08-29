declare module 'crypto-js' {
  export interface WordArray {
    toString(encoder?: Encoder): string;
    concat(wordArray: WordArray): WordArray;
    clamp(): void;
    clone(): WordArray;
    words: number[];
    sigBytes: number;
  }

  export interface Encoder {
    parse(str: string): WordArray;
    stringify(wordArray: WordArray): string;
  }

  export interface Cipher {
    encrypt(message: string | WordArray, key: string | WordArray, cfg?: any): WordArray;
    decrypt(ciphertext: string | WordArray, key: string | WordArray, cfg?: any): WordArray;
  }

  export interface Hasher {
    (message: string | WordArray, key?: string | WordArray): WordArray;
  }

  export interface Hmac {
    (message: string | WordArray, key: string | WordArray): WordArray;
  }

  // 编码器
  export const enc: {
    Base64: Encoder;
    Latin1: Encoder;
    Hex: Encoder;
    Utf8: Encoder;
    Utf16: Encoder;
    Utf16LE: Encoder;
  };

  // 加密算法
  export const AES: Cipher;
  export const DES: Cipher;
  export const TripleDES: Cipher;
  export const Rabbit: Cipher;
  export const RC4: Cipher;
  export const RC4Drop: Cipher;

  // 哈希算法
  export const MD5: Hasher;
  export const SHA1: Hasher;
  export const SHA256: Hasher;
  export const SHA512: Hasher;
  export const SHA3: Hasher;
  export const RIPEMD160: Hasher;

  // HMAC算法
  export const HmacMD5: Hmac;
  export const HmacSHA1: Hmac;
  export const HmacSHA256: Hmac;
  export const HmacSHA512: Hmac;

  // 工具函数
  export function lib: {
    WordArray: {
      random(bytes: number): WordArray;
      create(words?: number[], sigBytes?: number): WordArray;
    };
  };
}