const MAX = 16;
const palette = [];

const picker = document.getElementById('color-picker');
const swatchPreview = document.getElementById('swatch-preview');
const hexDisplay = document.getElementById('hex-display');
const addBtn = document.getElementById('add-btn');
const clearBtn = document.getElementById('clear-btn');
const paletteEl = document.getElementById('palette');
const countEl = document.getElementById('count');
const hintEl = document.getElementById('hint');

const STORAGE_KEY = 'claude-color-palette';

function syncPicker() {
    const hex = picker.value.toUpperCase();
    swatchPreview.style.background = hex;
    hexDisplay.textContent = hex;
}

function getContrast(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.6 ? '#000' : '#fff';
}

function render() {
    paletteEl.innerHTML = '';
    palette.forEach((color, i) => {
        const btn = document.createElement('button');
        btn.className = 'swatch';
        btn.style.background = color;
        btn.style.color = getContrast(color);
        btn.title = `Click to copy ${color}`;
        btn.setAttribute('aria-label', `Color ${color}, click to copy`);

        const hex = document.createElement('span');
        hex.className = 'hex';
        hex.textContent = color;
        btn.appendChild(hex);

        const remove = document.createElement('span');
        remove.className = 'remove';
        remove.textContent = '×';
        remove.setAttribute('role', 'button');
        remove.setAttribute('aria-label', `Remove ${color}`);
        remove.addEventListener('click', (e) => {
            e.stopPropagation();
            palette.splice(i, 1);
            persist();
            render();
        });
        btn.appendChild(remove);

        btn.addEventListener('click', () => {
            navigator.clipboard?.writeText(color);
            const originalHex = hex.textContent;
            hex.textContent = 'Copied!';
            hex.style.opacity = '1';
            setTimeout(() => {
                hex.textContent = originalHex;
                hex.style.opacity = '';
            }, 900);
        });

        paletteEl.appendChild(btn);
    });

    for (let i = palette.length; i < MAX; i++) {
        const slot = document.createElement('div');
        slot.className = 'slot';
        paletteEl.appendChild(slot);
    }

    countEl.textContent = palette.length;
    addBtn.disabled = palette.length >= MAX;

    if (palette.length === 0) {
        hintEl.textContent = 'Pick a color and click "Add to palette".';
    } else if (palette.length >= MAX) {
        hintEl.textContent = 'Palette is full. Remove a color to add another.';
    } else {
        hintEl.textContent = 'Click a swatch to copy its hex. Hover to remove.';
    }
}

function persist() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(palette));
    } catch (e) {}
}

function load() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        if (Array.isArray(saved)) {
            saved.slice(0, MAX).forEach(c => {
                if (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)) {
                    palette.push(c.toUpperCase());
                }
            });
        }
    } catch (e) {}
}

picker.addEventListener('input', syncPicker);

addBtn.addEventListener('click', () => {
    if (palette.length >= MAX) return;
    palette.push(picker.value.toUpperCase());
    persist();
    render();
});

clearBtn.addEventListener('click', () => {
    if (palette.length === 0) return;
    if (confirm('Clear all colors?')) {
        palette.length = 0;
        persist();
        render();
    }
});

load();
syncPicker();
render();
