import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Truck, Shield, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetcher } from '../../api/fetcher';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';

/* ── tiny hook: fires once when element scrolls into view ── */
function useInView(ref, opts = {}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold: 0.15, ...opts });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref, opts]);
  return visible;
}

/* ── Animated section wrapper ── */
function RevealSection({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const visible = useInView(ref);
  return (
    <div ref={ref} className={`transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════ */
/*                       HOME  PAGE                          */
/* ═══════════════════════════════════════════════════════════ */
export default function Home() {
  const [trending, setTrending] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetcher('/products');
        const data = res.data || res;
        setTrending(Array.isArray(data) ? data.slice(0, 12) : []);
      } catch { /* silent */ }
      finally { setIsLoading(false); }
    })();
  }, []);

  const scroll = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  /* ── HERO ── */
  const hero = (
    <section className="relative overflow-hidden min-h-[92vh] flex items-center justify-center">
      {/* animated gradient bg */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-muted/60 to-background" />
        <div className="absolute top-[-30%] right-[-10%] w-[700px] h-[700px] rounded-full bg-primary/[0.04] blur-3xl animate-pulse" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/[0.03] blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center py-16">
        {/* text column */}
        <div className="space-y-8 max-w-xl">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full border border-primary/20 shadow-sm backdrop-blur-sm">
            <Star className="h-3.5 w-3.5 fill-primary" /> New Collection 2026
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tighter leading-[0.92]">
            Step Into <br />
            <span className="bg-gradient-to-r from-foreground via-foreground/80 to-foreground/50 bg-clip-text text-transparent">
              Your Style.
            </span>
          </h1>

          <p className="text-lg text-muted-foreground leading-relaxed max-w-md">
            Discover premium sneakers from the world's most coveted brands. 
            Curated for comfort, designed for the streets.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <Link to="/products">
              <Button size="lg" className="h-14 px-8 text-base font-bold rounded-xl shadow-lg hover:scale-105 transition-transform">
                Shop Now <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/register">
              <Button size="lg" variant="outline" className="h-14 px-8 text-base font-bold rounded-xl hover:bg-muted/60 transition-colors">
                Create Account
              </Button>
            </Link>
          </div>

          {/* trust strip */}
          <div className="flex gap-8 pt-4 text-muted-foreground">
            <div className="text-center">
              <p className="text-2xl font-black text-foreground">200+</p>
              <p className="text-xs font-semibold uppercase tracking-wider">Brands</p>
            </div>
            <div className="w-px bg-border" />
            <div className="text-center">
              <p className="text-2xl font-black text-foreground">15K+</p>
              <p className="text-xs font-semibold uppercase tracking-wider">Products</p>
            </div>
            <div className="w-px bg-border" />
            <div className="text-center">
              <p className="text-2xl font-black text-foreground">50K+</p>
              <p className="text-xs font-semibold uppercase tracking-wider">Happy Feet</p>
            </div>
          </div>
        </div>

        {/* image column – hero sneaker visual */}
        <div className="relative hidden lg:flex items-center justify-center">
          <div className="absolute w-[460px] h-[460px] rounded-full bg-gradient-to-tr from-primary/10 to-transparent blur-2xl" />
          <div className="relative w-full max-w-lg">
            <img
              src="https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?q=80&w=800&auto=format&fit=crop"
              alt="Featured sneaker"
              className="w-full drop-shadow-2xl rounded-3xl object-cover aspect-square -rotate-12 hover:rotate-0 transition-transform duration-700 ease-out"
            />
            {/* floating price tag */}
            <div className="absolute -bottom-4 -left-4 bg-card border shadow-xl rounded-2xl p-4 flex items-center gap-3 backdrop-blur-md">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <ShoppingBag className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-semibold">Starting at</p>
                <p className="text-xl font-black">$89.99</p>
              </div>
            </div>
            {/* floating rating */}
            <div className="absolute -top-2 -right-2 bg-card border shadow-xl rounded-2xl px-4 py-3 flex items-center gap-2 backdrop-blur-md">
              <div className="flex">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />)}
              </div>
              <span className="text-sm font-black">4.9</span>
            </div>
          </div>
        </div>
      </div>

      {/* scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground animate-bounce">
        <span className="text-xs font-semibold uppercase tracking-widest">Scroll</span>
        <div className="w-5 h-8 rounded-full border-2 border-muted-foreground/40 flex justify-center pt-1.5">
          <div className="w-1 h-2 bg-muted-foreground/60 rounded-full" />
        </div>
      </div>
    </section>
  );

  /* ── TRENDING SHOES ── */
  const trendingSection = (
    <section className="py-24 bg-muted/20">
      <div className="container mx-auto px-4">
        <RevealSection>
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-primary mb-2">Curated Selection</p>
              <h2 className="text-4xl sm:text-5xl font-black tracking-tighter">Trending Now</h2>
              <p className="text-muted-foreground mt-3 max-w-md">The most sought-after kicks this season. Limited stock, unlimited style.</p>
            </div>
            <div className="hidden sm:flex gap-2">
              <Button variant="outline" size="icon" className="rounded-full h-11 w-11 shadow-sm" onClick={() => scroll(-1)}>
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Button variant="outline" size="icon" className="rounded-full h-11 w-11 shadow-sm" onClick={() => scroll(1)}>
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </RevealSection>

        {/* horizontal scroll rail */}
        <div ref={scrollRef} className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="min-w-[300px] shrink-0 snap-start">
                  <Skeleton className="aspect-square rounded-2xl" />
                  <Skeleton className="h-4 w-3/4 mt-4" />
                  <Skeleton className="h-4 w-1/2 mt-2" />
                </div>
              ))
            : trending.map((product, idx) => {
                const image = product.image_url || 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600&auto=format&fit=crop';
                return (
                  <RevealSection key={product.id} delay={idx * 80} className="min-w-[300px] shrink-0 snap-start">
                    <Link to={`/products/${product.id}`} className="group block">
                      <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted border shadow-sm">
                        <img
                          src={image}
                          alt={product.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                          <Button size="sm" className="w-full font-bold rounded-xl backdrop-blur-sm">
                            View Details <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="mt-4 space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-black">{product.brand}</p>
                        <h3 className="font-bold text-base truncate group-hover:text-primary transition-colors">{product.name}</h3>
                        <p className="font-black text-lg">${Number(product.price).toFixed(2)}</p>
                      </div>
                    </Link>
                  </RevealSection>
                );
              })
          }
        </div>

        <RevealSection delay={200}>
          <div className="flex justify-center mt-12">
            <Link to="/products">
              <Button size="lg" variant="outline" className="h-14 px-10 font-bold rounded-xl text-base hover:bg-primary hover:text-primary-foreground transition-all border-2">
                View All Products <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </RevealSection>
      </div>
    </section>
  );

  /* ── FEATURES / WHY US ── */
  const features = [
    { icon: <Truck className="h-7 w-7" />, title: 'Free Shipping', desc: 'Free delivery on all orders over $100. No hidden fees.' },
    { icon: <Shield className="h-7 w-7" />, title: '100% Authentic', desc: 'Every pair is verified authentic. No fakes, ever.' },
    { icon: <Star className="h-7 w-7" />, title: 'Premium Quality', desc: 'Handpicked from top brands for comfort and durability.' },
    { icon: <ShoppingBag className="h-7 w-7" />, title: 'Easy Returns', desc: '30-day hassle-free returns. Your satisfaction guaranteed.' },
  ];

  const featuresSection = (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <RevealSection>
          <div className="text-center mb-16">
            <p className="text-xs font-black uppercase tracking-widest text-primary mb-2">Why SneekSphere</p>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tighter">Built for Sneakerheads</h2>
          </div>
        </RevealSection>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <RevealSection key={i} delay={i * 120}>
              <div className="group p-8 bg-card border rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center">
                <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 text-primary mb-6 group-hover:scale-110 transition-transform">
                  {f.icon}
                </div>
                <h3 className="font-bold text-lg tracking-tight mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );

  /* ── CTA BANNER ── */
  const ctaSection = (
    <section className="py-24 bg-muted/20">
      <div className="container mx-auto px-4">
        <RevealSection>
          <div className="relative overflow-hidden rounded-3xl bg-foreground text-background p-12 sm:p-16 lg:p-20">
            <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-primary/20 blur-3xl -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-primary/10 blur-3xl translate-y-1/2 -translate-x-1/3" />

            <div className="relative z-10 max-w-2xl">
              <h2 className="text-4xl sm:text-5xl font-black tracking-tighter leading-tight mb-6">
                Your Next Favorite Pair is Waiting.
              </h2>
              <p className="text-lg opacity-70 mb-10 max-w-lg">
                Join thousands of sneaker enthusiasts who trust SneekSphere for authentic, premium kicks delivered to their door.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/products">
                  <Button size="lg" className="h-14 px-8 text-base font-bold rounded-xl bg-background text-foreground hover:bg-background/90 shadow-lg hover:scale-105 transition-transform">
                    Start Shopping <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="lg" variant="outline" className="h-14 px-8 text-base font-bold rounded-xl border-background/30 text-background hover:bg-background/10">
                    Join Free
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );

  /* ── FOOTER ── */
  const footer = (
    <footer className="border-t py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 font-black text-xl tracking-tight">
            <ShoppingBag className="h-5 w-5 text-primary" /> SneekSphere
          </div>
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} SneekSphere. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-muted-foreground font-medium">
            <Link to="/products" className="hover:text-foreground transition-colors">Shop</Link>
            <Link to="/login" className="hover:text-foreground transition-colors">Login</Link>
            <Link to="/register" className="hover:text-foreground transition-colors">Register</Link>
          </div>
        </div>
      </div>
    </footer>
  );

  return (
    <div className="min-h-screen">
      {hero}
      {trendingSection}
      {featuresSection}
      {ctaSection}
      {footer}
    </div>
  );
}
