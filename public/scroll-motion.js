if (window.gsap && window.ScrollTrigger) {
  startMotion(window.gsap, window.ScrollTrigger);
}

function startMotion(gsap, ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const selector = '[data-reveal], .section-bar, .team-preview > div, .offer-list > article, .offer-photo, .gallery-grid > img';
    const blocks = gsap.utils.toArray(selector).filter(block => block.getBoundingClientRect().top >= innerHeight * .85);
    const small = matchMedia('(max-width: 700px)').matches;
    if (blocks.length) gsap.set(blocks, { opacity: .08, y: small ? 28 : 48 });
    ScrollTrigger.batch(blocks, {
      start: 'top 93%', once: true, interval: .08, batchMax: 4,
      onEnter: batch => gsap.to(batch, {
        opacity: 1, y: 0, stagger: .12, duration: .83, ease: 'power2.out', clearProps: 'opacity,transform'
      })
    });

    const numbers = [...document.querySelectorAll('[data-count]')];
    const format = new Intl.NumberFormat('ru-RU');
    for (const number of numbers) {
      const total = Number(number.dataset.count);
      const position = { value: 0 };
      number.textContent = '0';
      gsap.to(position, {
        value: total, duration: 1.65, ease: 'power1.out',
        scrollTrigger: { trigger: number, start: 'top 90%', once: true },
        onUpdate: () => { number.textContent = format.format(Math.round(position.value)); }
      });
    }
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      numbers.forEach(number => { number.textContent = format.format(Number(number.dataset.count)); });
    };
  });
}
