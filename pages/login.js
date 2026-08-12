/* ============================================
   ORVYN — Login Page
   ============================================ */

const LoginPage = (() => {
    'use strict';

    function mount() {
        const content = document.getElementById('page-content');
        if (!content) return;

        content.innerHTML = `
            <div class="h-[100dvh] w-full flex flex-col items-center justify-center relative overflow-hidden" style="background-color: #F4FBF6;">
                <div class="w-full flex flex-col items-center justify-center z-10 px-6 max-w-sm mx-auto">
                    <div class="relative w-20 h-20 mb-6 flex items-center justify-center rounded-full bg-white shadow-[0_8px_32px_rgba(26,143,74,0.15)]">
                        <span class="text-[40px] leading-none" style="transform: translateY(-2px);">🔐</span>
                    </div>
                    <h1 class="text-[28px] font-extrabold text-[#0D1710] mb-2 text-center">Giriş Yap</h1>
                    <p class="text-[15px] font-[400] opacity-80 text-gray-500 text-center mb-8">Devam etmek için hesabınıza giriş yapın.</p>
                    
                    <div class="w-full mb-4 relative">
                        <input type="email" id="login-email" placeholder="E-posta adresiniz" 
                            class="w-full h-14 pl-4 pr-4 rounded-[24px] border-2 border-gray-100 glass-panel focus:border-[#EA580C] focus:ring-4 focus:ring-[#EA580C]/10 transition-all outline-none text-[15px] font-semibold text-gray-800 placeholder-gray-400">
                    </div>

                    <div class="w-full mb-8 relative">
                        <input type="password" id="login-password" placeholder="Şifreniz" 
                            class="w-full h-14 pl-4 pr-4 rounded-[24px] border-2 border-gray-100 glass-panel focus:border-[#EA580C] focus:ring-4 focus:ring-[#EA580C]/10 transition-all outline-none text-[15px] font-semibold text-gray-800 placeholder-gray-400">
                        <div class="text-right mt-2">
                            <button id="btn-forgot-password" class="text-[13px] font-[400] opacity-70 text-[#EA580C] font-semibold hover:underline bg-transparent border-none cursor-pointer">Şifremi unuttum?</button>
                        </div>
                    </div>
                    
                    <button id="btn-firebase-login" class="w-full h-14 rounded-[24px] bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-white font-bold text-[16px] shadow-[0_8px_24px_rgba(234,88,12,0.3)] cursor-pointer border-none relative overflow-hidden">
                        <span id="btn-text">Giriş Yap</span>
                        <div id="btn-spinner" class="hidden absolute inset-0 flex items-center justify-center bg-[#EA580C]">
                            <svg class="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        </div>
                    </button>

                    <!-- Guest Button -->
                    <button id="btn-guest-login" class="w-full h-14 rounded-[24px] bg-gray-100 hover:bg-gray-200 active:scale-[0.98] transition-all flex items-center justify-center gap-3 text-gray-700 font-bold text-[16px] border-none mt-4 cursor-pointer relative overflow-hidden">
                        <span class="text-[20px] leading-none">👤</span>
                        <span id="btn-guest-text">Misafir Olarak Devam Et</span>
                        <div id="btn-guest-spinner" class="hidden absolute inset-0 flex items-center justify-center bg-gray-100">
                            <svg class="animate-spin h-6 w-6 text-gray-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        </div>
                    </button>
                    
                    <div id="login-error" class="mt-4 text-center text-[13px] font-[400] opacity-70 text-red-500 hidden"></div>

                    <div class="mt-8 text-center">
                        <p class="text-[15px] font-[400] opacity-80 text-gray-500 font-medium">Hesabınız yok mu? 
                            <a href="#signup" class="text-[#EA580C] font-bold hover:underline cursor-pointer">Kayıt Ol</a>
                        </p>
                    </div>
                </div>
            </div>
        `;

        _bindEvents();
        
        const nav = document.getElementById('bottom-nav');
        if (nav) nav.style.display = 'none';
        
        const header = document.querySelector('header');
        if (header) header.style.display = 'none';
    }

    function unmount() {
        const nav = document.getElementById('bottom-nav');
        if (nav) nav.style.display = 'flex';
        
        const header = document.querySelector('header');
        if (header) header.style.display = 'block';
    }

    function _getFriendlyErrorMessage(error) {
        // Her zaman tüm hatayı konsola yazdır
        console.log("FirebaseAuthError:", error.code, error.message);
        
        const code = error.code || 'Bilinmeyen Hata';
        const rawMessage = error.message || 'Detay yok';
        
        let message = '';
        switch (code) {
            case 'auth/invalid-credential':
            case 'auth/user-not-found':
            case 'auth/wrong-password':
                message = 'E-posta veya şifre hatalı.';
                break;
            case 'auth/invalid-email':
                message = 'Lütfen geçerli bir e-posta adresi girin.';
                break;
            case 'auth/network-request-failed':
                message = 'İnternet bağlantınızı kontrol edin.';
                break;
            case 'auth/too-many-requests':
                message = 'Çok fazla deneme yaptınız. Lütfen daha sonra tekrar deneyin.';
                break;
            case 'auth/invalid-api-key':
                message = 'Geçersiz API Anahtarı (Firebase yapılandırmanızı kontrol edin).';
                break;
            case 'auth/configuration-not-found':
                message = 'Firebase yapılandırması bulunamadı.';
                break;
            case 'auth/popup-blocked':
                message = 'Açılır pencere engellendi. Lütfen izin verin.';
                break;
            case 'auth/operation-not-allowed':
                message = 'Bu giriş yöntemine izin verilmiyor (Firebase Console üzerinden aktifleştirin).';
                break;
            case 'auth/popup-closed-by-user':
                message = 'Google ile giriş iptal edildi.';
                break;
            default:
                message = `Bir hata oluştu.`;
                break;
        }
        
        // UI'da debug edebilmek için gerçek hata kodu ve mesajını da göster
        return `${message} | FirebaseAuthError: ${code} - ${rawMessage}`;
    }

    function _bindEvents() {
        const btnLogin = document.getElementById('btn-firebase-login');

        const btnForgotPwd = document.getElementById('btn-forgot-password');
        const emailInput = document.getElementById('login-email');
        const passwordInput = document.getElementById('login-password');
        const errorDiv = document.getElementById('login-error');
        const btnText = document.getElementById('btn-text');
        const btnSpinner = document.getElementById('btn-spinner');
        const btnGuest = document.getElementById('btn-guest-login');
        const btnGuestText = document.getElementById('btn-guest-text');
        const btnGuestSpinner = document.getElementById('btn-guest-spinner');

        // Email / Password Login
        if (btnLogin) {
            btnLogin.addEventListener('click', async () => {
                const email = emailInput.value.trim();
                const password = passwordInput.value.trim();

                // Eğer modül yüklenemediyse (örn: file:// üzerinden açıldıysa)
                if (!window.FirebaseApp) {
                    errorDiv.textContent = 'Sistem bağlantısı kurulamadı. Dosyayı doğrudan açmak (file://) yerine bir yerel sunucu (Live Server) üzerinden çalıştırdığınızdan emin olun.';
                    errorDiv.classList.remove('hidden');
                    return;
                }

                if (!email || !password) {
                    errorDiv.textContent = 'Lütfen e-posta ve şifrenizi girin.';
                    errorDiv.classList.remove('hidden');
                    return;
                }
                
                errorDiv.classList.add('hidden');
                btnText.classList.add('invisible');
                btnSpinner.classList.remove('hidden');
                btnLogin.disabled = true;

                try {
                    await window.FirebaseApp.login(email, password);
                    if (typeof Toast !== 'undefined') {
                        Toast.show('Başarıyla giriş yapıldı!', 'success');
                    }
                } catch (error) {
                    errorDiv.textContent = _getFriendlyErrorMessage(error);
                    errorDiv.classList.remove('hidden');
                    
                    btnText.classList.remove('invisible');
                    btnSpinner.classList.add('hidden');
                    btnLogin.disabled = false;
                }
            });
            
            [emailInput, passwordInput].forEach(input => {
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        btnLogin.click();
                    }
                });
            });
        }


        // Guest Login
        if (btnGuest) {
            btnGuest.addEventListener('click', async () => {
                if (!window.FirebaseApp) {
                    errorDiv.textContent = 'Sistem bağlantısı kurulamadı. Dosyayı doğrudan açmak (file://) yerine bir yerel sunucu (Live Server) üzerinden çalıştırdığınızdan emin olun.';
                    errorDiv.classList.remove('hidden');
                    return;
                }
                
                errorDiv.classList.add('hidden');
                btnGuestText.classList.add('invisible');
                btnGuestSpinner.classList.remove('hidden');
                btnGuest.disabled = true;

                try {
                    await window.FirebaseApp.loginAsGuest();
                    if (typeof Toast !== 'undefined') {
                        Toast.show('Misafir olarak başarıyla giriş yapıldı!', 'success');
                    }
                } catch (error) {
                    errorDiv.textContent = _getFriendlyErrorMessage(error);
                    errorDiv.classList.remove('hidden');
                    
                    btnGuestText.classList.remove('invisible');
                    btnGuestSpinner.classList.add('hidden');
                    btnGuest.disabled = false;
                }
            });
        }

        // Forgot Password
        if (btnForgotPwd) {
            btnForgotPwd.addEventListener('click', async (e) => {
                e.preventDefault();
                
                // Eğer modül yüklenemediyse
                if (!window.FirebaseApp) {
                    errorDiv.textContent = 'Sistem bağlantısı kurulamadı. Dosyayı doğrudan açmak (file://) yerine bir yerel sunucu (Live Server) üzerinden çalıştırdığınızdan emin olun.';
                    errorDiv.classList.remove('hidden');
                    return;
                }
                
                const email = emailInput.value.trim();
                
                if (!email) {
                    errorDiv.textContent = 'Şifrenizi sıfırlamak için lütfen e-posta adresinizi girin.';
                    errorDiv.classList.remove('hidden');
                    return;
                }

                errorDiv.classList.add('hidden');
                btnForgotPwd.textContent = 'Gönderiliyor...';
                btnForgotPwd.disabled = true;

                try {
                    await window.FirebaseApp.resetPassword(email);
                    if (typeof Toast !== 'undefined') {
                        Toast.show('Şifre sıfırlama bağlantısı e-postanıza gönderildi.', 'success');
                    } else {
                        alert('Şifre sıfırlama bağlantısı e-postanıza gönderildi.');
                    }
                    btnForgotPwd.textContent = 'Şifremi unuttum?';
                    btnForgotPwd.disabled = false;
                } catch (error) {
                    errorDiv.textContent = _getFriendlyErrorMessage(error);
                    errorDiv.classList.remove('hidden');
                    btnForgotPwd.textContent = 'Şifremi unuttum?';
                    btnForgotPwd.disabled = false;
                }
            });
        }
    }

    return {
        mount,
        unmount
    };
})();
