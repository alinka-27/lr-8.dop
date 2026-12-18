document.addEventListener("DOMContentLoaded", function () {

    /* МОБИЛЬНОЕ БУРГЕР-МЕНЮ С РАСКРЫТИЕМ РОЗОВЫМ ПУЗЫРЁМ */
    const navToggle = document.getElementById("navToggle");
    const mainNavLinks = document.getElementById("primaryNavigation");
    const mainNavbar = document.getElementById("main-nav");

    function setMobileMenu(open) {
        if (!navToggle || !mainNavLinks || !mainNavbar) return;

        mainNavbar.classList.toggle("menu-open", open);
        mainNavLinks.classList.toggle("is-open", open);
        navToggle.classList.toggle("is-active", open);
        navToggle.setAttribute("aria-expanded", String(open));
        navToggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    }

    function closeMobileMenu() {
        setMobileMenu(false);
    }

    if (navToggle && mainNavLinks && mainNavbar) {
        navToggle.addEventListener("click", function () {
            const isOpen = navToggle.getAttribute("aria-expanded") === "true";
            setMobileMenu(!isOpen);
        });

        // Переходим строго к секции, указанной в href конкретной ссылки.
        mainNavLinks.querySelectorAll("a[href^='#']").forEach(function (link) {
            link.addEventListener("click", function (event) {
                const href = link.getAttribute("href");
                const target = href && href.length > 1
                    ? document.getElementById(href.slice(1))
                    : null;

                if (!target) return;

                event.preventDefault();
                event.stopImmediatePropagation();
                closeMobileMenu();
                history.replaceState(null, "", href);

                // Ждём закрытия меню, затем секция с самого верха экрана (под навбаром)
                window.setTimeout(function () {
                    requestAnimationFrame(function () {
                        requestAnimationFrame(function () {
                            const nav = document.getElementById("main-nav");
                            // Только высота видимой панели навбара
                            let navH = 56;
                            if (nav && !nav.classList.contains("menu-open")) {
                                navH = Math.ceil(nav.getBoundingClientRect().height) + 10;
                            }
                            const y = target.getBoundingClientRect().top + window.pageYOffset - navH;
                            window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
                        });
                    });
                }, 520);
            });
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") closeMobileMenu();
        });

        window.addEventListener("resize", function () {
            if (window.innerWidth > 820) closeMobileMenu();
        });
    }

    /* =====================================
       0. НАВИГАЦИЯ, КУРСОР И ПРОГРЕСС СКРОЛЛА
    ===================================== */
    const navbar = document.getElementById("main-nav");
    const scrollProgress = document.querySelector(".scroll-progress");
    const navLinks = document.querySelectorAll(".nav-links a[href^='#']");
    const sections = document.querySelectorAll("section[id]");

    let lastScrollTop = window.pageYOffset || document.documentElement.scrollTop;

    function handleNavbarScroll() {
        const y = window.pageYOffset || document.documentElement.scrollTop;

        if (navbar) {
            navbar.classList.toggle("nav-scrolled", y > 24);
            if (navbar.classList.contains("menu-open")) {
                navbar.classList.remove("nav-hidden");
            } else if (y > lastScrollTop && y > 80) {
                navbar.classList.add("nav-hidden");
            } else if (y < lastScrollTop) {
                navbar.classList.remove("nav-hidden");
            }
        }

        if (scrollProgress) {
            const doc = document.documentElement;
            const max = doc.scrollHeight - doc.clientHeight;
            const p = max > 0 ? (y / max) * 100 : 0;
            scrollProgress.style.width = p + "%";
        }

        let activeId = "";
        sections.forEach(function (sec) {
            if (y >= sec.offsetTop - 180) {
                activeId = sec.id;
            }
        });

        if (activeId) {
            navLinks.forEach(function (link) {
                link.classList.toggle("active", link.getAttribute("href") === "#" + activeId);
            });
        }

        lastScrollTop = y <= 0 ? 0 : y;
    }

    window.addEventListener("scroll", handleNavbarScroll, { passive: true });
    handleNavbarScroll();

    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");

    if (dot && ring && window.matchMedia("(hover: hover)").matches) {
        window.addEventListener("mousemove", function (e) {
            dot.style.left = e.clientX + "px";
            dot.style.top = e.clientY + "px";
            ring.style.left = e.clientX + "px";
            ring.style.top = e.clientY + "px";
        }, { passive: true });

        document.addEventListener("mouseover", function (e) {
            const interactive = e.target.closest("a, button, input, select, textarea, .cinema-slide");
            ring.classList.toggle("is-hover", !!interactive);
        });
    }


    /* =====================================
       1. ГАЛЕРЕЯ ДОСТИЖЕНИЙ
    ===================================== */

    const track = document.getElementById("achievementTrack");
    const cards = document.querySelectorAll(".achievement-card");

    // Сразу показываем все карточки, чтобы они никогда не оставались скрытыми
    cards.forEach(function (card) {
        card.classList.add("visible");
    });

    const prevButton = document.getElementById("galleryPrev");
    const nextButton = document.getElementById("galleryNext");
    const progress = document.getElementById("galleryProgress");

    let currentIndex = 0;

    if (track && cards.length > 0 && prevButton && nextButton && progress) {

        function getCardStep() {
            const cardWidth = cards[0].getBoundingClientRect().width;
            const gap = parseFloat(getComputedStyle(track).gap) || 0;
            return cardWidth + gap;
        }

        function updateGallery() {
            const step = getCardStep();
            if (step <= 0) return;

            const maxIndex = Math.max(
                0,
                Math.ceil((track.scrollWidth - track.clientWidth) / step)
            );

            currentIndex = Math.min(currentIndex, maxIndex);

            progress.textContent =
                String(currentIndex + 1).padStart(2, "0") +
                " / " +
                String(cards.length).padStart(2, "0");

            prevButton.disabled = track.scrollLeft <= 5;

            nextButton.disabled =
                track.scrollLeft >=
                track.scrollWidth - track.clientWidth - 5;
        }

        nextButton.addEventListener("click", function () {
            const step = getCardStep();

            track.scrollTo({
                left: track.scrollLeft + step,
                behavior: "smooth"
            });
        });

        prevButton.addEventListener("click", function () {
            const step = getCardStep();

            track.scrollTo({
                left: track.scrollLeft - step,
                behavior: "smooth"
            });
        });

        track.addEventListener("scroll", function () {
            const step = getCardStep();
            if (step <= 0) return;

            currentIndex = Math.round(track.scrollLeft / step);
            updateGallery();
        });

        window.addEventListener("resize", updateGallery);
        updateGallery();
    }


    /* =====================================
       2. ВСПЛЫВАЮЩЕЕ ОКНО ДОСТИЖЕНИЙ
    ===================================== */

    const modal = document.getElementById("achievementModal");

    const modalClose = document.getElementById("modalClose");
    const modalBackdrop = document.getElementById("modalBackdrop");

    const modalTitle = document.getElementById("modalTitle");
    const modalCategory = document.getElementById("modalCategory");

    const modalDescription = document.getElementById("modalDescription");
    const modalSkills = document.getElementById("modalSkills");

    const openButtons = document.querySelectorAll(".achievement-open");

    let lastActiveButton = null;

    function openModal(button) {
        if (!modal) return;

        lastActiveButton = button;

        const title = button.dataset.title;
        const category = button.dataset.category;
        const description = button.dataset.description;
        const skills = button.dataset.skills;

        modalTitle.textContent = title;
        modalCategory.textContent = category;
        modalDescription.textContent = description;

        modalSkills.innerHTML = "";

        const skillsArray = skills ? skills.split(",") : [];

        skillsArray.forEach(function (skill) {
            const tag = document.createElement("span");
            tag.className = "modal-skill";
            tag.textContent = skill.trim();
            modalSkills.appendChild(tag);
        });

        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        if (modalClose) {
            modalClose.focus();
        }
    }

    function closeModal() {
        if (!modal) return;

        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

        if (lastActiveButton) {
            lastActiveButton.focus();
        }
    }

    openButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            openModal(button);
        });
    });

    if (modalClose) {
        modalClose.addEventListener("click", closeModal);
    }

    if (modalBackdrop) {
        modalBackdrop.addEventListener("click", closeModal);
    }

    document.addEventListener("keydown", function (event) {
        if (!modal || !modal.classList.contains("active")) {
            return;
        }

        if (event.key === "Escape") {
            closeModal();
        }
    });


    /* =====================================
       3. ПЛАВНЫЙ ПЕРЕХОД ПО ЯКОРНЫМ ССЫЛКАМ
    ===================================== */

    const anchorLinks = document.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach(function (link) {
        link.addEventListener("click", function (event) {
            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = document.querySelector(targetId);

            if (target) {
                event.preventDefault();
                const navEl = document.getElementById("main-nav");
                const navH = navEl ? Math.ceil(navEl.getBoundingClientRect().height) + 10 : 56;
                const top = target.getBoundingClientRect().top + window.pageYOffset - navH;
                window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
            }
        });
    });


    /* =====================================
       4. ФОРМА ЗАЯВКИ
    ===================================== */

    const form = document.getElementById("projectRequestForm");
    if (form) {
        const serviceSelect = document.getElementById("serviceType");
        const statusEl = document.getElementById("formStatus");
        const tgBtn = document.getElementById("sendViaTgBtn");

        document.querySelectorAll(".service-cta[data-service]").forEach(function (link) {
            link.addEventListener("click", function () {
                if (serviceSelect) serviceSelect.value = link.dataset.service;
            });
        });

        function buildRequestText() {
            const fields = form.elements;
            return (
                "Заявка с сайта:\n" +
                "• Имя: " + fields.namedItem("name").value.trim() + "\n" +
                "• Контакт: " + fields.namedItem("contact").value.trim() + "\n" +
                "• Формат: " + fields.namedItem("service").value + "\n" +
                "• Задача: " + fields.namedItem("details").value.trim()
            );
        }

        if (tgBtn) {
            tgBtn.addEventListener("click", function () {
                if (!form.reportValidity()) return;
                window.open("https://t.me/Alinkktix?text=" + encodeURIComponent(buildRequestText()), "_blank", "noopener,noreferrer");
                if (statusEl) statusEl.textContent = "Открыли Telegram с готовым текстом заявки ♡";
            });
        }

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!form.reportValidity()) {
                if (statusEl) statusEl.textContent = "Пожалуйста, заполните обязательные поля.";
                return;
            }
            window.open("https://t.me/Alinkktix?text=" + encodeURIComponent(buildRequestText()), "_blank", "noopener,noreferrer");
            if (statusEl) statusEl.textContent = "Заявка готова и открыта в Telegram (@Alinkktix) ♡";
            form.reset();
        });
    }
});


