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
    } else {
      setIsUsernameLocked(false); 
    }
  }, []);

  const analysis = useMemo(() => analyzePassword(password), [password]);
const submitScore = () => {
  
    if (username.trim() === "") {
      alert("Lütfen teste başlamadan önce bir Kullanıcı Adı belirleyin!");
      
      const userInput = document.querySelector('input[placeholder="e.g. Captain_35"]') as HTMLInputElement;
      if (userInput) userInput.focus();
      return;
    }

    if (!password) {
      alert("Lütfen test etmek için bir şifre girin.");
      return;
    }

    if (!isUsernameLocked) {
      document.cookie = `csr_username=${encodeURIComponent(username)}; domain=.naophoria.com; path=/; max-age=86400`;
      setIsUsernameLocked(true); 
    }

    let hamPuan = 0;
    
    if (password.length < 6) {
      hamPuan = 0;
    } else if (password.length < 8) {
      hamPuan = 25;
    } else if (password.length < 12) {
      hamPuan = 50;
    } else {
      hamPuan = 75; 
    }

    let cesitlilik = 0;
    if (/[a-z]/.test(password)) cesitlilik++;
    if (/[A-Z]/.test(password)) cesitlilik++;
    if (/[0-9]/.test(password)) cesitlilik++;
    if (/[^A-Za-z0-9]/.test(password)) cesitlilik++; 

    if (cesitlilik === 1 && password.length >= 6) {
      hamPuan = Math.max(0, hamPuan - 25);
    } else if (cesitlilik === 3) {
      hamPuan += 15;
    } else if (cesitlilik === 4) {
      hamPuan += 25;
    }

    const finalScore = Math.min(100, Math.max(0, hamPuan));

    const scriptURL = "https://script.google.com/macros/s/AKfycbymUo1jVqIUAFtzxPh8yyhCMHd3BalsiFJbUGpDfo7TF6N8oQgsEw-jIBTOKiR9RfFt/exec";
    
    fetch(scriptURL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        game: "password",
        username: username,
        score: finalScore
      })
    }).then(() => alert(`Skorunuz (${finalScore} Puan) başarıyla kaydedildi!`));
  };


    const scoreMultiplier = [0, 25, 50, 75, 100];
    const finalScore = analysis.score !== undefined ? scoreMultiplier[analysis.score] : 0;

    const scriptURL = "https://script.google.com/macros/s/AKfycbymUo1jVqIUAFtzxPh8yyhCMHd3BalsiFJbUGpDfo7TF6N8oQgsEw-jIBTOKiR9RfFt/exec";
    
    fetch(scriptURL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        game: "password",
        username: username,
        score: finalScore
      })
    }).then(() => alert(`Skorunuz (${finalScore} Puan) başarıyla kaydedildi!`));
  };

  const indicators = [
    { label: 'Lower case', active: analysis.hasLower },
    { label: 'Upper case', active: analysis.hasUpper },
    { label: 'Numbers', active: analysis.hasNumbers },
    { label: 'Symbols', active: analysis.hasSymbols },
  ];

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center px-5 py-12 bg-[#0f172a]">
      <section aria-label="Password strength test" className="w-full max-w-[680px] mx-auto bg-[#1e293b] p-6 sm:p-8 rounded-xl shadow-lg border border-[#475569]">
        
        <h1 className="text-[28px] sm:text-[34px] font-bold text-[#38bdf8] text-center mb-6">
          CSR Password Test
        </h1>

        {//}
        <div className="mb-6 w-full max-w-[400px] mx-auto">
          <label className="block text-[#38bdf8] text-sm font-bold mb-2 text-center">
            Participant Nickname (For Leaderboard)
          </label>
          <input
            type="text"
            placeholder="e.g. Captain_35"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            readOnly={isUsernameLocked}
            className={`w-full text-center text-[16px] py-3 px-4 outline-none border rounded-lg font-semibold transition-colors
              ${isUsernameLocked 
                ? 'bg-[#334155] border-[#475569] text-gray-400 cursor-not-allowed' 
                : 'bg-[#0f172a] border-[#38bdf8] text-white focus:ring-2 focus:ring-[#38bdf8]'
              }`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mb-3">
          <p className="text-[14px] sm:text-[15.5px] text-gray-300 leading-snug">
            <strong className="font-bold text-white">Tip:</strong> Try to make your passwords at least 8 characters long
          </p>

          <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[13.5px] sm:text-[14px] text-gray-300 py-1 shrink-0">
            <span>Show password:</span>
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              className="w-4 h-4 accent-[#38bdf8] cursor-pointer rounded-[2px]"
            />
          </label>
        </div>

        <form onSubmit={(e) => e.preventDefault()} autoComplete="off">
          {//}
          <div className={`w-full border-[3px] rounded-lg overflow-hidden transition-colors duration-150 ${analysis.borderClass} ${analysis.bgClass}`}>
            <input
              id="password-test-input"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="w-full bg-[#0f172a] text-white placeholder:text-gray-500 text-center text-[22px] sm:text-[25px] py-4 px-4 outline-none tracking-[0.1em]"
            />
            <div role="status" aria-live="polite" className={`w-full py-2 px-4 text-center text-white font-bold text-[15px] transition-colors duration-150 select-none ${analysis.bgClass}`}>
              {analysis.label}
            </div>
          </div>
        </form>

        <div className="mt-4 px-3 sm:px-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[13.5px] sm:text-[14px]">
          <span className="font-bold text-white tabular-nums whitespace-nowrap">
            {analysis.length} {analysis.length === 1 ? 'character' : 'characters'} containing:
          </span>
          <div className="flex flex-1 items-center justify-between sm:justify-around gap-4 min-w-[260px]">
            {indicators.map((item) => (
              <span key={item.label} className={`whitespace-nowrap transition-colors duration-150 ${item.active ? 'text-[#4ade80] font-bold' : 'text-gray-500 font-normal'}`}>
                {item.label}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-10 sm:mt-11 text-center">
          <p className="text-[14px] text-gray-400 mb-1">Time to crack your password:</p>
          <p aria-live="polite" className="text-[32px] sm:text-[36px] font-bold text-white tracking-[-0.01em] tabular-nums leading-tight">
            {analysis.crackTimeDisplay}
          </p>
        </div>

        <div className="mt-6 text-center max-w-[610px] mx-auto">
          <p className="text-[14px] sm:text-[15px] leading-[1.55] text-gray-300">
            <strong className="font-bold text-white">Review:</strong> {analysis.review}
          </p>
        </div>

        {//}
        <div className="mt-8 text-center">
          <button
            onClick={submitScore}
            className="bg-[#38bdf8] text-[#0f172a] px-8 py-3 rounded-lg font-bold text-[16px] hover:bg-[#0284c7] hover:text-white transition-all transform active:scale-95 shadow-lg w-full max-w-[400px]"
          >
            Sonucu ve Puanı Kaydet
          </button>
        </div>

      </section>
    </main>
  );
}
