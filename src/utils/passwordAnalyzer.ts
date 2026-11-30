export type StrengthLevel =
  | 'empty'
  | 'very-weak'
  | 'weak'
  | 'medium'
  | 'strong'
  | 'very-strong';

export interface PasswordAnalysis {
  length: number;
  hasLower: boolean;
  hasUpper: boolean;
  hasNumbers: boolean;
  hasSymbols: boolean;
  level: StrengthLevel;
  label: string;
  borderClass: string;
  bgClass: string;
  crackTimeDisplay: string;
  review: string;
  containsDictionaryWord: boolean;
  containsPattern: boolean;
}

// Common 3+ letter dictionary words and frequent password terms
const COMMON_WORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her',
  'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'man',
  'new', 'now', 'old', 'see', 'two', 'way', 'who', 'boy', 'did', 'its', 'let',
  'put', 'say', 'she', 'too', 'use', 'cat', 'dog', 'bat', 'rat', 'hat', 'mat',
  'sun', 'fun', 'run', 'car', 'red', 'box', 'fox', 'sky', 'key', 'god', 'ace',
  'ice', 'six', 'ten', 'big', 'top', 'mom', 'dad', 'bad', 'sad', 'mad', 'bed',
  'cup', 'bus', 'pen', 'map', 'art', 'war', 'job', 'law', 'tax', 'air', 'sea',
  'eye', 'arm', 'leg', 'egg', 'pie', 'tea', 'fly', 'try', 'win', 'hot', 'dry',
  'love', 'home', 'work', 'pass', 'word', 'user', 'test', 'root', 'blue', 'pink',
  'gold', 'star', 'moon', 'tree', 'bird', 'fish', 'lion', 'bear', 'wolf', 'rose',
  'fire', 'wind', 'rain', 'snow', 'rock', 'king', 'game', 'play', 'time', 'life',
  'good', 'best', 'cool', 'dark', 'baby', 'girl', 'hero', 'zero', 'code', 'hack',
  'safe', 'lock', 'door', 'open', 'free', 'easy', 'hard', 'fast', 'slow', 'true',
  'password', 'qwerty', 'admin', 'welcome', 'hello', 'world', 'letmein', 'dragon',
  'monkey', 'master', 'shadow', 'hunter', 'soccer', 'hockey', 'killer', 'ranger',
  'pepper', 'cheese', 'cookie', 'coffee', 'summer', 'winter', 'spring', 'autumn',
  'secret', 'football', 'baseball', 'sunshine', 'princess', 'iloveyou', 'charlie',
  'michael', 'jennifer', 'thomas', 'daniel', 'jessica', 'ashley', 'superman',
  'batman', 'starwars', 'matrix', 'freedom', 'computer', 'internet', 'security',
  'mountain', 'diamond', 'rainbow', 'flower', 'garden', 'silver', 'golden',
  'orange', 'purple', 'yellow', 'guitar', 'music', 'angel', 'devil', 'magic',
  'power', 'eagle', 'tiger', 'snake', 'shark', 'panda', 'apple', 'banana',
  'cherry', 'lemon', 'melon', 'grape', 'water', 'ocean', 'river', 'forest',
  'desert', 'island', 'planet', 'galaxy', 'rocket', 'castle', 'knight', 'wizard',
  'silver', 'copper', 'bronze', 'chrome', 'shadow', 'spirit', 'energy', 'future',
  'system', 'server', 'client', 'access', 'login', 'portal', 'studio', 'sample',
  'guest', 'trustno1', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm',
  // Common Turkish words
  'sifre', 'parola', 'merhaba', 'selam', 'deneme', 'ankara', 'istanbul', 'izmir',
  'turkiye', 'aslan', 'kartal', 'sevgi', 'hayat', 'gunes', 'yildiz', 'deniz',
  'mavi', 'yesil', 'kedi', 'kopek', 'araba', 'evim', 'guzel', 'canim', 'dost',
]);

const SUBSTRING_DICTIONARY_WORDS = Array.from(COMMON_WORDS).filter((w) => w.length >= 4);

const KEYBOARD_PATTERNS = [
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  '1234567890',
  '0987654321',
  'abcdefghijklmnopqrstuvwxyz',
  'zyxwvutsrqponmlkjihgfedcba',
  'qazwsxedcrfvtgbyhnujmikolp',
];

function normalizeLeet(input: string): string {
  return input
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/@/g, 'a')
    .replace(/\$/g, 's')
    .replace(/!/g, 'i');
}