document.addEventListener("DOMContentLoaded", function () {

'use strict';

// =====================================
// ОБЩИЕ ФУНКЦИИ
// =====================================

const $ = (selector, parent = document) => {
    return parent.querySelector(selector);
};

const $$ = (selector, parent = document) => {
    return [...parent.querySelectorAll(selector)];
};


// =====================================
// МОДАЛЬНОЕ ОКНО ИГР
// =====================================

const gameModal = $('#gameModal');
const gameContent = $('#gameContent');
const gameTitle = $('#gameTitle');
const gameOverline = $('#gameOverline');

let cleanup = function () {};

function setContent(html) {
    if (gameContent) {
        gameContent.innerHTML = html;
    }
}

function closeGame() {
    cleanup();
    cleanup = function () {};

    if (!gameModal || !gameContent) return;

    gameModal.classList.remove('is-open');
    gameModal.setAttribute('aria-hidden', 'true');

    document.body.classList.remove('game-is-open');
    document.body.style.overflow = '';

    gameContent.innerHTML = '';
}

function openGame(name) {
    if (!gameModal || !gameContent || !gameTitle || !gameOverline) {
        return;
    }

    cleanup();
    cleanup = function () {};

    const games = {
        cat: [
            'CSS GAME / 01',
            'Cat Maze',
            renderCat
        ],

        room: [
            'CHRISTMAS STUDIO / 02',
            'Christmas Tree Studio',
            renderRoom
        ],

        rhythm: [
            'COLOR CHALLENGE / 03',
            'The Odd Tint',
            renderRhythm
        ],

        detective: [
            'PUZZLE GAME / 04',
            'Tiny Detective',
            renderDetective
        ],


    };

    const game = games[name];

    if (!game) return;

    gameModal.classList.add('is-open');
    gameModal.setAttribute('aria-hidden', 'false');

    document.body.classList.add('game-is-open');
    document.body.style.overflow = 'hidden';

    gameOverline.textContent = game[0];
    gameTitle.textContent = game[1];

    game[2]();
}


// Открытие игры по карточке
$$('[data-open-game]').forEach(card => {
    card.addEventListener('click', function (e) {
        if (e.target.closest('.cinema-arrow')) return;
        openGame(card.dataset.openGame);
    });
});


// Закрытие игры
$$('[data-close-game]').forEach(button => {
    button.addEventListener('click', closeGame);
});


// Закрытие клавишей Escape
document.addEventListener('keydown', function (event) {
    if (
        event.key === 'Escape' &&
        gameModal &&
        gameModal.classList.contains('is-open')
    ) {
        closeGame();
    }
});


// =====================================
// 1. CAT MAZE
// =====================================

const catLevels = [
    {
        start: [1, 3],
        goal: [5, 1],
        walls: [[2, 3], [2, 2], [4, 2]],
        path: [[1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1]]
    },
    {
        start: [1, 1],
        goal: [5, 3],
        walls: [[2, 1], [3, 1], [3, 2]],
        path: [[1, 1], [1, 2], [2, 2], [2, 3], [3, 3], [4, 3], [5, 3]]
    },
    {
        start: [1, 3],
        goal: [5, 1],
        walls: [[2, 3], [2, 2], [4, 1], [4, 2]],
        path: [[1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [4, 3], [5, 3], [5, 2], [5, 1]]
    }
];

function renderCat() {
    let level = 0;
    let pos = [...catLevels[0].start];
    let nextTimer = null;

    setContent(`
        <p class="game-intro">
            Помоги котёнку добраться до клубочка. Измени координаты в CSS:
            <b>grid-column</b> отвечает за столбец,
            <b>grid-row</b> — за строку.
            За один ход можно перейти только в соседнюю свободную клетку.
        </p>

        <div class="cat-game-layout">
            <div class="cat-editor">
                <label for="catCode">CSS ДЛЯ КОТЁНКА</label>

                <textarea id="catCode" class="cat-code" spellcheck="false">.cat {
    grid-column: 1;
    grid-row: 3;
}</textarea>

                <p class="cat-hint">
                    Подсказка: меняй числа от 1 до 5.
                    Например, grid-column: 2; grid-row: 3;
                </p>

                <div class="game-toolbar">
                    <button class="game-btn" id="catMove">Выполнить CSS</button>
                    <button class="game-btn secondary" id="catReset">Сначала</button>
                </div>

                <p class="game-status" id="catStatus" aria-live="polite">
                    Уровень 1 из 3 · Найди путь!
                </p>
            </div>

            <div class="cat-board-wrap">
                <div class="cat-board" id="catBoard"></div>
            </div>
        </div>
    `);

    const board = $('#catBoard');
    const code = $('#catCode');
    const status = $('#catStatus');

    let steps = 0;

    function draw() {
        const data = catLevels[level];
        board.innerHTML = '';

        for (let r = 1; r <= 3; r++) {
            for (let c = 1; c <= 5; c++) {
                const cell = document.createElement('div');
                cell.className = 'cat-cell';

                if (data.walls.some(w => w[0] === c && w[1] === r)) {
                    cell.classList.add('wall');
                }

                if (data.goal[0] === c && data.goal[1] === r) {
                    cell.classList.add('goal');
                    cell.textContent = '🧶';
                }

                if (pos[0] === c && pos[1] === r) {
                    cell.classList.add('cat');
                    cell.innerHTML = '<img class="cat-sprite" src="cat2.png" alt="Котик" draggable="false">';
                }

                board.append(cell);
            }
        }
    }

    function next() {
        level++;

        if (level >= catLevels.length) {
            status.textContent = 'Ура! Все уровни пройдены — клубочек найден! 🧶';
            $('#catMove').disabled = true;
            return;
        }

        pos = [...catLevels[level].start];
        steps = 0;

        code.value = `.cat {
    grid-column: ${pos[0]};
    grid-row: ${pos[1]};
}`;

        status.textContent = `Уровень ${level + 1} из 3 · Новый лабиринт!`;

        draw();
    }

    $('#catMove').addEventListener('click', () => {
        const col = code.value.match(/grid-column\s*:\s*(\d+)/i);
        const row = code.value.match(/grid-row\s*:\s*(\d+)/i);

        if (!col || !row) {
            status.textContent = 'Проверь синтаксис: нужны grid-column и grid-row.';
            return;
        }

        const target = [+col[1], +row[1]];
        const d = catLevels[level];

        if (
            target[0] < 1 || target[0] > 5 ||
            target[1] < 1 || target[1] > 3
        ) {
            status.textContent = 'Координаты должны быть в пределах сетки 1–5 и 1–3.';
            return;
        }

        if (
            Math.abs(target[0] - pos[0]) +
            Math.abs(target[1] - pos[1]) !== 1
        ) {
            status.textContent = 'Котёнок может перейти только в соседнюю клетку.';
            return;
        }

        if (d.walls.some(w => w[0] === target[0] && w[1] === target[1])) {
            status.textContent = 'Ой! Здесь стена. Попробуй другой ход.';
            return;
        }

        pos = target;
        steps++;

        draw();

        if (pos[0] === d.goal[0] && pos[1] === d.goal[1]) {
            status.textContent = `Уровень пройден за ${steps} ходов! ✨`;
            clearTimeout(nextTimer);
            nextTimer = setTimeout(next, 900);
        } else {
            status.textContent = `Отлично! Ходов: ${steps}. Продолжай!`;
        }
    });

    $('#catReset').addEventListener('click', () => {
        clearTimeout(nextTimer);

        pos = [...catLevels[level].start];
        steps = 0;

        code.value = `.cat {
    grid-column: ${pos[0]};
    grid-row: ${pos[1]};
}`;

        status.textContent = `Уровень ${level + 1} из 3 · Попробуй ещё раз!`;

        draw();
    });

    cleanup = () => clearTimeout(nextTimer);

    draw();
}


// ==================================================
// 2. CHRISTMAS TREE STUDIO
// ==================================================

function renderRoom() {
    setContent(`
        <p class="game-intro">
            Создай свою новогоднюю ёлку! Добавляй украшения, перетаскивай их,
            включай гирлянду и меняй атмосферу зимней комнаты.
        </p>

        <div class="room-game-layout christmas-layout">
            <div class="dream-room-stage christmas-stage christmas-coquette bg-pink" id="dreamStage" tabindex="0">

                <div class="christmas-snow" id="christmasSnow" aria-hidden="true"></div>
                <div class="christmas-ambient-glow" aria-hidden="true"></div>

                <img class="christmas-tree-base" src="christmas-tree.png" alt="Новогодняя ёлка" draggable="false">

                <svg class="christmas-garland" id="christmasGarland" viewBox="0 0 500 520" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M190 115 C145 145 330 165 165 215 S350 260 135 315 S345 360 110 420" />
                    <g class="christmas-bulbs">
                        <circle cx="190" cy="115" r="2.5"/>
                        <circle cx="230" cy="145" r="2.5"/>
                        <circle cx="280" cy="153" r="2.5"/>
                        <circle cx="325" cy="145" r="2.5"/>
                        <circle cx="250" cy="190" r="2.5"/>
                        <circle cx="205" cy="218" r="2.5"/>
                        <circle cx="160" cy="235" r="2.5"/>
                        <circle cx="220" cy="260" r="2.5"/>
                        <circle cx="280" cy="270" r="2.5"/>
                        <circle cx="330" cy="255" r="2.5"/>
                        <circle cx="230" cy="315" r="2.5"/>
                        <circle cx="175" cy="335" r="2.5"/>
                        <circle cx="125" cy="350" r="2.5"/>
                        <circle cx="195" cy="385" r="2.5"/>
                        <circle cx="270" cy="390" r="2.5"/>
                        <circle cx="325" cy="375" r="2.5"/>
                        <circle cx="155" cy="430" r="2.5"/>
                        <circle cx="235" cy="445" r="2.5"/>
                    </g>
                </svg>

                <div class="christmas-decorations" id="christmasDecorations"></div>
                <div class="christmas-sparkle" aria-hidden="true">✦</div>
            </div>

            <aside class="room-tools christmas-tools">
                <h3>Christmas studio</h3>

                <label for="roomBackground">АТМОСФЕРА КОМНАТЫ</label>
                <select id="roomBackground">
                    <option value="pink">Розовая комната</option>
                    <option value="window">Зимнее окно</option>
                    <option value="night">Ночное небо</option>
                </select>

                <label for="treeColor">ЦВЕТ ЁЛКИ</label>
                <select id="treeColor">
                    <option value="classic">Классическая зелёная</option>
                    <option value="emerald">Изумрудная</option>
                    <option value="mint">Мятная</option>
                    <option value="gold">Золотистая</option>
                    <option value="pink">Розовая</option>
                    <option value="blue">Синяя зимняя</option>
                    <option value="violet">Фиолетовая</option>
                    <option value="white">Снежная белая</option>
                </select>

                <label>ДОБАВИТЬ УКРАШЕНИЯ</label>

                <div class="room-items">
                    <button data-add="ornament-bow.png" aria-label="Бант"><img src="ornament-bow.png" alt="Бант"></button>
                    <button data-add="ornament-star.png" aria-label="Звезда"><img src="ornament-star.png" alt="Звезда"></button>
                    <button data-add="ornament-bell.png" aria-label="Колокольчик"><img src="ornament-bell.png" alt="Колокольчик"></button>
                    <button data-add="ornament-snowflake.png" aria-label="Снежинка"><img src="ornament-snowflake.png" alt="Снежинка"></button>
                    <button data-add="ornament-ball.png" aria-label="Шар"><img src="ornament-ball.png" alt="Шар"></button>
                    <button data-add="ornament-gift.png" aria-label="Подарок"><img src="ornament-gift.png" alt="Подарок"></button>
                    <button data-add="ornament-bear.png" aria-label="Мишка"><img src="ornament-bear.png" alt="Мишка"></button>
                </div>

                <div class="christmas-effects">
                    <button class="game-btn christmas-action" id="roomLights" type="button" aria-pressed="false">
                        ✨ Зажечь огоньки
                    </button>

                    <button class="game-btn secondary christmas-action" id="roomSnow" type="button" aria-pressed="true">
                        ❄️ Выключить снег
                    </button>
                </div>

                <label for="roomLightMode">РЕЖИМ ГИРЛЯНДЫ</label>

                <select id="roomLightMode">
                    <option value="twinkle">Мерцание</option>
                    <option value="wave">Волна</option>
                    <option value="steady">Постоянное свечение</option>
                </select>

                <div class="game-toolbar">
                    <button class="game-btn secondary" id="roomReset" type="button">
                        Сбросить ёлку
                    </button>
                </div>

                <p class="room-tip">
                    Перетаскивай игрушки мышкой или пальцем.
                    Выдели украшение и нажми Delete, чтобы убрать его.
                </p>

                <p class="game-status" id="roomStatus" aria-live="polite">
                    Создай свою праздничную сказку! ✨
                </p>
            </aside>
        </div>
    `);

    const stage = $('#dreamStage');
    const decorations = $('#christmasDecorations');
    const status = $('#roomStatus');
    const snow = $('#christmasSnow');

    const lightsButton = $('#roomLights');
    const lightMode = $('#roomLightMode');
    const snowButton = $('#roomSnow');

    let selected = null;

    if (!$('#christmasLightStyle')) {
        const style = document.createElement('style');
        style.id = 'christmasLightStyle';

        style.textContent = `
            .christmas-garland .christmas-bulbs circle {
                opacity: 0;
                stroke: rgba(255,255,255,.95);
                stroke-width: 1.1;
                transition: opacity .25s ease;
                filter: none;
            }

            .christmas-stage.lights-on .christmas-bulbs circle {
                opacity: 1;
                stroke: #ffffff;
                stroke-width: 1.2px;
                filter:
                    drop-shadow(0 0 2px #ffffff)
                    drop-shadow(0 0 5px currentColor)
                    drop-shadow(0 0 10px currentColor)
                    drop-shadow(0 0 18px currentColor)
                    drop-shadow(0 0 28px currentColor);
            }

            .christmas-stage.lights-on.light-twinkle .christmas-bulbs circle {
                animation: christmasTwinkle 1.2s ease-in-out infinite alternate;
            }

            .christmas-stage.lights-on.light-wave .christmas-bulbs circle {
                animation: christmasWave 1.8s ease-in-out infinite;
            }

            .christmas-stage.lights-on.light-steady .christmas-bulbs circle {
                animation: none;
                opacity: 1;
            }

            .christmas-stage.lights-on.light-twinkle .christmas-bulbs circle:nth-child(2n) {
                animation-delay: .25s;
            }

            .christmas-stage.lights-on.light-twinkle .christmas-bulbs circle:nth-child(3n) {
                animation-delay: .55s;
            }

            .christmas-stage.lights-on.light-wave .christmas-bulbs circle:nth-child(2n) {
                animation-delay: .2s;
            }

            .christmas-stage.lights-on.light-wave .christmas-bulbs circle:nth-child(3n) {
                animation-delay: .4s;
            }

            @keyframes christmasTwinkle {
                0% { opacity: .55; }
                100% { opacity: 1; }
            }

            @keyframes christmasWave {
                0%, 100% { opacity: .45; }
                50% { opacity: 1; }
            }
        `;

        document.head.append(style);
    }

    const bulbColors = [
        '#ff168c',
        '#00d9ff',
        '#fff000',
        '#b44dff',
        '#00ff9d'
    ];

    const bulbs = $$('.christmas-bulbs circle');

    bulbs.forEach((bulb, index) => {
        const color = bulbColors[index % bulbColors.length];

        bulb.setAttribute('r', '6');
        bulb.style.fill = color;
        bulb.style.color = color;
        bulb.style.stroke = '#fff';
        bulb.style.strokeWidth = '0.8';
    });

    for (let i = 0; i < 58; i++) {
        const flake = document.createElement('span');

        flake.className = 'christmas-flake';
        flake.textContent = i % 4 === 0 ? '✧' : '❄';

        flake.style.left = Math.random() * 100 + '%';
        flake.style.animationDuration = (5 + Math.random() * 7) + 's';
        flake.style.animationDelay = (-Math.random() * 12) + 's';
        flake.style.opacity = (0.65 + Math.random() * 0.35).toFixed(2);
        flake.style.fontSize = (11 + Math.random() * 10) + 'px';

        snow.append(flake);
    }

    function selectDecoration(el) {
        selected = el;

        $$('.christmas-decoration', decorations).forEach(item => {
            item.classList.toggle('selected', item === el);
        });

        el.focus({ preventScroll: true });
    }

    function makeDraggable(el) {
        el.addEventListener('pointerdown', e => {
            e.preventDefault();

            selectDecoration(el);
            el.setPointerCapture(e.pointerId);

            const move = ev => {
                const r = stage.getBoundingClientRect();

                const x = Math.max(
                    3,
                    Math.min(97, (ev.clientX - r.left) / r.width * 100)
                );

                const y = Math.max(
                    3,
                    Math.min(97, (ev.clientY - r.top) / r.height * 100)
                );

                el.style.left = x + '%';
                el.style.top = y + '%';
            };

            const stop = () => {
                el.removeEventListener('pointermove', move);
                el.removeEventListener('pointerup', stop);
                el.removeEventListener('pointercancel', stop);
            };

            el.addEventListener('pointermove', move);
            el.addEventListener('pointerup', stop);
            el.addEventListener('pointercancel', stop);
        });

        el.addEventListener('click', () => selectDecoration(el));
    }

    function addDecoration(src) {
        const el = document.createElement('button');

        el.type = 'button';
        el.className = 'christmas-decoration ornament-pop';

        if (src && /\.(png|jpe?g|gif|webp|svg)$/i.test(src)) {
            const img = document.createElement('img');
            img.src = src;
            img.alt = 'Украшение';
            img.draggable = false;
            el.append(img);
        } else {
            el.textContent = src || '✨';
        }

        el.style.left = (28 + Math.random() * 44) + '%';
        el.style.top = (20 + Math.random() * 58) + '%';

        el.setAttribute('aria-label', 'Новогоднее украшение');

        decorations.append(el);

        makeDraggable(el);
        selectDecoration(el);

        status.textContent = 'Украшение появилось! Перетащи его в нужное место. ✨';

        setTimeout(() => el.classList.remove('ornament-pop'), 650);
    }

    $$('[data-add]').forEach(button => {
        button.addEventListener('click', () => {
            addDecoration(button.dataset.add);
        });
    });

    $('#roomBackground').addEventListener('change', e => {
        stage.classList.remove('bg-pink', 'bg-window', 'bg-night');
        stage.classList.add('bg-' + e.target.value);

        status.textContent = 'Атмосфера комнаты обновлена. ❄️';
    });

    const treeEl = stage.querySelector('.christmas-tree-base');
    const treeColorSelect = $('#treeColor');

    function applyTreeColor(value) {
        if (!treeEl) return;
        treeEl.classList.remove(
            'tree-classic', 'tree-emerald', 'tree-mint', 'tree-gold',
            'tree-pink', 'tree-blue', 'tree-violet', 'tree-white'
        );
        treeEl.classList.add('tree-' + value);
    }

    if (treeColorSelect) {
        applyTreeColor(treeColorSelect.value || 'classic');
        treeColorSelect.addEventListener('change', e => {
            applyTreeColor(e.target.value);
            status.textContent = 'Цвет ёлки изменён! 🎄';
        });
    }

    function applyLightMode() {
        stage.classList.remove(
            'light-twinkle',
            'light-wave',
            'light-steady'
        );

        stage.classList.add('light-' + lightMode.value);
    }

    stage.classList.remove(
        'lights-on',
        'light-twinkle',
        'light-wave',
        'light-steady'
    );

    lightsButton.addEventListener('click', () => {
        const on = !stage.classList.contains('lights-on');

        if (on) {
            applyLightMode();
            stage.classList.add('lights-on');
        } else {
            stage.classList.remove('lights-on');
        }

        lightsButton.textContent = on
            ? '🌟 Выключить огоньки'
            : '✨ Зажечь огоньки';

        lightsButton.setAttribute('aria-pressed', String(on));

        status.textContent = on
            ? 'Гирлянда зажглась! Сказочная ёлка готова. ✨'
            : 'Огоньки выключены.';
    });

    lightMode.addEventListener('change', () => {
        if (stage.classList.contains('lights-on')) {
            applyLightMode();
        }

        status.textContent = stage.classList.contains('lights-on')
            ? 'Режим гирлянды изменён!'
            : 'Режим выбран. Зажги огоньки, чтобы увидеть эффект.';
    });

    snowButton.addEventListener('click', () => {
        const off = stage.classList.toggle('snow-off');

        snowButton.textContent = off
            ? '❄️ Включить снег'
            : '❄️ Выключить снег';

        snowButton.setAttribute('aria-pressed', String(!off));

        status.textContent = off
            ? 'Снегопад остановлен.'
            : 'Снова пошёл снег! ❄️';
    });

    $('#roomReset').addEventListener('click', () => {
        decorations.innerHTML = '';
        selected = null;

        stage.classList.remove(
            'bg-window',
            'bg-night',
            'lights-on',
            'snow-off',
            'light-wave',
            'light-steady',
            'light-twinkle'
        );

        stage.classList.add('bg-pink');

        $('#roomBackground').value = 'pink';
        if (treeColorSelect) {
            treeColorSelect.value = 'classic';
            applyTreeColor('classic');
        }
        lightMode.value = 'twinkle';

        lightsButton.textContent = '✨ Зажечь огоньки';
        lightsButton.setAttribute('aria-pressed', 'false');

        snowButton.textContent = '❄️ Выключить снег';
        snowButton.setAttribute('aria-pressed', 'true');

        status.textContent = 'Ёлка снова чистая. Укрась её заново!';
    });

    stage.addEventListener('keydown', e => {
        if (
            (e.key === 'Delete' || e.key === 'Backspace') &&
            selected
        ) {
            e.preventDefault();

            selected.remove();
            selected = null;

            status.textContent = 'Украшение убрано.';
        }
    });
}


// ==================================================
// 3. RHYTHM RUSH
// ==================================================

function renderRhythm() {
    // The Odd Tint — найти плитку с другим оттенком
    let level = 1;
    let score = 0;
    let lives = 3;
    let timeLeft = 12;
    let timerId = null;
    let oddIndex = 0;
    let baseColor = [232, 138, 167];
    let running = false;

    setContent(`
        <div class="tint-game">
            <div class="tint-top">
                <div class="tint-heading">
                    <span class="tint-eyebrow">COLOR CHALLENGE</span>
                    <h2>The Odd <em>Tint</em></h2>
                    <p>Найди плитку, которая чуть отличается по оттенку. Чем дальше — тем сложнее.</p>
                </div>
                <div class="tint-stats">
                    <div class="tint-stat"><span>LEVEL</span><strong id="tintLevel">1</strong></div>
                    <div class="tint-stat"><span>SCORE</span><strong id="tintScore">0</strong></div>
                    <div class="tint-stat"><span>LIVES</span><strong id="tintLives">3</strong></div>
                    <div class="tint-stat tint-timer"><span>TIME</span><strong id="tintTime">12</strong></div>
                </div>
            </div>

            <div class="tint-progress"><div class="tint-progress__fill" id="tintProgress"></div></div>

            <div class="tint-game-area">
                <div class="tint-instruction">
                    <span class="tint-instruction__dot"></span>
                    <span id="tintHint">Нажми «Старт», затем найди «лишний» оттенок</span>
                    <span class="tint-instruction__right">TAP THE ODD ONE</span>
                </div>

                <div class="tint-board-wrap">
                    <div class="tint-board" id="tintBoard" aria-label="Поле оттенков"></div>
                </div>

                <p class="tint-feedback" id="tintFeedback" aria-live="polite"></p>
            </div>

            <div class="tint-bottom">
                <span>DESIGNER EYE TRAINING</span>
                <button type="button" class="tint-restart" id="tintStart">Старт</button>
            </div>
        </div>
    `);

    const board = $('#tintBoard');
    const feedback = $('#tintFeedback');
    const levelEl = $('#tintLevel');
    const scoreEl = $('#tintScore');
    const livesEl = $('#tintLives');
    const timeEl = $('#tintTime');
    const progress = $('#tintProgress');
    const hint = $('#tintHint');
    const startBtn = $('#tintStart');

    function gridSize(lv) {
        if (lv <= 2) return 2;
        if (lv <= 5) return 3;
        if (lv <= 9) return 4;
        if (lv <= 14) return 5;
        return 6;
    }

    function deltaFor(lv) {
        // how different the odd tile is (lower = harder)
        return Math.max(6, 42 - lv * 2.2);
    }

    function timeFor(lv) {
        return Math.max(5, 13 - Math.floor(lv / 2));
    }

    function randomBase() {
        const palettes = [
            [232, 138, 167],
            [180, 140, 210],
            [120, 180, 170],
            [240, 180, 120],
            [150, 160, 220],
            [220, 120, 140],
            [100, 170, 200]
        ];
        return palettes[Math.floor(Math.random() * palettes.length)].slice();
    }

    function rgb(c) {
        return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
    }

    function clamp(n) {
        return Math.max(0, Math.min(255, Math.round(n)));
    }

    function shiftColor(c, d) {
        // shift mostly in one channel for subtle tint difference
        const ch = Math.floor(Math.random() * 3);
        const out = c.slice();
        const sign = Math.random() > 0.5 ? 1 : -1;
        out[ch] = clamp(out[ch] + sign * d);
        // slight secondary shift
        const ch2 = (ch + 1) % 3;
        out[ch2] = clamp(out[ch2] + sign * Math.round(d * 0.25));
        return out;
    }

    function stopTimer() {
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }
    }

    function updateHud() {
        levelEl.textContent = String(level);
        scoreEl.textContent = String(score);
        livesEl.textContent = String(lives);
        timeEl.textContent = String(timeLeft);
        timeEl.classList.toggle('is-danger', timeLeft <= 3);
        const maxT = timeFor(level);
        progress.style.width = Math.max(0, (timeLeft / maxT) * 100) + '%';
    }

    function endGame(won) {
        running = false;
        stopTimer();
        board.classList.add('is-finished');
        board.innerHTML = `
            <div class="tint-result">
                <div class="tint-result__eyebrow">${won ? 'GREAT EYE' : 'ROUND OVER'}</div>
                <div class="tint-result__icon">${won ? '✦' : '◐'}</div>
                <h3>${won ? 'Отличный глаз!' : 'Время вышло'}</h3>
                <p>Счёт: <strong>${score}</strong></p>
                <span class="tint-result__level">Уровень ${level}</span>
                <button type="button" class="tint-restart" id="tintAgain">Играть снова</button>
            </div>
        `;
        const again = $('#tintAgain');
        if (again) again.addEventListener('click', fullRestart);
        startBtn.textContent = 'Заново';
        hint.textContent = won ? 'Можно пройти ещё раз на рекорд' : 'Попробуй ещё раз — глаз дизайнера качается';
    }

    function fullRestart() {
        level = 1;
        score = 0;
        lives = 3;
        feedback.textContent = '';
        feedback.className = 'tint-feedback';
        startRound();
    }

    function startRound() {
        running = true;
        stopTimer();
        board.classList.remove('is-finished');
        baseColor = randomBase();
        const size = gridSize(level);
        const total = size * size;
        oddIndex = Math.floor(Math.random() * total);
        const delta = deltaFor(level);
        const oddColor = shiftColor(baseColor, delta);

        board.style.gridTemplateColumns = 'repeat(' + size + ', 1fr)';
        board.innerHTML = '';

        for (let i = 0; i < total; i++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'tint-tile';
            btn.style.background = rgb(i === oddIndex ? oddColor : baseColor);
            btn.setAttribute('aria-label', 'Оттенок ' + (i + 1));
            btn.addEventListener('click', function () {
                if (!running) return;
                if (i === oddIndex) {
                    score += 50 + level * 10 + timeLeft * 2;
                    feedback.textContent = 'Верно! Оттенок найден ✨';
                    feedback.className = 'tint-feedback is-correct';
                    level += 1;
                    startRound();
                } else {
                    lives -= 1;
                    btn.classList.add('is-wrong');
                    feedback.textContent = 'Не та плитка';
                    feedback.className = 'tint-feedback is-wrong';
                    if (lives <= 0) {
                        updateHud();
                        endGame(false);
                        return;
                    }
                    updateHud();
                }
            });
            board.append(btn);
        }

        timeLeft = timeFor(level);
        updateHud();
        hint.textContent = 'Найди плитку с другим оттенком';
        startBtn.textContent = 'Заново';

        timerId = setInterval(function () {
            if (!running) return;
            timeLeft -= 1;
            updateHud();
            if (timeLeft <= 0) {
                lives -= 1;
                if (lives <= 0) {
                    endGame(false);
                } else {
                    feedback.textContent = 'Время! Следующий раунд…';
                    feedback.className = 'tint-feedback is-wrong';
                    level = Math.max(1, level);
                    startRound();
                }
            }
        }, 1000);
    }

    startBtn.addEventListener('click', fullRestart);

    cleanup = function () {
        running = false;
        stopTimer();
    };

    // idle board preview
    board.style.gridTemplateColumns = 'repeat(3, 1fr)';
    for (let i = 0; i < 9; i++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tint-tile';
        btn.style.background = rgb(baseColor);
        btn.disabled = true;
        board.append(btn);
    }
    updateHud();
}



const detScenes = [
    {
        name: 'Школьный класс',
        img: 'student-classroom.png',
        portrait: false,

        items: [
            ['самолётик', 43.8, 50.8, 5.4, 4.8, 'plane.png'],
            ['звёздочка', 68.4, 86.5, 3.2, 3.5, 'star.png'],
            ['ластик', 60.5, 54.5, 3.7, 3.8, 'eraser.png'],
            ['комочек бумаги', 70.5, 94.1, 4.0, 6.8, 'paperball.png'],
            ['кот', 82.9, 30.3, 4.9, 5.4, 'cat.png'],
            ['выключатель', 44.2, 25.4, 2.0, 3.8, 'switch.png'],
            ['бантик', 98.0, 17.3, 4.2, 4.7, 'bow.png'],
            ['стикеры', 29.7, 26.5, 3.0, 4.7, 'sticky.png']
        ]
    },

    {
        name: 'Розовая спальня',
        img: 'tiny-bedroom.png',
        portrait: true,

        items: [
            ['фотоаппарат', 18.6, 2.9, 16.6, 7.8, 'bedroom-camera.png'],
            ['блокнот', 23.5, 22.4, 9.8, 5.2, 'bedroom-notebook.png'],
            ['телефон', 60.0, 46.5, 5.9, 6.5, 'bedroom-phone.png'],
            ['плюшевый мишка', 89.5, 50.0, 19.5, 15.6, 'bedroom-teddy.png'],
            ['проигрыватель', 10.5, 71.0, 20.5, 10.4, 'bedroom-player.png'],
            ['вишенки', 38.6, 76.6, 5.9, 5.2, 'bedroom-cherries.png'],
            ['расчёска', 79.6, 62.0, 11.7, 5.5, 'bedroom-brush.png'],
            ['подарочная коробка', 79.5, 85.1, 14.6, 9.1, 'bedroom-gift.png']
        ]
    }
];


function renderDetective() {

    if (!$('#detStyle')) {
        const st = document.createElement('style');
        st.id = 'detStyle';

        st.textContent = `
            .detective-target__icon.is-cutout {
                display: flex;
                align-items: center;
                justify-content: center;
                flex: 0 0 58px;
                width: 58px;
                height: 58px;
                padding: 4px;
                box-sizing: border-box;
                overflow: hidden;
                background: #f7e9ef;
                border-radius: 12px;
                box-shadow: inset 0 0 0 1px #0002;
            }

            .detective-target__icon.is-cutout img {
                display: block;
                width: 100%;
                height: 100%;
                object-fit: contain;
                filter: drop-shadow(0 2px 3px #7a465c44);
            }

            .detective-target {
                display: flex;
                align-items: center;
                gap: 10px;
            }

            .detective-target > span:not(.detective-target__icon) {
                flex: 1;
            }

            .detective-target__icon img {
                pointer-events: none;
            }

            .detective-hotspot {
                border-radius: 14px;
            }

            .detective-hotspot:not(.is-found):not(.hint-pulse):hover {
                border-color: transparent;
                background: transparent;
                box-shadow: none;
                transform: translate(-50%, -50%);
            }

            .detective-scene {
                cursor: crosshair;
            }

            .det-box {
                position: absolute;
                pointer-events: none;
                border: 2px dashed #d76d8d;
                background: #fff3;
                border-radius: 6px;
            }
        `;

        document.head.append(st);
    }

    const calibrate = location.hash === '#calibrate';

    setContent(`
        <div class="detective-game">

            <div class="detective-topbar">
                <div>
                    <span class="detective-case-label" id="detCase"></span>
                    <h3 id="detName"></h3>
                    <p>
                        Внимательно рассмотри картинку и кликни
                        по каждому спрятанному предмету.
                    </p>
                </div>

                <div class="detective-stats">
                    <span>ВРЕМЯ<b id="detTime">0:00</b></span>
                    <span>НАЙДЕНО<b id="detFound">0/0</b></span>
                    <span>ПОДСКАЗКИ<b id="detHints">0</b></span>
                </div>
            </div>

            <div class="detective-layout">

                <div class="detective-scene-wrap">
                    <div class="detective-scene-frame">
                        <div class="detective-scene" id="detScene">
                            <div class="detective-scene-inner" id="detInner">
                                <img id="detImg" alt="" draggable="false">
                                <div class="detective-hotspots" id="detLayer"></div>
                            </div>
                        </div>
                        <div class="detective-start-overlay" id="detStart">
                            <div class="detective-start-card">
                                <span>🔍</span>
                                <b>Начать расследование</b>
                                <small>Найди все улики на картинке</small>
                            </div>
                        </div>
                    </div>

                    <div class="detective-underbar">
                        <span id="detMsg"></span>

                        <button class="detective-hint" id="detHint" type="button">
                            💡 Подсказка
                        </button>
                    </div>
                </div>

                <aside class="detective-list">
                    <div class="detective-list__heading">
                        <span>УЛИКИ</span>
                        <b>Что ищем</b>
                    </div>

                    <div class="detective-targets" id="detTargets"></div>

                    <div class="detective-progress">
                        <div>
                            <span>ПРОГРЕСС</span>
                            <b id="detPct">0%</b>
                        </div>

                        <i>
                            <span id="detBar"></span>
                        </i>
                    </div>

                    <div class="detective-controls">
                        <button class="game-btn" id="detRestart" type="button">
                            Заново
                        </button>

                        <button class="game-btn secondary" id="detNext" type="button">
                            Следующая сцена
                        </button>
                    </div>
                </aside>

            </div>
        </div>
    `);

    const scene = $('#detScene');
    const layer = $('#detLayer');
    const list = $('#detTargets');
    const msg = $('#detMsg');

    let si = 0;
    let found = 0;
    let hints = 0;
    let misses = 0;
    let sec = 0;
    let running = false;
    let timer = null;
    let spots = [];
    let drag = null;

    const mmss = s =>
        Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

    const stopAll = () => {
        running = false;
        clearInterval(timer);
    };

    function stats() {
        const n = spots.length;
        const p = n ? Math.round(found / n * 100) : 0;

        $('#detFound').textContent = found + '/' + n;
        $('#detHints').textContent = hints;
        $('#detPct').textContent = p + '%';
        $('#detBar').style.width = p + '%';
    }

    function load(i) {
        stopAll();

        si = i;
        found = 0;
        hints = 0;
        misses = 0;
        sec = 0;

        const sc = detScenes[si];

        $('#detCase').textContent =
            'CASE NO. ' + String(si + 1).padStart(2, '0');

        $('#detName').textContent = sc.name;
        $('#detTime').textContent = '0:00';

        const im = $('#detImg');

        function syncHotspotLayer() {
            if (layer) {
                layer.style.position = 'absolute';
                layer.style.inset = '0';
                layer.style.width = '';
                layer.style.height = '';
            }
        }

        im.onload = () => {
            // Картинка на всю ширину, высота по пропорции — скролл по сцене
            im.style.width = '100%';
            im.style.height = 'auto';
            im.style.maxHeight = 'none';
            im.style.objectFit = 'contain';
            syncHotspotLayer();
            requestAnimationFrame(syncHotspotLayer);
            msg.textContent = calibrate
                ? 'КАЛИБРОВКА: обведи предмет мышкой.'
                : 'Нажми на картинку, чтобы начать.';
        };

        im.onerror = () => {
            msg.textContent = 'Не найдена игровая картинка: ' + sc.img;
        };

        scene.classList.toggle('is-portrait', !!sc.portrait);
        im.src = sc.img;
        if (im.complete && im.naturalWidth) {
            syncHotspotLayer();
        }

        $('#detStart').hidden = calibrate;
        running = calibrate;

        $('#detNext').hidden = detScenes.length < 2;

        msg.textContent = calibrate
            ? 'КАЛИБРОВКА: обведи предмет мышкой.'
            : 'Нажми на картинку, чтобы начать.';

        layer.innerHTML = '';
        list.innerHTML = '';

        spots = sc.items.map(([label, x, y, w, h, icon]) => {

            const row = document.createElement('div');
            row.className = 'detective-target';

            const iconBox = document.createElement('span');
            iconBox.className = 'detective-target__icon is-cutout';

            if (/\.(png|jpe?g|gif|webp|svg)$/i.test(icon)) {
                const picture = document.createElement('img');

                picture.src = icon;
                picture.alt = label;
                picture.draggable = false;

                iconBox.append(picture);
            } else {
                iconBox.textContent = icon;
            }

            const name = document.createElement('span');
            name.textContent = label;

            const status = document.createElement('i');
            status.textContent = '○';

            row.append(iconBox, name, status);
            list.append(row);

            const el = document.createElement('button');

            el.type = 'button';
            el.className = 'detective-hotspot';
            el.setAttribute('aria-label', label);

            Object.assign(el.style, {
                position: 'absolute',
                left: x + '%',
                top: y + '%',
                width: Math.max(w, 4.2) + '%',
                height: Math.max(h, 6.2) + '%',
                transform: 'translate(-50%, -50%)'
            });

            layer.append(el);

            const s = {
                el,
                done: false,
                row,
                status,
                x,
                y,
                w,
                h
            };

            el.addEventListener('click', e => {
                e.stopPropagation();

                if (!running || s.done || calibrate) return;

                s.done = true;
                found++;

                el.classList.remove('hint-pulse');
                el.classList.add('is-found');

                row.classList.add('found');
                status.textContent = '✓';

                stats();

                if (found === spots.length) {
                    stopAll();

                    msg.textContent =
                        `Дело раскрыто за ${mmss(sec)}! ` +
                        `Промахов: ${misses}, подсказок: ${hints} 🎉`;
                } else {
                    msg.textContent =
                        `Нашла: ${label}! Осталось ${spots.length - found}.`;
                }
            });

            return s;
        });

        stats();
    }

    const pt = e => {
        const r = $('#detImg').getBoundingClientRect();

        return [
            Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)),
            Math.min(100, Math.max(0, (e.clientY - r.top) / r.height * 100))
        ];
    };

    scene.addEventListener('pointerdown', e => {
        if (
            calibrate &&
            !e.target.closest('.detective-start-overlay')
        ) {
            drag = pt(e);
        }
    });

    scene.addEventListener('pointerup', e => {
        if (!calibrate || !drag) return;

        const a = drag;
        const b = pt(e);

        drag = null;

        const x1 = Math.min(a[0], b[0]);
        const x2 = Math.max(a[0], b[0]);
        const y1 = Math.min(a[1], b[1]);
        const y2 = Math.max(a[1], b[1]);

        const f = n => n.toFixed(1);

        const line =
            `['название', ${f((x1 + x2) / 2)}, ` +
            `${f((y1 + y2) / 2)}, ${f(x2 - x1)}, ` +
            `${f(y2 - y1)}, 'название.png'],`;

        msg.textContent = line;

        if (x2 - x1 >= 1 && y2 - y1 >= 1) {
            const bx = document.createElement('div');

            bx.className = 'det-box';

            Object.assign(bx.style, {
                left: x1 + '%',
                top: y1 + '%',
                width: (x2 - x1) + '%',
                height: (y2 - y1) + '%'
            });

            layer.append(bx);
        }
    });

    scene.addEventListener('click', e => {
        if (
            calibrate ||
            !running ||
            e.target.closest('.detective-start-overlay') ||
            e.target.closest('.detective-hotspot')
        ) {
            return;
        }

        misses++;
        msg.textContent = 'Мимо! Присмотрись внимательнее 🔎';
    });

    $('#detStart').addEventListener('click', () => {
        if (running) return;

        $('#detStart').hidden = true;
        running = true;

        msg.textContent = 'Ищи улики на картинке!';

        timer = setInterval(() => {
            sec++;
            $('#detTime').textContent = mmss(sec);
        }, 1000);
    });

    $('#detHint').addEventListener('click', () => {
        if (!running || calibrate) return;

        const left = spots.filter(s => !s.done);

        if (!left.length) return;

        const s = left[Math.floor(Math.random() * left.length)];

        hints++;
        stats();

        s.el.classList.add('hint-pulse');

        setTimeout(() => {
            s.el.classList.remove('hint-pulse');
        }, 1800);
    });

    $('#detRestart').addEventListener('click', () => {
        load(si);
    });

    $('#detNext').addEventListener('click', () => {
        load((si + 1) % detScenes.length);
    });

    cleanup = stopAll;

    load(0);
}


