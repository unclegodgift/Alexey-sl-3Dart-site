// Получаем ID проекта из URL
const urlParams = new URLSearchParams(window.location.search);
const projectId = parseInt(urlParams.get('id')) || 1;

// Находим данные проекта
const project = projectsData.find(p => p.id === projectId);
if (!project) {
    alert('Проект не найден');
    window.location.href = 'projects.html';
}

// Заполняем контент страницы
document.getElementById('project-title').textContent = project.title;
document.getElementById('project-category').textContent = project.category;
document.getElementById('project-description').textContent = project.description;
document.getElementById('project-software').textContent = project.software;
document.getElementById('project-date').textContent = project.date;

// --- Слайдер изображений ---
let currentImageIndex = 0;
const images = project.images;

function initImageSlider() {
    const mainImage = document.getElementById('main-image');
    const secondImage = document.getElementById('second-image');
    const thumbnailsContainer = document.getElementById('thumbnails');
    const prevBtn = document.getElementById('prev-image');
    const nextBtn = document.getElementById('next-image');

    if (!mainImage || !secondImage || !thumbnailsContainer) return;

    // Кто сейчас видим / кто в тени — меняются ролями после каждого перехода
    let activeImage = mainImage;
    let inactiveImage = secondImage;
    let updateToken = 0;

    function setActiveThumb(index) {
        document.querySelectorAll('.thumbnail').forEach((thumb, i) => {
            thumb.classList.toggle('active', i === index);
        });
    }

    function updateMainImage(index) {
        const newSrc = images[index].src;
        const newAlt = images[index].alt;

        setActiveThumb(index);

        // Первая картинка при загрузке — без кроссфейда
        if (!activeImage.getAttribute('src')) {
            activeImage.src = newSrc;
            activeImage.alt = newAlt;
            return;
        }

        // Клик по уже показанной картинке — не мигаем
        if (activeImage.getAttribute('src') === newSrc) return;

        const myToken = ++updateToken;

        const preload = new Image();
        const commitSwap = () => {
            if (myToken !== updateToken) return;

            // Фиксируем роли локально — своп переменных больше не сломает логику
            const outgoing = activeImage;
            const incoming = inactiveImage;

            incoming.src = newSrc;
            incoming.alt = newAlt;

            // Форсируем reflow: браузер должен применить новый src до смены opacity,
            // иначе возможен кадр без изображения
            void incoming.offsetWidth;

            outgoing.classList.add('hidden');       // плавно в 0
            incoming.classList.remove('hidden');    // плавно в 1

            // Меняем роли уже после того, как классы применены к правильным элементам
            activeImage = incoming;
            inactiveImage = outgoing;
        };
        preload.onload = commitSwap;
        preload.onerror = commitSwap;
        preload.src = newSrc;
    }

    function showPrev() {
        currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
        updateMainImage(currentImageIndex);
    }

    function showNext() {
        currentImageIndex = (currentImageIndex + 1) % images.length;
        updateMainImage(currentImageIndex);
    }

    images.forEach((img, idx) => {
        const thumb = document.createElement('div');
        thumb.className = 'thumbnail' + (idx === 0 ? ' active' : '');
        thumb.innerHTML = `<img src="${img.src}" alt="${img.alt}">`;
        thumb.addEventListener('click', () => {
            currentImageIndex = idx;
            updateMainImage(currentImageIndex);
        });
        thumbnailsContainer.appendChild(thumb);
    });

    if (images.length > 0) updateMainImage(0);

    prevBtn?.addEventListener('click', showPrev);
    nextBtn?.addEventListener('click', showNext);

    // --- Свайп на мобильных ---
    const sliderMain = mainImage.parentElement;
    const SWIPE_THRESHOLD = 50;      // минимальная длина свайпа в px
    let touchStartX = 0;
    let touchStartY = 0;

    sliderMain.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    sliderMain.addEventListener('touchend', (e) => {
        const deltaX = e.changedTouches[0].screenX - touchStartX;
        const deltaY = e.changedTouches[0].screenY - touchStartY;

        // Игнорируем короткие жесты и вертикальные свайпы (это скролл страницы)
        if (Math.abs(deltaX) < SWIPE_THRESHOLD) return;
        if (Math.abs(deltaX) < Math.abs(deltaY)) return;

        if (deltaX > 0) {
            showPrev();   // свайп вправо → предыдущая
        } else {
            showNext();   // свайп влево → следующая
        }
    }, { passive: true });
}

// --- Инициализация ---
document.addEventListener('DOMContentLoaded', () => {
    initImageSlider();
    feather.replace();

    // Навигация между проектами
    const currentIndex = projectsData.findIndex(p => p.id === projectId);
    const prevProject = projectsData[(currentIndex - 1 + projectsData.length) % projectsData.length];
    const nextProject = projectsData[(currentIndex + 1) % projectsData.length];
    const prevLink = document.getElementById('prev-project');
    const nextLink = document.getElementById('next-project');
    if (prevLink) prevLink.href = `project.html?id=${prevProject.id}`;
    if (nextLink) nextLink.href = `project.html?id=${nextProject.id}`;
});