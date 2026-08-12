const I18n = (() => {
    'use strict';

    const translations = {
        tr: {
            "btn.save": "Kaydet",
            "btn.logout": "Çıkış Yap",
            "btn.cancel": "İptal",
            
            // Settings
            "settings.level": "Seviye",
            "settings.total_xp": "Toplam: {xp} XP",
            "settings.streak": "Seri 🔥",
            "settings.focus": "Odak 🍅",
            "settings.badge": "Rozet 🏆",
            "settings.ai_insight": "AI Gözlemi",
            "settings.all_achievements": "Tüm Rozetler & Başarımlar",
            "settings.title.account": "Hesap Yönetimi",
            "settings.edit_profile": "Profili Düzenle",
            "settings.backup_data": "Verileri Yedekle",
            "settings.delete_all": "Tüm Verileri Sil",
            "settings.title.app": "Uygulama",
            "settings.focus_settings": "Odak Ayarları",
            "settings.notifications": "Bildirimler",
            "settings.strict_mode": "Katı Mod",
            "settings.title.support": "Destek",
            "settings.demo_data": "Demo Verisi Yükle",
            "settings.language": "Dil (Language)",
            "settings.language.desc": "Uygulama dilini değiştir",
            "settings.strict_mode_desc": "Sekme değişince zamanlayıcı durur",
            "settings.rarest_badge": "En Nadir Rozetin",
            "settings.guest": "Gezgin",
            "settings.default_bio": "Verimlilik odaklı yeni bir yolculuk.",
            "settings.explore_progress": "Keşfet ve ilerlemeni gör",
            "settings.about": "Orvyn Hakkında",
            "settings.focus_dur": "Odak Süresi (dakika)",
            "settings.break_dur": "Mola Süresi (dakika)",
            "settings.username": "Kullanıcı Adı",
            "settings.bio": "Kişisel Slogan (Bio)",
            "settings.email": "E-posta",

            // Navbar
            "nav.home": "Ana Sayfa",
            "nav.focus": "Günlük Rota",
            "nav.pomodoro": "Zamanlayıcı",
            "nav.statistics": "Yapılacaklar",
            "nav.settings": "Profil",
            
            // Home
            "home.greeting": "Hoş Geldiniz",
            "home.greeting.morning": "Günaydın",
            "home.greeting.afternoon": "İyi Günler",
            "home.greeting.evening": "İyi Akşamlar",
            "home.quick_start": "Hızlı Başlat",
            "home.focus_session": "Odak Seansı",
            "home.take_break": "Mola Ver",
            "home.today_plan": "Bugünün Planı",
            "home.empty_plan": "Planlanmış bir görev yok. Yeni görevler ekleyin!",
            "home.create_plan": "Plan Oluştur",
            "home.continue": "Devam Et",
            "home.motto": "Bugün hedeflerine ulaşmak için harika bir gün.",
            "home.daily_stats": "Günlük İstatistik",
            "home.see_details": "Detayları gör",
            "home.score": "SKOR",
            "home.task": "Görev",
            "home.add_task": "GÖREV EKLE",
            "home.ai_route": "Aİ ROTA KUR",
            "home.up_next": "Sıradaki Görev",
            "home.rest_of_day": "Günün Geri Kalanı",
            "home.no_more_tasks": "Bugün için başka yaklaşan görev yok.",
            "home.quick_add_placeholder": "⚡ Hızlı Görev Ekle: Yazın ve Enter'a basın...",

            // Focus
            "focus.ai_navigation": "AI NAVİGASYON",
            "focus.today_route": "Bugünkü Rotan",
            "focus.motto": "Her odaklandığın an, geleceğini inşa eden bir adımdır. ✨",
            "focus.total_duration": "Toplam Süre",
            "focus.estimated_end": "Tahmini Bitiş",
            "focus.focus_level": "Odak Seviyesi",
            "focus.efficiency_score": "Verimlilik Skoru",
            "focus.rebuild_route": "Rotayı Yeniden Oluştur",
            "focus.settings": "Ayarlar",
            "focus.export": "Dışa Aktar",
            "focus.no_plan_title": "Aktif Plan Yok",
            "focus.no_plan_desc": "Henüz bir günlük rota oluşturmadınız. Yapılacaklar sayfasına giderek görevlerinizi ekleyin ve planınızı oluşturun.",
            "focus.go_to_tasks": "Görevlere Git",
            "focus.now": "ŞU AN",
            
            // Pomodoro
            "pomodoro.select_task": "Hedef görev seçin...",
            "pomodoro.custom_timer": "Özel Zamanlayıcı",
            "pomodoro.start": "Başla",
            "pomodoro.next_step": "Sıradaki Adım",
            "pomodoro.your_location": "Konumunuz",
            "pomodoro.fastest_route": "En hızlı rota, normal trafiğe rağmen"
        },
        en: {
            "btn.save": "Save",
            "btn.logout": "Logout",
            "btn.cancel": "Cancel",
            
            // Settings
            "settings.level": "Level",
            "settings.total_xp": "Total: {xp} XP",
            "settings.streak": "Streak 🔥",
            "settings.focus": "Focus 🍅",
            "settings.badge": "Badge 🏆",
            "settings.ai_insight": "AI Insight",
            "settings.all_achievements": "All Badges & Achievements",
            "settings.title.account": "Account Management",
            "settings.edit_profile": "Edit Profile",
            "settings.backup_data": "Backup Data",
            "settings.delete_all": "Delete All Data",
            "settings.title.app": "Application",
            "settings.focus_settings": "Focus Settings",
            "settings.notifications": "Notifications",
            "settings.strict_mode": "Strict Mode",
            "settings.title.support": "Support",
            "settings.demo_data": "Load Demo Data",
            "settings.language": "Language",
            "settings.language.desc": "Change application language",
            "settings.strict_mode_desc": "Timer stops on tab change",
            "settings.rarest_badge": "Rarest Badge",
            "settings.guest": "Guest",
            "settings.default_bio": "A new journey focused on productivity.",
            "settings.explore_progress": "Explore and see your progress",
            "settings.about": "About Orvyn",
            "settings.focus_dur": "Focus Duration (minutes)",
            "settings.break_dur": "Break Duration (minutes)",
            "settings.username": "Username",
            "settings.bio": "Personal Motto (Bio)",
            "settings.email": "Email",
            
            // Navbar
            "nav.home": "Home",
            "nav.focus": "Daily Route",
            "nav.pomodoro": "Timer",
            "nav.statistics": "Tasks",
            "nav.settings": "Profile",
            
            // Home
            "home.greeting": "Welcome",
            "home.greeting.morning": "Good Morning",
            "home.greeting.afternoon": "Good Afternoon",
            "home.greeting.evening": "Good Evening",
            "home.quick_start": "Quick Start",
            "home.focus_session": "Focus Session",
            "home.take_break": "Take a Break",
            "home.today_plan": "Today's Plan",
            "home.empty_plan": "No planned tasks. Add some new tasks!",
            "home.create_plan": "Create Plan",
            "home.continue": "Continue",
            "home.motto": "Today is a great day to reach your goals.",
            "home.daily_stats": "Daily Statistics",
            "home.see_details": "See details",
            "home.score": "SCORE",
            "home.task": "Task",
            "home.add_task": "ADD TASK",
            "home.ai_route": "AI ROUTE",
            "home.up_next": "Up Next",
            "home.rest_of_day": "Rest of the Day",
            "home.no_more_tasks": "No more upcoming tasks for today.",
            "home.quick_add_placeholder": "⚡ Quick Add Task: Type and press Enter...",
            
            // Focus
            "focus.ai_navigation": "AI NAVIGATION",
            "focus.today_route": "Today's Route",
            "focus.motto": "Every moment of focus is a step building your future. ✨",
            "focus.total_duration": "Total Duration",
            "focus.estimated_end": "Est. End",
            "focus.focus_level": "Focus Level",
            "focus.efficiency_score": "Efficiency Score",
            "focus.rebuild_route": "Rebuild Route",
            "focus.settings": "Settings",
            "focus.export": "Export",
            "focus.no_plan_title": "No Active Plan",
            "focus.no_plan_desc": "You haven't created a daily route yet. Go to tasks to add your tasks and build a plan.",
            "focus.go_to_tasks": "Go to Tasks",
            "focus.now": "NOW",
            
            // Pomodoro
            "pomodoro.select_task": "Select target task...",
            "pomodoro.custom_timer": "Custom Timer",
            "pomodoro.start": "Start",
            "pomodoro.next_step": "Next Step",
            "pomodoro.your_location": "Your Location",
            "pomodoro.fastest_route": "Fastest route, despite usual traffic"
        },
        de: {
            "btn.save": "Speichern",
            "btn.logout": "Abmelden",
            "btn.cancel": "Abbrechen",
            
            // Settings
            "settings.level": "Stufe",
            "settings.total_xp": "Gesamt: {xp} XP",
            "settings.streak": "Serie 🔥",
            "settings.focus": "Fokus 🍅",
            "settings.badge": "Abzeichen 🏆",
            "settings.ai_insight": "KI-Einsicht",
            "settings.all_achievements": "Alle Abzeichen & Erfolge",
            "settings.title.account": "Kontoverwaltung",
            "settings.edit_profile": "Profil bearbeiten",
            "settings.backup_data": "Daten sichern",
            "settings.delete_all": "Alle Daten löschen",
            "settings.title.app": "Anwendung",
            "settings.focus_settings": "Fokus-Einstellungen",
            "settings.notifications": "Benachrichtigungen",
            "settings.strict_mode": "Strikter Modus",
            "settings.title.support": "Unterstützung",
            "settings.demo_data": "Demodaten laden",
            "settings.language": "Sprache",
            "settings.language.desc": "App-Sprache ändern",
            "settings.strict_mode_desc": "Timer stoppt bei Registerkartenwechsel",
            "settings.rarest_badge": "Seltenstes Abzeichen",
            "settings.guest": "Gast",
            "settings.default_bio": "Eine neue Reise zur Produktivität.",
            "settings.explore_progress": "Entdecke und sehe deinen Fortschritt",
            "settings.about": "Über Orvyn",
            "settings.focus_dur": "Fokus-Dauer (Minuten)",
            "settings.break_dur": "Pausen-Dauer (Minuten)",
            "settings.username": "Benutzername",
            "settings.bio": "Persönliches Motto (Bio)",
            "settings.email": "E-Mail",
            
            // Navbar
            "nav.home": "Startseite",
            "nav.focus": "Tagesroute",
            "nav.pomodoro": "Timer",
            "nav.statistics": "Aufgaben",
            "nav.settings": "Profil",
            
            // Home
            "home.greeting": "Willkommen",
            "home.greeting.morning": "Guten Morgen",
            "home.greeting.afternoon": "Guten Tag",
            "home.greeting.evening": "Guten Abend",
            "home.quick_start": "Schnellstart",
            "home.focus_session": "Fokus-Sitzung",
            "home.take_break": "Pause Machen",
            "home.today_plan": "Heute",
            "home.empty_plan": "Keine geplanten Aufgaben. Neue Aufgaben hinzufügen!",
            "home.create_plan": "Plan Erstellen",
            "home.continue": "Weiter",
            "home.motto": "Heute ist ein großartiger Tag, um Ziele zu erreichen.",
            "home.daily_stats": "Tägliche Statistiken",
            "home.see_details": "Details ansehen",
            "home.score": "PUNKTZAHL",
            "home.task": "Aufgabe",
            "home.add_task": "AUFGABE HINZUFÜGEN",
            "home.ai_route": "KI ROUTE",
            "home.up_next": "Als Nächstes",
            "home.rest_of_day": "Rest des Tages",
            "home.no_more_tasks": "Keine weiteren Aufgaben für heute.",
            "home.quick_add_placeholder": "⚡ Schnelle Aufgabe: Tippen und Eingabe drücken...",
            
            // Focus
            "focus.ai_navigation": "KI-NAVIGATION",
            "focus.today_route": "Heutige Route",
            "focus.motto": "Jeder Moment des Fokus baut deine Zukunft auf. ✨",
            "focus.total_duration": "Gesamtdauer",
            "focus.estimated_end": "Vorauss. Ende",
            "focus.focus_level": "Fokus-Level",
            "focus.efficiency_score": "Effizienz-Score",
            "focus.rebuild_route": "Route Neu Aufbauen",
            "focus.settings": "Einstellungen",
            "focus.export": "Exportieren",
            "focus.no_plan_title": "Kein Aktiver Plan",
            "focus.no_plan_desc": "Sie haben noch keine Tagesroute erstellt. Gehen Sie zu den Aufgaben, um Aufgaben hinzuzufügen.",
            "focus.go_to_tasks": "Zu den Aufgaben",
            "focus.now": "JETZT",
            
            // Pomodoro
            "pomodoro.select_task": "Zielaufgabe auswählen...",
            "pomodoro.custom_timer": "Benutzerdefinierter Timer",
            "pomodoro.start": "Starten",
            "pomodoro.next_step": "Nächster Schritt",
            "pomodoro.your_location": "Ihr Standort",
            "pomodoro.fastest_route": "Schnellste Route, trotz normalen Verkehrs"
        },
        es: {
            "btn.save": "Guardar",
            "btn.logout": "Cerrar sesión",
            "btn.cancel": "Cancelar",
            
            // Settings
            "settings.level": "Nivel",
            "settings.total_xp": "Total: {xp} XP",
            "settings.streak": "Racha 🔥",
            "settings.focus": "Enfoque 🍅",
            "settings.badge": "Placa 🏆",
            "settings.ai_insight": "Visión de IA",
            "settings.all_achievements": "Todos los Logros",
            "settings.title.account": "Gestión de Cuenta",
            "settings.edit_profile": "Editar perfil",
            "settings.backup_data": "Copia de seguridad",
            "settings.delete_all": "Borrar todos",
            "settings.title.app": "Aplicación",
            "settings.focus_settings": "Ajustes de enfoque",
            "settings.notifications": "Notificaciones",
            "settings.strict_mode": "Modo estricto",
            "settings.title.support": "Soporte",
            "settings.demo_data": "Cargar datos de demo",
            "settings.language": "Idioma",
            "settings.language.desc": "Cambiar el idioma",
            "settings.strict_mode_desc": "El temporizador se detiene",
            "settings.rarest_badge": "Insignia más rara",
            "settings.guest": "Invitado",
            "settings.default_bio": "Un nuevo viaje enfocado en la productividad.",
            "settings.explore_progress": "Explora y mira tu progreso",
            "settings.about": "Acerca de Orvyn",
            "settings.focus_dur": "Duración de Enfoque (minutos)",
            "settings.break_dur": "Duración de Descanso (minutos)",
            "settings.username": "Nombre de usuario",
            "settings.bio": "Lema Personal (Bio)",
            "settings.email": "Correo electrónico",
            
            // Navbar
            "nav.home": "Inicio",
            "nav.focus": "Ruta Diaria",
            "nav.pomodoro": "Temporizador",
            "nav.statistics": "Tareas",
            "nav.settings": "Perfil",
            
            // Home
            "home.greeting": "Bienvenido",
            "home.greeting.morning": "Buenos Días",
            "home.greeting.afternoon": "Buenas Tardes",
            "home.greeting.evening": "Buenas Noches",
            "home.quick_start": "Inicio Rápido",
            "home.focus_session": "Sesión de Enfoque",
            "home.take_break": "Tomar Descanso",
            "home.today_plan": "Plan de Hoy",
            "home.empty_plan": "No hay tareas planeadas. ¡Agrega nuevas tareas!",
            "home.create_plan": "Crear Plan",
            "home.continue": "Continuar",
            "home.motto": "Hoy es un gran día para alcanzar tus metas.",
            "home.daily_stats": "Estadísticas Diarias",
            "home.see_details": "Ver detalles",
            "home.score": "PUNTUACIÓN",
            "home.task": "Tarea",
            "home.add_task": "AGREGAR TAREA",
            "home.ai_route": "RUTA IA",
            "home.up_next": "A continuación",
            "home.rest_of_day": "Resto del Día",
            "home.no_more_tasks": "No hay más tareas para hoy.",
            "home.quick_add_placeholder": "⚡ Tarea rápida: Escriba y presione Enter...",
            
            // Focus
            "focus.ai_navigation": "NAVEGACIÓN IA",
            "focus.today_route": "Ruta de Hoy",
            "focus.motto": "Cada momento de enfoque es un paso para construir tu futuro. ✨",
            "focus.total_duration": "Duración Total",
            "focus.estimated_end": "Fin Est.",
            "focus.focus_level": "Nivel Enfoque",
            "focus.efficiency_score": "Puntuación de Eficiencia",
            "focus.rebuild_route": "Reconstruir Ruta",
            "focus.settings": "Ajustes",
            "focus.export": "Exportar",
            "focus.no_plan_title": "Sin Plan Activo",
            "focus.no_plan_desc": "Aún no has creado una ruta diaria. Ve a las tareas para agregar y construir tu plan.",
            "focus.go_to_tasks": "Ir a Tareas",
            "focus.now": "AHORA",
            
            // Pomodoro
            "pomodoro.select_task": "Seleccionar tarea...",
            "pomodoro.custom_timer": "Temporizador Personalizado",
            "pomodoro.start": "Iniciar",
            "pomodoro.next_step": "Siguiente Paso",
            "pomodoro.your_location": "Tu Ubicación",
            "pomodoro.fastest_route": "La ruta más rápida, a pesar del tráfico"
        }
    };

    let currentLanguage = localStorage.getItem('orvyn_lang') || 'tr';

    function setLanguage(lang) {
        if (translations[lang]) {
            currentLanguage = lang;
            localStorage.setItem('orvyn_lang', lang);
            return true;
        }
        return false;
    }

    function getLanguage() {
        return currentLanguage;
    }

    function getLanguages() {
        return Object.keys(translations);
    }

    function t(key, params = {}) {
        let text = translations[currentLanguage]?.[key];
        if (text === undefined) {
            text = translations['tr'][key]; // fallback to tr
        }
        if (text === undefined) {
            return key; // return key if completely missing
        }
        for (const [k, v] of Object.entries(params)) {
            text = text.replace(`{${k}}`, v);
        }
        return text;
    }

    return { setLanguage, getLanguage, getLanguages, t };
})();