// =====================================
// 5. MY LITTLE PET
// =====================================

function renderMyLittlePet() {

    const pet = {
        hunger: 78,
        hygiene: 82,
        energy: 76,
        happiness: 88,
        health: 100,
        outfit: '🎀',
        room: 'pink',
        decor: '🧸'
    };

    let petTimer = null;
    let messageTimer = null;

    setContent(`
        <p class="game-intro">
            Это твой маленький питомец! Следи за его состоянием, ухаживай за ним,
            выбирай аксессуары и обустраивай комнату. Не забывай проверять шкалы —
            питомцу нужна твоя забота.
        </p>

        <div class="pet-game">

            <section class="pet-main-panel">

                <div class="pet-room pet-room--pink" id="petRoom">
                    <span class="pet-room__window" aria-hidden="true">☀️</span>
                    <span class="pet-room__shelf" aria-hidden="true">✿ ♡ ✿</span>

                    <div class="pet-room__decor" id="petDecor" aria-hidden="true">🧸</div>

                    <div class="pet-character-wrap">
                        <div class="pet-thought" id="petMood">Я счастлива!</div>
                        <div class="pet-character" id="petCharacter" aria-live="polite">🐱</div>
                        <div class="pet-outfit" id="petOutfit">🎀</div>
                    </div>

                    <div class="pet-room__floor"></div>
                    <span class="pet-room__rug">〰〰〰</span>
                </div>

                <div class="pet-status-card">

                    <div class="pet-status-heading">
                        <div>
                            <span class="pet-eyebrow">YOUR LITTLE FRIEND</span>
                            <h3>Мия <span>♡</span></h3>
                        </div>

                        <span class="pet-health" id="petHealthLabel">Здорова ✨</span>
                    </div>

                    <div class="pet-bars">

                        <div class="pet-stat">
                            <div><span>🍓 Сытость</span><b id="petHungerValue">78%</b></div>
                            <i><span id="petHungerBar" style="width:78%"></span></i>
                        </div>

                        <div class="pet-stat">
                            <div><span>🫧 Чистота</span><b id="petHygieneValue">82%</b></div>
                            <i><span id="petHygieneBar" style="width:82%"></span></i>
                        </div>

                        <div class="pet-stat">
                            <div><span>⚡ Энергия</span><b id="petEnergyValue">76%</b></div>
                            <i><span id="petEnergyBar" style="width:76%"></span></i>
                        </div>

                        <div class="pet-stat">
                            <div><span>💗 Счастье</span><b id="petHappinessValue">88%</b></div>
                            <i><span id="petHappinessBar" style="width:88%"></span></i>
                        </div>

                        <div class="pet-stat">
                            <div><span>💖 Здоровье</span><b id="petHealthValue">100%</b></div>
                            <i><span id="petHealthBar" style="width:100%"></span></i>
                        </div>

                    </div>

                    <p class="pet-message" id="petMessage" aria-live="polite">
                        Мия рада знакомству! Давай заботиться о ней вместе ♡
                    </p>

                </div>

            </section>


            <aside class="pet-tools">

                <section class="pet-tool-group">
                    <span class="pet-tool-kicker">01 / TAKE CARE</span>
                    <h3>Уход за Мией</h3>

                    <div class="pet-action-grid">

                        <button class="pet-action" type="button" data-pet-action="feed">
                            <span>🥣</span>
                            <b>Покормить</b>
                            <small>Вкусный корм</small>
                        </button>

                        <button class="pet-action" type="button" data-pet-action="bath">
                            <span>🛁</span>
                            <b>Искупать</b>
                            <small>Пенная ванна</small>
                        </button>

                        <button class="pet-action" type="button" data-pet-action="play">
                            <span>🧶</span>
                            <b>Поиграть</b>
                            <small>Весёлое время</small>
                        </button>

                        <button class="pet-action" type="button" data-pet-action="sleep">
                            <span>🌙</span>
                            <b>Уложить спать</b>
                            <small>Время отдыха</small>
                        </button>

                    </div>
                </section>


                <section class="pet-tool-group">
                    <span class="pet-tool-kicker">02 / LITTLE WARDROBE</span>
                    <h3>Гардероб</h3>
                    <p class="pet-tool-note">Выбери аксессуар для Мии</p>

                    <div class="pet-choice-row">
                        <button type="button" data-pet-action="wear" data-value="🎀" aria-label="Бантик">🎀</button>
                        <button type="button" data-pet-action="wear" data-value="👑" aria-label="Корона">👑</button>
                        <button type="button" data-pet-action="wear" data-value="🕶️" aria-label="Очки">🕶️</button>
                        <button type="button" data-pet-action="wear" data-value="🧣" aria-label="Шарфик">🧣</button>
                        <button type="button" data-pet-action="wear" data-value="🌸" aria-label="Цветок">🌸</button>
                        <button type="button" data-pet-action="wear" data-value="" aria-label="Снять аксессуар">×</button>
                    </div>
                </section>


                <section class="pet-tool-group">
                    <span class="pet-tool-kicker">03 / DREAM ROOM</span>
                    <h3>Комната мечты</h3>
                    <p class="pet-tool-note">Смени интерьер и добавь декор</p>

                    <div class="pet-choice-row pet-room-choices">
                        <button type="button" data-pet-action="room" data-value="pink" aria-label="Розовая комната">🌷</button>
                        <button type="button" data-pet-action="room" data-value="lilac" aria-label="Сиреневая комната">💜</button>
                        <button type="button" data-pet-action="room" data-value="mint" aria-label="Мятная комната">🌿</button>
                    </div>

                    <div class="pet-choice-row pet-decor-choices">
                        <button type="button" data-pet-action="decor" data-value="🧸" aria-label="Мишка">🧸</button>
                        <button type="button" data-pet-action="decor" data-value="🪴" aria-label="Растение">🪴</button>
                        <button type="button" data-pet-action="decor" data-value="🎁" aria-label="Подарок">🎁</button>
                        <button type="button" data-pet-action="decor" data-value="🪞" aria-label="Зеркало">🪞</button>
                    </div>
                </section>

            </aside>
        </div>
    `);


    const room = $('#petRoom');
    const character = $('#petCharacter');
    const outfit = $('#petOutfit');
    const mood = $('#petMood');
    const message = $('#petMessage');
    const decor = $('#petDecor');


    function setMessage(text) {
        message.textContent = text;

        clearTimeout(messageTimer);

        messageTimer = setTimeout(() => {
            message.textContent = 'Мия рада твоей заботе! Продолжай ухаживать за ней ♡';
        }, 4200);
    }


    function setStat(name, value) {
        pet[name] = Math.max(0, Math.min(100, value));

        $('#pet' + name.charAt(0).toUpperCase() + name.slice(1) + 'Value').textContent =
            pet[name] + '%';

        $('#pet' + name.charAt(0).toUpperCase() + name.slice(1) + 'Bar').style.width =
            pet[name] + '%';
    }


    function updatePet() {

        const moodText = pet.happiness < 25
            ? ['🥺', 'Мне грустно…']
            : pet.hunger < 20
                ? ['😿', 'Я проголодалась!']
                : pet.hygiene < 20
                    ? ['🙀', 'Хочу искупаться!']
                    : pet.energy < 18
                        ? ['😴', 'Хочу поспать…']
                        : pet.happiness > 75
                            ? ['😻', 'Я счастлива!']
                            : ['🐱', 'Мне хорошо!'];

        character.textContent = moodText[0];
        mood.textContent = moodText[1];

        outfit.textContent = pet.outfit;
        decor.textContent = pet.decor;

        room.className = 'pet-room pet-room--' + pet.room;

        $('#petHealthLabel').textContent =
            pet.health >= 70
                ? 'Здорова ✨'
                : pet.health >= 35
                    ? 'Нужна забота'
                    : 'Плохо себя чувствует';

        ['hunger', 'hygiene', 'energy', 'happiness', 'health'].forEach(name => {
            const value = pet[name];

            const id = 'pet' + name.charAt(0).toUpperCase() + name.slice(1);

            $('#' + id + 'Value').textContent = value + '%';
            $('#' + id + 'Bar').style.width = value + '%';
        });
    }


    function act(action, value) {

        if (action === 'feed') {

            setStat('hunger', pet.hunger + 28);
            setStat('happiness', pet.happiness + 7);

            setMessage('Ням-ням! Мия вкусно поела 🍓');

        } else if (action === 'bath') {

            setStat('hygiene', pet.hygiene + 35);
            setStat('happiness', pet.happiness + 5);

            setMessage('Мия теперь чистенькая и пушистая! 🫧');

        } else if (action === 'play') {

            if (pet.energy < 12) {
                setMessage('Мия устала. Дай ей немного поспать 🌙');
                return;
            }

            setStat('happiness', pet.happiness + 22);
            setStat('energy', pet.energy - 14);
            setStat('hunger', pet.hunger - 5);

            setMessage('Как весело! Мия играет с клубочком 🧶');

        } else if (action === 'sleep') {

            setStat('energy', pet.energy + 32);
            setStat('health', pet.health + 5);

            setMessage('Сладких снов, Мия! Она отдохнула 🌙');

        } else if (action === 'wear') {

            pet.outfit = value;

            setMessage(
                value
                    ? 'Какой милый образ! Мия теперь настоящая модница ✨'
                    : 'Аксессуар снят.'
            );

        } else if (action === 'room') {

            pet.room = value;
            setMessage('Новая атмосфера для комнаты Мии!');

        } else if (action === 'decor') {

            pet.decor = value;
            setMessage('Комната стала ещё уютнее!');
        }

        updatePet();
    }


    gameContent.addEventListener('click', function (event) {
        const button = event.target.closest('[data-pet-action]');

        if (!button) return;

        act(button.dataset.petAction, button.dataset.value || '');
    });


    petTimer = setInterval(() => {

        setStat('hunger', pet.hunger - 3);
        setStat('hygiene', pet.hygiene - 2);
        setStat('energy', pet.energy - 2);
        setStat('happiness', pet.happiness - 1);

        if (pet.hunger < 20 || pet.hygiene < 20) {
            setStat('health', pet.health - 2);
        } else if (pet.hunger > 55 && pet.hygiene > 55) {
            setStat('health', pet.health + 1);
        }

        updatePet();

    }, 10000);


    cleanup = () => {
        clearInterval(petTimer);
        clearTimeout(messageTimer);
    };

    updatePet();
}

});


