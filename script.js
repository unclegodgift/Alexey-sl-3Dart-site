// Инициализация Feather Icons (работает на всех страницах)
function initFeatherIcons() {
    if (typeof feather !== 'undefined') {
        feather.replace();
    } else {
        console.warn('Feather Icons library not loaded');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');
    
    if (menuBtn && navMenu) {
        menuBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            // Меняем иконку: если меню активно – показываем "x", иначе "menu"
            const icon = menuBtn.querySelector('i');
            if (icon) {
                if (navMenu.classList.contains('active')) {
                    icon.setAttribute('data-feather', 'x');
                } else {
                    icon.setAttribute('data-feather', 'menu');
                }
                feather.replace();
            }
        });
        
        // Закрываем меню при клике на ссылку (опционально)
        navMenu.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                const icon = menuBtn.querySelector('i');
                if (icon) {
                    icon.setAttribute('data-feather', 'menu');
                    feather.replace();
                }
            });
        });
    }

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            navMenu?.classList.remove('active');
            const icon = menuBtn?.querySelector('i');
            if (icon) {
                icon.setAttribute('data-feather', 'menu');
                feather.replace();
            }
        }
    });
});

// Запускаем замену иконок при загрузке DOM
document.addEventListener('DOMContentLoaded', initFeatherIcons);

// Копирование контактов в буфер обмена
document.addEventListener('DOMContentLoaded', () => {
    const contactLinks = document.querySelectorAll('.contact-platform-link');
    if (!contactLinks.length) return;

    // Создаём toast один раз
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = '<i data-feather="check"></i><span></span>';
    document.body.appendChild(toast);

    if (typeof feather !== 'undefined') feather.replace();

    let toastTimeout;
    function showToast(text) {
        toast.querySelector('span').textContent = text;
        toast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => toast.classList.remove('show'), 2500);
    }

    contactLinks.forEach(link => {
        link.addEventListener('click', async (e) => {
            e.preventDefault();
            const text = link.dataset.copy;
            const label = link.dataset.label || 'Контакт';

            try {
                await navigator.clipboard.writeText(text);
                showToast(`Copied to clipboard`);
            } catch (err) {
                // Fallback для старых браузеров / http
                const textarea = document.createElement('textarea');
                textarea.value = text;
                textarea.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
                document.body.appendChild(textarea);
                textarea.select();
                try {
                    document.execCommand('copy');
                    showToast(`${label} скопирован${label.includes('Ссылка') ? 'а' : ''} в буфер обмена`);
                } catch (e2) {
                    showToast('Не удалось скопировать');
                }
                document.body.removeChild(textarea);
            }
        });
    });
});