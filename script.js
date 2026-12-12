// Marca que el JS está activo (el CSS usa esta clase para la animación de la galería)
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {

    // Formatea un número con dos dígitos: 1 -> "01", 12 -> "12"
    const pad = (n) => String(n).padStart(2, "0");

    // =====================================
    // CARRUSEL PRINCIPAL
    // =====================================

    const container = document.querySelector(".carousel-container");
    const track = document.querySelector("#carouselTrack");
    const cards = document.querySelectorAll(".cabin-card");

    const prevBtn = document.querySelector(".carousel-btn.prev");
    const nextBtn = document.querySelector(".carousel-btn.next");

    const counter = document.querySelector("#carouselCounter");
    const progress = document.querySelector("#carouselProgress");

    let currentIndex = 0;

    function updateCarousel() {

        if (!track || cards.length === 0) return;

        const gap = window.innerWidth <= 768 ? 15 : 30;
        const cardWidth = cards[0].getBoundingClientRect().width;

        track.style.transform =
            `translateX(-${currentIndex * (cardWidth + gap)}px)`;

        if (counter) {
            counter.textContent = `${pad(currentIndex + 1)} / ${pad(cards.length)}`;
        }

        if (progress) {
            progress.style.width = `${((currentIndex + 1) / cards.length) * 100}%`;
        }

        // Las cabañas fuera de pantalla no reciben foco con Tab
        cards.forEach((card, i) => {
            card.toggleAttribute("inert", i !== currentIndex);
        });

    }

    function goNext() {
        currentIndex = (currentIndex + 1) % cards.length;
        updateCarousel();
    }

    function goPrev() {
        currentIndex = (currentIndex - 1 + cards.length) % cards.length;
        updateCarousel();
    }


    // BOTONES

    if (nextBtn) nextBtn.addEventListener("click", goNext);
    if (prevBtn) prevBtn.addEventListener("click", goPrev);


    // TECLADO (flechas izquierda / derecha con el foco dentro del carrusel)

    if (container) {
        container.addEventListener("keydown", (e) => {

            if (e.key === "ArrowRight") goNext();
            if (e.key === "ArrowLeft") goPrev();

        });
    }


    // SWIPE TÁCTIL

    if (track) {

        let startX = 0;
        let startY = 0;

        track.addEventListener("touchstart", (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }, { passive: true });

        track.addEventListener("touchend", (e) => {

            const dx = e.changedTouches[0].clientX - startX;
            const dy = e.changedTouches[0].clientY - startY;

            // Solo cuenta si el gesto fue claramente horizontal
            if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;

            if (dx < 0) goNext();
            else goPrev();

        }, { passive: true });

    }


    // ACTUALIZAR AL CAMBIAR TAMAÑO

    window.addEventListener("resize", updateCarousel);


    // =====================================
    // GALERÍAS INTERNAS
    // =====================================

    document.querySelectorAll(".cabin-gallery").forEach(gallery => {

        const images = gallery.querySelectorAll("img");

        const prev = gallery.querySelector(".gallery-prev");
        const next = gallery.querySelector(".gallery-next");

        const photoCounter = gallery.querySelector(".gallery-counter");

        if (images.length === 0) return;

        let index = 0;


        function showImage() {

            images.forEach(img => img.classList.remove("active"));

            images[index].classList.add("active");

            if (photoCounter) {
                photoCounter.textContent = `${pad(index + 1)} / ${pad(images.length)}`;
            }

        }

        function nextImage() {
            index = (index + 1) % images.length;
            showImage();
        }

        function prevImage() {
            index = (index - 1 + images.length) % images.length;
            showImage();
        }


        if (next) next.addEventListener("click", nextImage);
        if (prev) prev.addEventListener("click", prevImage);


        // Con el foco dentro de la galería, las flechas cambian de foto
        // (stopPropagation evita que además cambie de cabaña)

        gallery.addEventListener("keydown", (e) => {

            if (e.key === "ArrowRight") {
                nextImage();
                e.stopPropagation();
            }

            if (e.key === "ArrowLeft") {
                prevImage();
                e.stopPropagation();
            }

        });


        showImage();

    });


    // =====================================
    // GALERÍA ENTORNO
    // =====================================

    const items = document.querySelectorAll(".entorno-item");

    // Animación de entrada al hacer scroll
    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver((entradas) => {

            entradas.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add("visible");
                    observer.unobserve(e.target);
                }
            });

        }, { threshold: 0.1 });

        items.forEach(item => observer.observe(item));

    } else {
        items.forEach(item => item.classList.add("visible"));
    }


    // Visor a pantalla completa

    const visor = document.getElementById("visor");

    if (visor && items.length > 0) {

        const visorImg = visor.querySelector("img");
        const visorTexto = visor.querySelector(".visor-texto");

        let actual = 0;

        function mostrarFoto(i) {
            actual = (i + items.length) % items.length;
            const img = items[actual].querySelector("img");
            visorImg.src = img.src;
            visorImg.alt = img.alt;
            visorTexto.textContent = img.alt;
        }

        function abrirVisor(i) {
            mostrarFoto(i);
            visor.classList.add("activo");
            visor.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";
        }

        function cerrarVisor() {
            visor.classList.remove("activo");
            visor.setAttribute("aria-hidden", "true");
            document.body.style.overflow = "";
        }

        items.forEach((item, i) => {
            item.addEventListener("click", () => abrirVisor(i));
        });

        visor.querySelector(".visor-cerrar").addEventListener("click", cerrarVisor);
        visor.querySelector(".visor-prev").addEventListener("click", () => mostrarFoto(actual - 1));
        visor.querySelector(".visor-next").addEventListener("click", () => mostrarFoto(actual + 1));

        // Clic en el fondo oscuro cierra el visor
        visor.addEventListener("click", (e) => {
            if (e.target === visor) cerrarVisor();
        });

        // Teclado: Esc cierra, flechas cambian de foto
        document.addEventListener("keydown", (e) => {

            if (!visor.classList.contains("activo")) return;

            if (e.key === "Escape") cerrarVisor();
            if (e.key === "ArrowLeft") mostrarFoto(actual - 1);
            if (e.key === "ArrowRight") mostrarFoto(actual + 1);

        });

    }


    // =====================================
    // INICIALIZAR
    // =====================================

    updateCarousel();

});