// ==========================================
// CINEMA SLIDER — ПЕРЕКЛЮЧЕНИЕ ПРОЕКТОВ
// ==========================================

document.addEventListener('DOMContentLoaded', function () {

    const cinemaSlider = document.getElementById('cinemaSlider');

    if (!cinemaSlider) return;

    const slides = Array.from(
        cinemaSlider.querySelectorAll('.cinema-slide')
    );

    const navItems = Array.from(
        cinemaSlider.querySelectorAll('.cinema-nav-item')
    );

    const prevButton = cinemaSlider.querySelector('.cinema-prev');
    const nextButton = cinemaSlider.querySelector('.cinema-next');

    const currentCounter = document.getElementById('cinemaCurrent');
    const progress = document.getElementById('cinemaProgress');

    let currentIndex = 0;

    const stage = cinemaSlider.querySelector('.cinema-stage');

    function showSlide(index) {

        if (index < 0) {
            index = slides.length - 1;
        }

        if (index >= slides.length) {
            index = 0;
        }

        currentIndex = index;

        slides.forEach(function (slide, i) {
            slide.classList.toggle('is-active', i === currentIndex);
        });

        navItems.forEach(function (item, i) {
            item.classList.toggle('is-active', i === currentIndex);
        });

        if (currentCounter) {
            currentCounter.textContent = String(
                currentIndex + 1
            ).padStart(2, '0');
        }

        if (progress) {
            progress.style.width =
                ((currentIndex + 1) / slides.length * 100) + '%';
        }
    }

    if (prevButton) {
        prevButton.addEventListener('click', function () {
            showSlide(currentIndex - 1);
        });
    }

    if (nextButton) {
        nextButton.addEventListener('click', function () {
            showSlide(currentIndex + 1);
        });
    }

    navItems.forEach(function (item) {
        item.addEventListener('click', function () {
            const index = Number(item.dataset.slideTo);
            showSlide(index);
        });
    });

    if (stage) {
        stage.addEventListener('mousemove', function (e) {
            const rect = stage.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            stage.style.setProperty('--mx', x.toFixed(1) + '%');
            stage.style.setProperty('--my', y.toFixed(1) + '%');
        });
    }

    document.addEventListener('keydown', function (event) {

        const tag = document.activeElement.tagName;

        if (
            tag === 'INPUT' ||
            tag === 'TEXTAREA' ||
            tag === 'SELECT'
        ) {
            return;
        }

        if (document.body.classList.contains('game-is-open')) return;

        if (event.key === 'ArrowRight') {
            showSlide(currentIndex + 1);
        }

        if (event.key === 'ArrowLeft') {
            showSlide(currentIndex - 1);
        }
    });

    let touchStartX = 0;
    let touchEndX = 0;

    if (stage) stage.addEventListener('touchstart', function (event) {
        touchStartX = event.changedTouches[0].screenX;
    }, { passive: true });

    if (stage) stage.addEventListener('touchend', function (event) {

        touchEndX = event.changedTouches[0].screenX;

        const difference = touchStartX - touchEndX;

        if (Math.abs(difference) > 60) {

            if (difference > 0) {
                showSlide(currentIndex + 1);
            } else {
                showSlide(currentIndex - 1);
            }
        }

    }, { passive: true });

    showSlide(0);

});
/* ---------- 03. ТЕХНОЛОГИИ: карточка -> модалка достижений ---------- */
(function(){
  var modal = document.getElementById('achievementModal');
  var titleEl = document.getElementById('modalTitle');
  var catEl = document.getElementById('modalCategory');
  var descEl = document.getElementById('modalDescription');
  var skillsEl = document.getElementById('modalSkills');
  if (!modal || !titleEl) return;

  function openTechCard(card){
    var skills = (card.getAttribute('data-tech-skills') || '').split(',');
    titleEl.textContent = card.querySelector('.tech-name').textContent;
    catEl.textContent = card.getAttribute('data-tech-category') || 'MY STACK · 2026';
    descEl.textContent = card.querySelector('.tech-desc').textContent;
    skillsEl.innerHTML = '';
    skills.forEach(function(s){
      if (!s.trim()) return;
      var chip = document.createElement('span');
      chip.className = 'modal-skill';
      chip.textContent = s.trim();
      skillsEl.appendChild(chip);
    });
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(){
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  /* один делегированный обработчик: клик по карточке и по кнопке «Подробнее» — одно срабатывание */
  var grid = document.querySelector('.tech-grid');
  if (grid) grid.addEventListener('click', function(e){
    var card = e.target.closest('.tech-card');
    if (card) openTechCard(card);
  });

  var closeBtn = document.getElementById('modalClose');
  var backdrop = document.getElementById('modalBackdrop');
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);

  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape') closeModal();
  });
})();

