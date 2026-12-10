/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState, useEffect } from 'react';
import { analyzePassword } from './utils/passwordAnalyzer';

export default function App() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [isUsernameLocked, setIsUsernameLocked] = useState(false);

  useEffect(() => {
    const match = document.cookie.match(/(?:^|; )csr_username=([^;]*)/);
    const cookieUser = match ? decodeURIComponent(match[1]) : null;

    if (cookieUser) {
      setUsername(cookieUser);
      setIsUsernameLocked(true);
    }
  }, []);

  const analysis = useMemo(() => analyzePassword(password), [password]);

  const submitScore = () => {
    if (!password) {
      alert("Lütfen test etmek için bir şifre girin.");
      return;
    }

    if (!isUsernameLocked && username.trim() !== "") {
      document.cookie = `csr_username=${encodeURIComponent(username)}; domain=.naophoria.com; path=/; max-age=86400`;
      setIsUsernameLocked(true);
    }

    const finalScore = analysis.score !== undefined ? analysis.score * 25 : 50;

    const scriptURL = "https://script.google.com/macros/s/AKfycbwb-_Nrz6KaCU9SeowEwZ96vdFrI7pFLRLiwH-Aw6RZ6OKYiuU72svlIR9p3jAzudAQ/exec";
    fetch(scriptURL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        game: "password",
        username: username || "Bilinmeyen",
        score: finalScore
      })
    }).then(() => alert("Şifre puanınız kaydedildi!"));
  };

  const indicators = [
    { label: 'Lower case', active: analysis.hasLower },
    { label: 'Upper case', active: analysis.hasUpper },
    { label: 'Numbers', active: analysis.hasNumbers },
    { label: 'Symbols', active: analysis.hasSymbols },
  ];

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center px-5 py-12 bg-[radial-gradient(ellipse_at_50%_42%,#F0F1F3_0%,#E1E3E6_55%,#CFD2D6_100%)]">
      <section
        aria-label="Password strength test"
        className="w-full max-w-[680px] mx-auto"
      >
        <h1 className="text-[28px] sm:text-[34px] font-normal tracking-[-0.015em] text-[#2A2C2E] leading-tight mb-2">
          CSR Password Test
        </h1>

        <div className="mb-4 w-full">
        <input
        type="text"
        placeholder="Kullanıcı Adı"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        readOnly={isUsernameLocked}
        className={`w-full text-center text-[18px] py-2 px-4 outline-none border-2 rounded ${isUsernameLocked ? 'bg-[#e9ecef] border-gray-300 text-gray-600' : 'bg-white border-[#26282A] text-[#26282A]'}`}
        />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mb-3">
          <p className="text-[14px] sm:text-[15.5px] text-[#26282A] leading-snug">
            <strong className="font-bold">Tip:</strong> Try to make your passwords at least 8 characters long
          </p>

          <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[13.5px] sm:text-[14px] text-[#333639] py-1 shrink-0">
            <span>Show password:</span>
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              className="w-4 h-4 accent-[#333639] cursor-pointer rounded-[2px] border border-[#6E7276] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#26282A]"
            />
          </label>
        </div>

        <form onSubmit={(e) => e.preventDefault()} autoComplete="off">
          <div
            className={`w-full border-[5px] transition-colors duration-150 ${analysis.borderClass} ${analysis.bgClass}`}
          >
            <label htmlFor="password-test-input" className="sr-only">
              Password to test
            </label>
            <input
              id="password-test-input"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoFocus
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="w-full bg-[#ECEEEF] text-[#26282A] placeholder:text-[#90959A] placeholder:text-[16px] placeholder:tracking-normal text-center text-[22px] sm:text-[25px] leading-none py-3 px-4 outline-none tracking-[0.1em] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#26282A]/30"
            />

            <div
              role="status"
              aria-live="polite"
              className={`w-full py-2 px-4 text-center text-white font-bold text-[15px] tracking-[0.01em] transition-colors duration-150 select-none ${analysis.bgClass}`}
            >
              {analysis.label}
            </div>
          </div>
        </form>

        <div className="mt-3.5 px-3 sm:px-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[13.5px] sm:text-[14px]">
          <span className="font-bold text-[#1F2123] tabular-nums whitespace-nowrap">
            {analysis.length} {analysis.length === 1 ? 'character' : 'characters'} containing:
          </span>

          <div className="flex flex-1 items-center justify-between sm:justify-around gap-4 min-w-[260px]">
            {indicators.map((item) => (
              <span
                key={item.label}
                aria-label={`${item.label}: ${item.active ? 'included' : 'not included'}`}
                className={`whitespace-nowrap transition-colors duration-150 ${
                  item.active
                    ? 'text-[#4D8A3C] font-medium'
                    : 'text-[#8B8F94] font-normal'
                }`}
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-10 sm:mt-11 text-center">
          <p className="text-[14px] text-[#33363A] mb-1">
            Time to crack your password:
          </p>
          <p
            aria-live="polite"
            className="text-[32px] sm:text-[36px] font-normal text-[#232527] tracking-[-0.01em] tabular-nums leading-tight"
          >
            {analysis.crackTimeDisplay}
          </p>
        </div>

        <div className="mt-8 sm:mt-9 text-center max-w-[610px] mx-auto">
          <p className="text-[14px] sm:text-[15px] leading-[1.55] text-[#26282A]">
            <strong className="font-bold">Review:</strong> {analysis.review}
          </p>
        </div>
        <div className="mt-8 text-center">
        <button
        onClick={submitScore}
        className="bg-[#26282A] text-white px-6 py-3 rounded-lg font-bold text-[16px] hover:bg-black transition-colors"
        >
        Sonucu ve Puanı Kaydet
        </button>
        </div>
      </section>
    </main>
  );
}
