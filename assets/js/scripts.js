/*
  Ahenk Catering - Basit JavaScript
  - Mobil menü toggle
  - Form doğrulama ve gönderim simülasyonu
  - Accordion (SSS)
  - Smooth scroll
*/

const DOM = {
  html: document.documentElement,
  body: document.body,
  navToggle: document.querySelector('[data-nav-toggle]'),
  mobileNav: document.querySelector('[data-mobile-nav]'),
  mobileNavClose: document.querySelector('[data-mobile-nav-close]'),
  smoothLinks: document.querySelectorAll('a[data-smooth]'),
  accordionButtons: document.querySelectorAll('[data-accordion-button]'),
  quoteForm: document.querySelector('[data-quote-form]'),
  contactForm: document.querySelector('[data-contact-form]'),
  menuFilterButtons: document.querySelectorAll('[data-menu-filter]'),
  menuCards: document.querySelectorAll('[data-menu-card]'),
};

const state = {
  mobileNavOpen: false,
};

function toggleMobileNav(force) {
  const isOpen = typeof force === 'boolean' ? force : !state.mobileNavOpen;
  state.mobileNavOpen = isOpen;
  if (DOM.mobileNav) {
    DOM.mobileNav.classList.toggle('mobile-nav--open', isOpen);
  }
  DOM.navToggle?.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

function initMobileNav() {
  if (!DOM.navToggle || !DOM.mobileNav) return;
  DOM.navToggle.addEventListener('click', () => toggleMobileNav());
  DOM.mobileNavClose?.addEventListener('click', () => toggleMobileNav(false));
  DOM.mobileNav.addEventListener('click', (event) => {
    if (event.target === DOM.mobileNav) toggleMobileNav(false);
  });
}

function initSmoothScroll() {
  DOM.smoothLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const target = document.querySelector(href);
      if (target) {
        event.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
        toggleMobileNav(false);
      }
    });
  });
}

function clampTextAreas() {
  document.querySelectorAll('textarea[maxlength]').forEach((textarea) => {
    const counter = document.createElement('span');
    counter.className = 'text-muted';
    counter.style.fontSize = '0.85rem';
    counter.textContent = `${textarea.value.length}/${textarea.maxLength}`;
    textarea.insertAdjacentElement('afterend', counter);

    textarea.addEventListener('input', () => {
      counter.textContent = `${textarea.value.length}/${textarea.maxLength}`;
    });
  });
}

function scrollToFirstError(form) {
  const invalidField = form.querySelector(':invalid');
  if (invalidField) {
    invalidField.focus();
    invalidField.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function showFormMessage(container, type, message) {
  const wrapper = document.createElement('div');
  wrapper.className = type === 'success' ? 'form-success' : 'form-error';
  wrapper.textContent = message;
  container.prepend(wrapper);
  setTimeout(() => wrapper.remove(), 6500);
}

function handleFormSubmit(event, config) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.checkValidity()) {
    form.reportValidity();
    scrollToFirstError(form);
    return;
  }

  const submitBtn = form.querySelector('[type="submit"]');
  submitBtn?.setAttribute('disabled', 'true');
  submitBtn?.classList.add('btn--secondary');

  setTimeout(() => {
    submitBtn?.removeAttribute('disabled');
    submitBtn?.classList.remove('btn--secondary');
    const message = config?.success || 'Talebiniz alındı. En kısa sürede sizinle iletişime geçeceğiz.';
    showFormMessage(form, 'success', message);
    form.reset();
  }, 750);
}

function initForms() {
  if (DOM.quoteForm) {
    DOM.quoteForm.addEventListener('submit', (event) => {
      handleFormSubmit(event, {
        success: 'Teklif talebiniz bize ulaştı. En kısa sürede detayları paylaşacağız.',
      });
    });
  }

  if (DOM.contactForm) {
    DOM.contactForm.addEventListener('submit', (event) => {
      handleFormSubmit(event, {
        success: 'Mesajınız alındı. En kısa sürede size döneceğiz.',
      });
    });
  }
}

function initAccordion() {
  DOM.accordionButtons.forEach((button) => {
    const panelId = button.getAttribute('aria-controls');
    const panel = document.getElementById(panelId);
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      if (panel) {
        if (expanded) {
          panel.style.maxHeight = '0px';
        } else {
          panel.style.maxHeight = panel.scrollHeight + 'px';
        }
      }
    });
  });
}

function initMenuFilter() {
  if (!DOM.menuFilterButtons.length || !DOM.menuCards.length) return;

  const updateActiveButton = (active) => {
    DOM.menuFilterButtons.forEach((btn) => {
      btn.classList.toggle('btn--primary', btn === active);
      btn.classList.toggle('btn--secondary', btn !== active);
    });
  };

  const filterCards = (category) => {
    DOM.menuCards.forEach((card) => {
      const categories = card.dataset.menuCard?.split(',')?.map((c) => c.trim()) || [];
      const isVisible = !category || categories.includes(category);
      card.style.display = isVisible ? '' : 'none';
    });
  };

  DOM.menuFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const category = button.dataset.menuFilter;
      updateActiveButton(button);
      filterCards(category === 'all' ? '' : category);
    });
  });
}

function initStickyActions() {
  const sticky = document.querySelector('[data-sticky-actions]');
  if (!sticky) return;
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) {
        sticky.classList.add('sticky-visible');
      } else {
        sticky.classList.remove('sticky-visible');
      }
    },
    { rootMargin: '-80px 0px 0px 0px' }
  );
  observer.observe(document.querySelector('main') || document.body);
}

function init() {
  initMobileNav();
  initSmoothScroll();
  initForms();
  initAccordion();
  initMenuFilter();
  clampTextAreas();
  initStickyActions();
}

document.addEventListener('DOMContentLoaded', init);