/* =========================================================
   ФОРМА ОТЗЫВА — GETFORM
   ВСТАВЬТЕ СВОЙ ENDPOINT В GETFORM_ENDPOINT НИЖЕ.
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
    const feedbackForm = document.getElementById("feedbackForm");
    if (!feedbackForm) return;

    const feedbackStatus = document.getElementById("feedbackStatus");
    const GETFORM_ENDPOINT = "https://getform.io/f/ВАША_УНИКАЛЬНАЯ_ССЫЛКА";

    feedbackForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        if (!feedbackForm.reportValidity()) return;

        if (GETFORM_ENDPOINT.includes("ВАША_УНИКАЛЬНАЯ_ССЫЛКА")) {
            if (feedbackStatus) feedbackStatus.textContent = "Сначала добавьте персональную ссылку Getform в script.js.";
            return;
        }

        const submitButton = feedbackForm.querySelector('button[type="submit"]');
        const originalText = submitButton ? submitButton.textContent : "";
        if (submitButton) { submitButton.disabled = true; submitButton.textContent = "Отправляем…"; }
        if (feedbackStatus) feedbackStatus.textContent = "";

        try {
            const response = await fetch(GETFORM_ENDPOINT, {
                method: "POST",
                body: new FormData(feedbackForm),
                headers: { "Accept": "application/json" }
            });
            if (!response.ok) throw new Error("Не удалось отправить отзыв.");
            feedbackForm.reset();
            if (feedbackStatus) feedbackStatus.textContent = "Спасибо! Ваш отзыв успешно отправлен ♡";
        } catch (error) {
            if (feedbackStatus) feedbackStatus.textContent = "Не получилось отправить отзыв. Попробуйте ещё раз немного позже.";
        } finally {
            if (submitButton) { submitButton.disabled = false; submitButton.textContent = originalText; }
        }
    });
});


/* =========================================================
   REVEAL CARDS — появление по одной при скролле
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {
  var selectors = [
    '.service-card',
    '.tech-card',
    '.about-feature-card',
    '.about-mini-card',
    '.achievement-card'
  ];

  var cards = [];
  selectors.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      el.classList.add('reveal-card');
      cards.push(el);
    });
  });

  if (!cards.length) return;

  if (!('IntersectionObserver' in window)) {
    cards.forEach(function (el) { el.classList.add('is-revealed'); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  cards.forEach(function (el) { observer.observe(el); });
});


/* =========================================================
   FIX CLOSE BUTTONS ON MOBILE (touch + high z-index overlays)
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {
  function forceCloseAchievement() {
    var modal = document.getElementById('achievementModal');
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Делегирование: надёжно ловит клик/тап по крестику достижений
  document.addEventListener('click', function (e) {
    var closeBtn = e.target.closest('#modalClose, .modal-close');
    if (closeBtn) {
      e.preventDefault();
      e.stopPropagation();
      forceCloseAchievement();
      return;
    }
    var backdrop = e.target.closest('#modalBackdrop, .modal-backdrop');
    if (backdrop && backdrop.closest('#achievementModal')) {
      forceCloseAchievement();
    }
  }, true);

  // Делегирование для игр
  document.addEventListener('click', function (e) {
    var closeGameBtn = e.target.closest('[data-close-game], .game-close');
    if (!closeGameBtn) return;
    e.preventDefault();
    e.stopPropagation();
    var gameModal = document.getElementById('gameModal');
    var gameContent = document.getElementById('gameContent');
    if (gameModal) {
      gameModal.classList.remove('is-open');
      gameModal.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('game-is-open');
    document.body.style.overflow = '';
    if (gameContent) gameContent.innerHTML = '';
  }, true);
});


/* =========================================================
   TECH FLIP CARDS — клик переворачивает карточку
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {
  var grid = document.querySelector('.tech-grid');
  if (!grid) return;

  grid.addEventListener('click', function (e) {
    var card = e.target.closest('.tech-card');
    if (!card || !grid.contains(card)) return;
    e.preventDefault();
    e.stopPropagation();
    card.classList.toggle('is-flipped');
  }, true);

  grid.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var card = e.target.closest('.tech-card');
    if (!card) return;
    e.preventDefault();
    card.classList.toggle('is-flipped');
  });
});
