export async function initAnimations() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const hero = document.querySelectorAll(".hero-intro, .hero-actions");
  if (!hero.length && !document.querySelector(".home-reveal, .reveal")) return;
  const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);
  gsap.registerPlugin(ScrollTrigger);
  if (hero.length) gsap.from(hero, {
    y: 12,
    opacity: 0,
    duration: 0.65,
    stagger: 0.08,
    clearProps: "all",
  });
  document
    .querySelectorAll(".home-reveal, .reveal")
    .forEach((el) =>
      gsap.fromTo(
        el,
        { y: 18, opacity: 0.35 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          clearProps: "all",
          scrollTrigger: { trigger: el, start: "top 94%", once: true },
        },
      ),
    );
  if (
    !matchMedia("(pointer:fine)").matches ||
    [
      "login",
      "register",
      "recover",
      "reset-password",
      "account",
      "orders",
      "auth-callback",
      "admin",
    ].includes(document.body.dataset.page)
  )
    return;
  const { default: Lenis } = await import("lenis");
  const lenis = new Lenis({ duration: 0.8, anchors: true });
  const tick = (time) => lenis.raf(time * 1000);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);
  window.addEventListener(
    "pagehide",
    () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    },
    { once: true },
  );
}
