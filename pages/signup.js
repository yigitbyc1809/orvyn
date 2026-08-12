/* ============================================
   ORVYN — Signup Page
   ============================================ */

const SignupPage = (() => {
    'use strict';

    function mount() {
        const content = document.getElementById('page-content');
        if (!content) return;

        content.innerHTML = `
            <div class="h-[100dvh] w-full flex flex-col items-center justify-center relative overflow-hidden" style="background-color: #F4FBF6;">
                <div class="w-full flex flex-col items-center justify-center z-10 px-6 max-w-sm mx-auto">
                    <div class="relative w-20 h-20 mb-6 flex items-center justify-center rounded-full bg-white shadow-[0_8px_32px_rgba(26,143,74,0.15)]">
                        <span class="text-[40px] leading-none" style="transform: translateY(-2px);">✨</span>
                    </div>
                    <h1 class="text-[28px] font-extrabold text-[#0D1710] mb-2 text-center">Kayıt Ol</h1>
                    <p class="text-[15px] font-[400] opacity-80 text-gray-500 text-center mb-8">Orvyn'ya katılmak için hesap oluşturun.</p>
                    
                    <div class="w-full mb-4 relative">
                        <input type="email" id="signup-email" placeholder="E-posta adresiniz" 
                            class="w-full h-14 pl-4 pr-4 rounded-[24px] border-2 border-gray-100 glass-panel focus:border-[#EA580C] focus:ring-4 focus:ring-[#EA580C]/10 transition-all outline-none text-[15px] font-semibold text-gray-800 placeholder-gray-400">
                    </div>

                    <div class="w-full mb-8 relative">
                        <input type="password" id="signup-password" placeholder="Şifreniz (En az 6 karakter)" 
                            class="w-full h-14 pl-4 pr-4 rounded-[24px] border-2 border-gray-100 glass-panel focus:border-[#EA580C] focus:ring-4 focus:ring-[#EA580C]/10 transition-all outline-none text-[15px] font-semibold text-gray-800 placeholder-gray-400">
                    </div>
                    
                    <button id="btn-firebase-signup" class="w-full h-14 rounded-[24px] bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-white font-bold text-[16px] shadow-[0_8px_24px_rgba(234,88,12,0.3)] cursor-pointer border-none relative overflow-hidden">
                        <span id="btn-text">Hesap Oluştur</span>
                        <div id="btn-spinner" class="hidden absolute inset-0 flex items-center justify-center bg-[#EA580C]">
                            <svg class="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        </div>
                    </button>
                    
                    <div id="signup-error" class="mt-4 text-center text-[13px] font-[400] opacity-70 text-red-500 hidden"></div>

                    <div class="mt-8 text-center">
                        <p class="text-[15px] font-[400] opacity-80 text-gray-500 font-medium">Zaten hesabınız var mı? 
                            <a href="#login" class="text-[#EA580C] font-bold hover:underline cursor-pointer">Giriş Yap</a>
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
            case 'auth/email-already-in-use':
                message = 'Bu e-posta adresi zaten kullanımda.';
                break;
            case 'auth/invalid-email':
                message = 'Lütfen geçerli bir e-posta adresi girin.';
                break;
            case 'auth/weak-password':
                message = 'Şifreniz çok zayıf. Lütfen en az 6 karakter girin.';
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
            case 'auth/operation-not-allowed':
                message = 'Kayıt işlemine izin verilmiyor (Firebase Console üzerinden aktifleştirin).';
                break;
            default:
                message = 'Kayıt olurken bir hata oluştu. Lütfen tekrar deneyin.';
                break;
        }
        
        // UI'da debug edebilmek için gerçek hata kodu ve mesajını da göster
        return `${message} | FirebaseAuthError: ${code} - ${rawMessage}`;
    }

    function _bindEvents() {
        const btnSignup = document.getElementById('btn-firebase-signup');
        const emailInput = document.getElementById('signup-email');
        const passwordInput = document.getElementById('signup-password');
        const errorDiv = document.getElementById('signup-error');
        const btnText = document.getElementById('btn-text');
        const btnSpinner = document.getElementById('btn-spinner');

        if (btnSignup) {
            btnSignup.addEventListener('click', async () => {
                const email = emailInput.value.trim();
                const password = passwordInput.value.trim();

                // Eğer modül yüklenemediyse (örn: file:// üzerinden açıldıysa)
                if (!window.FirebaseApp) {
                    errorDiv.textContent = 'Sistem bağlantısı kurulamadı. Dosyayı doğrudan açmak (file://) yerine bir yerel sunucu (Live Server) üzerinden çalıştırdığınızdan emin olun.';
                    errorDiv.classList.remove('hidden');
                    return;
                }

                // Basic validation
                if (!email || !password) {
                    errorDiv.textContent = 'Lütfen e-posta ve şifrenizi girin.';
                    errorDiv.classList.remove('hidden');
                    return;
                }
                
                errorDiv.classList.add('hidden');
                btnText.classList.add('invisible');
                btnSpinner.classList.remove('hidden');
                btnSignup.disabled = true;

                try {
                    // Assuming window.FirebaseApp.register exists via init.js and auth.js
                    await window.FirebaseApp.register(email, password);
                    // On success, Firebase auth listener will redirect automatically
                    if (typeof Toast !== 'undefined') {
                        Toast.show('Başarıyla kayıt olundu!', 'success');
                    }
                } catch (error) {
                    errorDiv.textContent = _getFriendlyErrorMessage(error);
                    errorDiv.classList.remove('hidden');
                    
                    btnText.classList.remove('invisible');
                    btnSpinner.classList.add('hidden');
                    btnSignup.disabled = false;
                }
            });
            
            // Enter key support
            [emailInput, passwordInput].forEach(input => {
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        btnSignup.click();
                    }
                });
            });
        }
    }

    return {
        mount,
        unmount
    };
})();
