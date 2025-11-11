// Animación suave al hacer scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    document.querySelector(this.getAttribute('href')).scrollIntoView({
      behavior: 'smooth'
    });
  });
});

// Animación de entrada para las tarjetas de características
const observerOptions = {
  threshold: 0.2,
  rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }, index * 100);
    }
  });
}, observerOptions);

document.querySelectorAll('.feature-card').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = 'all 0.6s ease';
  observer.observe(card);
});


// Modal para mostrar las funcionalidades en una vista compacta
function openFeaturesModal() {
  // Try to find existing .features in DOM, otherwise fall back to template
  const features = document.querySelector('.features');
  let clone;
  if (features) {
    clone = features.cloneNode(true);
  } else {
    const tpl = document.getElementById('features-template');
    if (!tpl) return;
    clone = tpl.content.cloneNode(true);
  }

  const overlay = document.createElement('div');
  overlay.className = 'features-modal-overlay';

  const content = document.createElement('div');
  content.className = 'features-modal-content';
  // Append cloned content (DocumentFragment or Element)
  content.appendChild(clone);

  // Crear contenedor de botones
  const buttonContainer = document.createElement('div');
  buttonContainer.style.cssText = 'display: flex; gap: 12px; justify-content: flex-end; padding-top: 24px; border-top: 1px solid #e9ecef;';
  
  const closeBtn = document.createElement('button');
  closeBtn.className = 'features-modal-close';
  closeBtn.textContent = 'Cerrar';
  closeBtn.style.cssText = 'padding: 12px 24px; border: none; background: #f3f4f6; color: #374151; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.3s;';
  
  const startBtn = document.createElement('button');
  startBtn.textContent = 'Comenzar ahora';
  startBtn.style.cssText = 'padding: 12px 24px; border: none; background: linear-gradient(135deg, #299b63 0%, #1f7a4d 100%); color: white; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.3s; box-shadow: 0 4px 15px rgba(41, 155, 99, 0.3);';
  startBtn.onmouseover = () => startBtn.style.transform = 'translateY(-2px)';
  startBtn.onmouseout = () => startBtn.style.transform = 'translateY(0)';
  startBtn.onclick = () => window.location.href = '../Login/login.html';
  
  buttonContainer.appendChild(closeBtn);
  buttonContainer.appendChild(startBtn);
  content.appendChild(buttonContainer);

  overlay.appendChild(content);
  document.body.appendChild(overlay);

  // Desactivar scroll de fondo
  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  function removeModal() {
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    document.body.style.overflow = prevOverflow || '';
  }

  closeBtn.addEventListener('click', removeModal);
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) removeModal();
  });
}