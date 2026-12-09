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
    const thumbnailsContainer = document.getElementById('thumbnails');
    const prevBtn = document.getElementById('prev-image');
    const nextBtn = document.getElementById('next-image');

    if (!mainImage || !thumbnailsContainer) return;

    function updateMainImage(index) {
        mainImage.src = images[index].src;
        mainImage.alt = images[index].alt;
        document.querySelectorAll('.thumbnail').forEach((thumb, i) => {
            thumb.classList.toggle('active', i === index);
        });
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