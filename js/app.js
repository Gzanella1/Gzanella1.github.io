(() => {
    const EMAIL = 'giovanizanelladamaia123@gmail.com';
    const GITHUB = 'https://github.com/Gzanella1';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

    /* ---------- Rodapé e atalho ---------- */
    const year = $('[data-year]');
    if (year) year.textContent = new Date().getFullYear();
    if (isMac) $$('.cmdk-kbd').forEach(k => { k.textContent = '⌘ K'; });

    /* ---------- Aviso ---------- */
    const toastEl = $('.toast');
    let toastTimer;
    function toast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
    }

    /* ---------- Copiar e-mail ---------- */
    async function copyEmail(button) {
        try {
            await navigator.clipboard.writeText(EMAIL);
            toast('E-mail copiado');
            const label = button && $('[data-copy-label]', button);
            if (label) {
                const original = label.textContent;
                label.textContent = 'Copiado ✓';
                setTimeout(() => { label.textContent = original; }, 2000);
            }
        } catch {
            window.location.href = `mailto:${EMAIL}`;
        }
    }
    $$('[data-copy-email]').forEach(btn => btn.addEventListener('click', () => copyEmail(btn)));

    /* ---------- Revelar ao rolar ---------- */
    const reveals = $$('.reveal');
    reveals.forEach(el => {
        const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
        const base = el.closest('.hero') ? 350 : 0;
        el.style.setProperty('--d', `${base + siblings.indexOf(el) * 90}ms`);
        el.addEventListener('transitionend', function done(e) {
            if (e.target !== el || e.propertyName !== 'opacity') return;
            el.classList.remove('reveal', 'in');
            el.style.removeProperty('--d');
            el.removeEventListener('transitionend', done);
        });
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => revealObserver.observe(el));

    /* ---------- Link ativo na navegação ---------- */
    const navLinks = $$('.nav-links a');
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(a => {
                const active = a.getAttribute('href') === `#${entry.target.id}`;
                a.classList.toggle('is-active', active);
                if (active) a.setAttribute('aria-current', 'true');
                else a.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach(s => sectionObserver.observe(s));

    /* ---------- Filtro da stack ---------- */
    const filters = $$('.filter');
    const techs = $$('.tech');
    filters.forEach(btn => {
        btn.addEventListener('click', () => {
            const cat = btn.dataset.filter;
            filters.forEach(f => f.setAttribute('aria-pressed', String(f === btn)));
            techs.forEach(card => {
                const show = cat === 'all' || card.dataset.cat === cat;
                card.hidden = !show;
                card.classList.remove('is-entering');
                if (show && !reduceMotion) {
                    void card.offsetWidth; // reinicia a animação
                    card.classList.add('is-entering');
                }
            });
        });
    });

    /* ---------- Efeitos de mouse ---------- */
    if (finePointer && !reduceMotion) {
        const backdrop = $('.backdrop');
        let frame = null;
        window.addEventListener('pointermove', (e) => {
            if (frame) return;
            frame = requestAnimationFrame(() => {
                backdrop.style.setProperty('--mx', `${e.clientX}px`);
                backdrop.style.setProperty('--my', `${e.clientY}px`);
                frame = null;
            });
        }, { passive: true });

        $$('.tile').forEach(tile => {
            tile.addEventListener('pointermove', (e) => {
                const r = tile.getBoundingClientRect();
                tile.style.setProperty('--x', `${e.clientX - r.left}px`);
                tile.style.setProperty('--y', `${e.clientY - r.top}px`);
            });
        });

        $$('.cover').forEach(cover => {
            cover.addEventListener('pointermove', (e) => {
                const r = cover.getBoundingClientRect();
                cover.style.setProperty('--px', (((e.clientX - r.left) / r.width) - 0.5) * 2);
                cover.style.setProperty('--py', (((e.clientY - r.top) / r.height) - 0.5) * 2);
            });
            cover.addEventListener('pointerleave', () => {
                cover.style.setProperty('--px', 0);
                cover.style.setProperty('--py', 0);
            });
        });
    }

    /* ---------- Paleta de comandos ---------- */
    const dialog = $('#cmdk');
    const input = $('.cmdk-input', dialog);
    const list = $('.cmdk-list', dialog);
    const trigger = $('.cmdk-trigger');

    function goTo(selector) {
        const target = $(selector);
        if (!target) return;
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        if (selector.startsWith('#')) history.replaceState(null, '', selector);
    }

    const commands = [
        { group: 'Navegar', label: 'Início', icon: '↑', run: () => goTo('#top') },
        { group: 'Navegar', label: 'Sobre', icon: '#', hint: '01', run: () => goTo('#sobre') },
        { group: 'Navegar', label: 'Stack', icon: '#', hint: '02', keywords: 'tecnologias ferramentas', run: () => goTo('#stack') },
        { group: 'Navegar', label: 'Projetos', icon: '#', hint: '03', run: () => goTo('#projetos') },
        { group: 'Navegar', label: 'Contato', icon: '#', hint: '04', run: () => goTo('#contato') },
        { group: 'Ações', label: 'Copiar e-mail', icon: '@', keywords: 'email contato', run: () => copyEmail() },
        { group: 'Ações', label: 'Enviar e-mail', icon: '✉', keywords: 'email contato mailto', run: () => { window.location.href = `mailto:${EMAIL}`; } },
        { group: 'Ações', label: 'Abrir GitHub', icon: '↗', hint: 'github.com', run: () => window.open(GITHUB, '_blank', 'noopener') },
    ];

    $$('.project').forEach((project, i) => {
        const title = $('.project-title', project).textContent.trim();
        const tags = $$('.tags li', project).map(li => li.textContent).join(' ');
        project.id = project.id || `projeto-${i + 1}`;
        commands.push({
            group: 'Projetos',
            label: title,
            icon: String(i + 1).padStart(2, '0'),
            hint: tags.split(' ')[0],
            keywords: tags,
            run: () => goTo(`#${project.id}`),
        });
    });

    const normalize = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    let visible = [];
    let active = 0;

    function render() {
        const q = normalize(input.value.trim());
        visible = commands.filter(c => !q || normalize(`${c.label} ${c.keywords || ''} ${c.group}`).includes(q));
        active = Math.min(active, Math.max(visible.length - 1, 0));
        list.innerHTML = '';

        if (!visible.length) {
            const empty = document.createElement('li');
            empty.className = 'cmdk-empty';
            empty.setAttribute('role', 'presentation');
            empty.textContent = 'Nada encontrado.';
            list.append(empty);
            input.removeAttribute('aria-activedescendant');
            return;
        }

        let lastGroup = null;
        visible.forEach((cmd, i) => {
            if (cmd.group !== lastGroup) {
                const head = document.createElement('li');
                head.className = 'cmdk-group';
                head.setAttribute('role', 'presentation');
                head.textContent = cmd.group;
                list.append(head);
                lastGroup = cmd.group;
            }
            const li = document.createElement('li');
            li.className = 'cmdk-item';
            li.id = `cmdk-opt-${i}`;
            li.setAttribute('role', 'option');
            li.setAttribute('aria-selected', String(i === active));

            const icon = document.createElement('span');
            icon.className = 'cmdk-icon';
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = cmd.icon;

            const label = document.createElement('span');
            label.textContent = cmd.label;

            li.append(icon, label);
            if (cmd.hint) {
                const hint = document.createElement('span');
                hint.className = 'cmdk-hint';
                hint.textContent = cmd.hint;
                li.append(hint);
            }

            li.addEventListener('mousemove', () => { if (active !== i) setActive(i); });
            li.addEventListener('click', () => execute(i));
            list.append(li);
        });
        input.setAttribute('aria-activedescendant', `cmdk-opt-${active}`);
    }

    function setActive(i) {
        active = (i + visible.length) % visible.length;
        $$('.cmdk-item', list).forEach((li, idx) => li.setAttribute('aria-selected', String(idx === active)));
        input.setAttribute('aria-activedescendant', `cmdk-opt-${active}`);
        const el = $(`#cmdk-opt-${active}`);
        if (el) el.scrollIntoView({ block: 'nearest' });
    }

    function execute(i) {
        const cmd = visible[i];
        if (!cmd) return;
        closePalette();
        cmd.run();
    }

    function openPalette() {
        if (dialog.open) return;
        input.value = '';
        active = 0;
        render();
        dialog.showModal();
        trigger.setAttribute('aria-expanded', 'true');
        input.focus();
    }

    function closePalette() {
        if (dialog.open) dialog.close();
    }

    dialog.addEventListener('close', () => trigger.setAttribute('aria-expanded', 'false'));
    trigger.setAttribute('aria-expanded', 'false');
    trigger.addEventListener('click', openPalette);
    input.addEventListener('input', () => { active = 0; render(); });

    input.addEventListener('keydown', (e) => {
        if (!visible.length) return;
        if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
        else if (e.key === 'Enter') { e.preventDefault(); execute(active); }
    });

    // Clique fora da caixa fecha
    dialog.addEventListener('click', (e) => { if (e.target === dialog) closePalette(); });

    document.addEventListener('keydown', (e) => {
        const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            dialog.open ? closePalette() : openPalette();
        } else if (e.key === '/' && !typing && !dialog.open) {
            e.preventDefault();
            openPalette();
        }
    });
})();
