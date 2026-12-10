import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

document.addEventListener('DOMContentLoaded', () => {
    // Çerezi okuyan küçük fonksiyon
    const eslesme = document.cookie.match(/(?:^|; )csr_username=([^;]*)/);
    const cookieUser = eslesme ? decodeURIComponent(eslesme[1]) : null;
    
    // Arkadaşınızın HTML'indeki input ID'sini buraya yazın
    const isimKutusu = document.getElementById('username-input') as HTMLInputElement; 

    if (cookieUser && isimKutusu) {
        isimKutusu.value = cookieUser;
        isimKutusu.readOnly = true;
        isimKutusu.style.backgroundColor = "#e9ecef";
    } else if (isimKutusu) {
        isimKutusu.readOnly = false;
    }

    // Şifre testi "Tamamla / Başla" butonuna basıldığında ismi çereze kaydetme:
    const submitBtn = document.getElementById('submit-btn'); // Kendi buton ID'niz
    if(submitBtn) {
        submitBtn.addEventListener('click', () => {
            if(isimKutusu.value.trim() !== "") {
                document.cookie = `csr_username=${encodeURIComponent(isimKutusu.value)}; domain=.naophoria.com; path=/; max-age=86400`;
            }
        });
    }
});