function detectDictionaryWord(password: string): boolean {
  if (password.length < 3) return false;
  const lower = password.toLowerCase();
  const normalized = normalizeLeet(password);

  if (COMMON_WORDS.has(lower) || COMMON_WORDS.has(normalized)) {
    return true;
  }

  // Strip trailing/leading digits or symbols and check core word
  const alphaOnly = lower.replace(/[^a-z]/g, '');
  const normalizedAlpha = normalized.replace(/[^a-z]/g, '');
  if (alphaOnly.length >= 3 && COMMON_WORDS.has(alphaOnly)) {
    return true;
  }
  if (normalizedAlpha.length >= 3 && COMMON_WORDS.has(normalizedAlpha)) {
    return true;
  }

  for (const word of SUBSTRING_DICTIONARY_WORDS) {
    if (lower.includes(word) || normalized.includes(word)) {
      return true;
    }
  }

  return false;
}

function detectPattern(password: string): boolean {
  if (password.length < 3) return false;
  const lower = password.toLowerCase();

  // Repeated characters (e.g. aaa, 1111)
  if (/(.)\1\1/.test(password)) {
    return true;
  }

  // Keyboard or sequential runs of 3+
  for (let i = 0; i <= lower.length - 3; i++) {
    const slice = lower.slice(i, i + 3);
    for (const pattern of KEYBOARD_PATTERNS) {
      if (pattern.includes(slice)) {
        return true;
      }
    }
  }

  // Repeated short chunk (e.g. ababab, 1212)
  if (/^(.{1,4})\1+$/.test(lower)) {
    return true;
  }

  // Year pattern (1950-2039)
  if (/(19[5-9]\d|20[0-3]\d)/.test(password)) {
    return true;
  }

  return false;
}

function formatCrackTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds > 1e36) {
    return 'Infinite time';
  }
  if (seconds < 0.005) {
    return '0.001 seconds';
  }
  if (seconds < 0.1) {
    return `${seconds.toFixed(2)} seconds`;
  }
  if (seconds < 60) {
    return `${seconds.toFixed(seconds < 10 ? 2 : 1)} seconds`;
  }

  const minutes = seconds / 60;
  if (minutes < 60) {
    const rounded = Math.round(minutes);
    return `${rounded} ${rounded === 1 ? 'minute' : 'minutes'}`;
  }

  const hours = minutes / 60;
  if (hours < 24) {
    const rounded = Math.round(hours);
    return `${rounded} ${rounded === 1 ? 'hour' : 'hours'}`;
  }

  const days = hours / 24;
  if (days < 30.4375) {
    const rounded = Math.round(days);
    return `${rounded} ${rounded === 1 ? 'day' : 'days'}`;
  }

  const months = days / 30.4375;
  if (months < 12) {
    const rounded = Math.round(months);
    return `${rounded} ${rounded === 1 ? 'month' : 'months'}`;
  }

  const years = days / 365.25;
  if (years < 1000) {
    const rounded = Math.round(years);
    return `${rounded.toLocaleString('en-US')} ${rounded === 1 ? 'year' : 'years'}`;
  }

  const scales: Array<[number, string]> = [
    [1e33, 'decillion'],
    [1e30, 'nonillion'],
    [1e27, 'octillion'],
    [1e24, 'septillion'],
    [1e21, 'sextillion'],
    [1e18, 'quintillion'],
    [1e15, 'quadrillion'],
    [1e12, 'trillion'],
    [1e9, 'billion'],
    [1e6, 'million'],
    [1e3, 'thousand'],
  ];

  for (const [divisor, unit] of scales) {
    if (years >= divisor) {
      const value = years / divisor;
      const formatted = value >= 100 ? Math.round(value).toString() : value.toFixed(value >= 10 ? 0 : 1).replace(/\.0$/, '');
      return `${formatted} ${unit} years`;
    }
  }

  return `${Math.round(years)} years`;
}

