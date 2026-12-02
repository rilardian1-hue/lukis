// js/icons.js — Helper for Lucide Icons (Zero Emojis)

export function refreshIcons(root = document) {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons({
      attrs: { 'stroke-width': 1.85 },
      nameAttr: 'data-lucide'
    });
  }
}

export function categoryIconName(category) {
  switch (category) {
    case 'Novel': return 'book-text';
    case 'Light Novel': return 'feather';
    case 'Manga': return 'panels-top-left';
    case 'Cerpen': return 'file-text';
    default: return 'book';
  }
}

