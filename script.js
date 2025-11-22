/* UTILIDADES DE UI: Menú, Observer, Sparkle */
document.addEventListener('DOMContentLoaded', () => {

  /*  FIX: si entran a index.html#inicio → hacer scroll arriba*/
  if (location.hash === '#inicio') {
    setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 50);
  }

  /* MENÚ HAMBURGUESA*/
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('nav-links') || document.querySelector('.nav-links');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      nav.classList.toggle('show');
      const icon = toggle.querySelector('i');
      if (icon) icon.classList.toggle('fa-xmark');
    });

    nav.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => nav.classList.remove('show'))
    );
  }

  /*  ANIMACIONES (Intersection Observer) */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('show');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.animate-on-scroll').forEach(el => io.observe(el));

  /* EFECTO SPARKLE DEL HERO */
  const canvas = document.getElementById('sparkle-canvas');

  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let raf;
    const COLORS = ['#FFFFFF', '#F0C93D', '#FFECA8'];
    const COUNT = 120;

    function sizeCanvas() {
      const parent = canvas.parentElement;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }
    sizeCanvas();

    class Particle {
      constructor() { this.reset(true); }
      reset(full = false) {
        this.x = full ? Math.random()*canvas.width : (Math.random() < .5 ? 0 : canvas.width);
        this.y = full ? Math.random()*canvas.height : Math.random()*canvas.height;
        this.r = Math.random()*2 + 0.8;
        this.dx = (Math.random()-.5)*0.6;
        this.dy = (Math.random()-.5)*0.6;
        this.color = COLORS[(Math.random()*COLORS.length)|0];
        this.alpha = Math.random()*0.6 + 0.4;
        this.fade = (Math.random() < .5 ? -1 : 1) * (Math.random()*0.01 + 0.004);
      }
      update() {
        this.x += this.dx;
        this.y += this.dy;
        this.alpha += this.fade;
        if (this.alpha <= 0.1 || this.alpha >= 1) this.fade *= -1;

        if (this.x < -5 || this.x > canvas.width+5 || this.y < -5 || this.y > canvas.height+5) {
          this.reset();
        }
      }
      draw() {
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI*2);
        ctx.fillStyle = this.color;
        ctx.fill();

        // halo suave
        const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r*6);
        g.addColorStop(0, this.color);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r*6, 0, Math.PI*2);
        ctx.fill();
      }
    }

    function init() {
      particles = [];
      for (let i=0;i<COUNT;i++) particles.push(new Particle());
    }
    function loop() {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });
      raf = requestAnimationFrame(loop);
    }

    init(); loop();

    window.addEventListener('resize', () => {
      cancelAnimationFrame(raf);
      sizeCanvas(); init(); loop();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else loop();
    });
  }

  /* FILTROS DEL CATÁLOGO */

  const filterButtons = document.querySelectorAll('.filter-btn');
  const catalogItems = document.querySelectorAll('.catalogo-grid .catalog-item');

  if (filterButtons.length && catalogItems.length) {

    // Función reutilizable para aplicar un filtro
    const applyFilter = (filter) => {
      // activar/desactivar botón
      filterButtons.forEach(b => {
        b.classList.toggle('active', b.dataset.filter === filter);
      });

      // mostrar/ocultar ítems
      catalogItems.forEach(item => {
        const cat = item.dataset.category;
        item.style.display = (filter === 'all' || cat === filter) ? '' : 'none';
      });
    };

    // Click en botones
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter || 'all';
        applyFilter(filter);
      });
    });

    // Filtro inicial según el hash de la URL (ej: #diablada)
    let initialFilter = 'all';
    const hash = window.location.hash.replace('#', '').trim();

    if (hash) {
      const btnFromHash = document.querySelector(`.filter-btn[data-filter="${hash}"]`);
      if (btnFromHash) {
        initialFilter = hash;
      }
    }

    // Aplicar filtro inicial
    applyFilter(initialFilter);
  }


  /* ============================
     COTIZAR POR WHATSAPP (dinámico)
  ============================ */
  const WA_NUMBER = "51937334430"; 

  if (catalogItems.length) {
    catalogItems.forEach(item => {
      const title = item.dataset.title || item.querySelector('h3')?.textContent || '';
      const img = item.dataset.img || item.querySelector('img')?.getAttribute('src') || '';
      const imgUrl = img ? new URL(img, window.location.origin).href : '';

      /* MAIN CTA */
      const mainBtn = item.querySelector('.catalog-main-cta');
      if (mainBtn) {
        const msg = [
          "Hola, quiero cotizar este traje de *Bordados El Zótano*.",
          "",
          title ? `Nombre: ${title}` : "",
          imgUrl ? `Imagen: ${imgUrl}` : "",
          "",
          "Tipo de cotización que me interesa:",
          "• Venta",
          "• Alquiler",
          "• Confección a medida"
        ].filter(Boolean).join("\n");

        mainBtn.href = `https://api.whatsapp.com/send?phone=${WA_NUMBER}&text=${encodeURIComponent(msg)}`;
      }

      /* ACCIONES SECUNDARIAS */
      const ctas = item.querySelectorAll('.catalog-cta');
      ctas.forEach(btn => {
        const tipo = btn.dataset.type;
        const msg = [
          "Hola, quiero cotizar este traje de *Bordados El Zótano*.",
          title ? `Nombre: ${title}` : "",
          imgUrl ? `Imagen: ${imgUrl}` : "",
          "",
          tipo ? `Tipo de cotización: ${tipo.toUpperCase()}` : "",
          "Por favor indícame disponibilidad y precio."
        ].filter(Boolean).join("\n");

        btn.href = `https://api.whatsapp.com/send?phone=${WA_NUMBER}&text=${encodeURIComponent(msg)}`;
      });
    });
  }

  /* ============================
     FIX: Enlace #inicio → ir arriba
  ============================ */
  document.querySelectorAll('a[href="#inicio"]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior:'smooth' });
    });
  });

  /* ============================
     CARRUSEL NETFLIX — ÁLBUM EVENTOS
  ============================ */
  const carouselWrapper = document.querySelector('.album-carousel-wrapper');
  const track = document.querySelector('.album-carousel');
  const prev = document.querySelector('.album-prev');
  const next = document.querySelector('.album-next');

  if (carouselWrapper && track) {

    const scrollAmount = 300;

    if (next) {
      next.addEventListener('click', () => {
        track.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      });
    }
    if (prev) {
      prev.addEventListener('click', () => {
        track.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
      });
    }

    /* AUTOSCROLL */
    let auto = setInterval(() => {
      track.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }, 3000);

    /* Pausa en hover */
    track.addEventListener('mouseenter', () => clearInterval(auto));
    track.addEventListener('mouseleave', () => {
      auto = setInterval(() =>
        track.scrollBy({ left: scrollAmount, behavior: 'smooth' }), 3000);
    });
  }

});