export function analyzePassword(password: string): PasswordAnalysis {
  const length = password.length;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSymbols = /[^a-zA-Z0-9]/.test(password);

  if (length === 0) {
    return {
      length: 0,
      hasLower: false,
      hasUpper: false,
      hasNumbers: false,
      hasSymbols: false,
      level: 'empty',
      label: 'Enter a password',
      borderClass: 'border-[#7D8287]',
      bgClass: 'bg-[#7D8287]',
      crackTimeDisplay: '0 seconds',
      review: 'Type a password above to check its strength and estimated time to crack.',
      containsDictionaryWord: false,
      containsPattern: false,
    };
  }

  const containsDictionaryWord = detectDictionaryWord(password);
  const containsPattern = detectPattern(password);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasNumbers) poolSize += 10;
  if (hasSymbols) poolSize += 33;
  if (poolSize === 0) poolSize = 26;

  // Effective length penalizes predictable dictionary words or keyboard/repeat patterns
  let effectiveLength = length;
  if (containsDictionaryWord) {
    effectiveLength = Math.max(2, length - Math.min(4, Math.floor(length * 0.45)));
  } else if (containsPattern) {
    effectiveLength = Math.max(2, length - Math.min(3, Math.floor(length * 0.35)));
  }

  // Unique character diversity factor
  const uniqueChars = new Set(password).size;
  if (uniqueChars <= Math.max(2, Math.floor(length / 3)) && length >= 4) {
    effectiveLength = Math.max(2, Math.min(effectiveLength, uniqueChars + 1));
  }

  // For exact 3 lowercase chars, 26^3 = 17,576. At 200,000 guesses/sec => 0.08788 => 0.09 seconds
  const GUESSES_PER_SECOND = 200_000;
  const combinations = Math.pow(poolSize, effectiveLength);
  const seconds = combinations / GUESSES_PER_SECOND;
  const crackTimeDisplay = formatCrackTime(seconds);

  const classCount = [hasLower, hasUpper, hasNumbers, hasSymbols].filter(Boolean).length;

  let level: StrengthLevel;
  let label: string;
  let borderClass: string;
  let bgClass: string;

  if (seconds < 60 || length < 5 || (containsDictionaryWord && length < 8 && classCount <= 2)) {
    level = 'very-weak';
    label = 'Very Weak';
    borderClass = 'border-[#BA3208]';
    bgClass = 'bg-[#BA3208]';
  } else if (seconds < 86400 * 7 || length < 8 || (containsDictionaryWord && classCount < 3 && length < 10)) {
    level = 'weak';
    label = 'Weak';
    borderClass = 'border-[#D96B08]';
    bgClass = 'bg-[#D96B08]';
  } else if (seconds < 86400 * 365 * 50 || length < 8 || classCount < 2) {
    level = 'medium';
    label = 'Medium';
    borderClass = 'border-[#A87904]';
    bgClass = 'bg-[#A87904]';
  } else if (seconds < 86400 * 365 * 100_000 || length < 11 || classCount < 3) {
    level = 'strong';
    label = 'Strong';
    borderClass = 'border-[#4E8B3B]';
    bgClass = 'bg-[#4E8B3B]';
  } else {
    level = 'very-strong';
    label = 'Very Strong';
    borderClass = 'border-[#286625]';
    bgClass = 'bg-[#286625]';
  }

  let review = '';
  if (level === 'very-weak') {
    if (containsDictionaryWord) {
      review =
        'Oh dear, using that password is like leaving your front door wide open. Your password is very weak because it contains a dictionary word.';
    } else if (containsPattern) {
      review =
        'Oh dear, using that password is like leaving your front door wide open. Your password is very weak because it uses a predictable pattern.';
    } else {
      review =
        'Oh dear, using that password is like leaving your front door wide open. Your password is very weak because it is far too short.';
    }
  } else if (level === 'weak') {
    if (containsDictionaryWord) {
      review =
        'Your password is weak because it contains a dictionary word. Try combining multiple unrelated words or adding uppercase letters, numbers, and symbols.';
    } else if (containsPattern) {
      review =
        'Your password is weak because it contains a common sequence or repeated characters. Replace predictable patterns with random characters.';
    } else {
      review =
        'Your password is weak and could be cracked relatively quickly. Use at least 8 characters and include a mix of uppercase letters, numbers, and symbols.';
    }
  } else if (level === 'medium') {
    review =
      'Not bad, your password has moderate strength, but it could still be vulnerable to dedicated cracking tools. Aim for at least 8 characters with a mix of letters, numbers, and symbols.';
  } else if (level === 'strong') {
    review =
      'Looking good! Your password is strong and would take considerable time and computing power to crack. Adding even more characters makes it even safer.';
  } else {
    review =
      'Excellent! Your password is very strong and would take an astronomical amount of time to crack, keeping your accounts well protected.';
  }

  return {
    length,
    hasLower,
    hasUpper,
    hasNumbers,
    hasSymbols,
    level,
    label,
    borderClass,
    bgClass,
    crackTimeDisplay,
    review,
    containsDictionaryWord,
    containsPattern,
  };
}
