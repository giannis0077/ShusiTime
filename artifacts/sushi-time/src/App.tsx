import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import AdminPage from "@/pages/admin";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { SiWhatsapp } from "react-icons/si";

const queryClient = new QueryClient();

const ITEMS_PER_PAGE = 6;

type MenuItem = { id: number; name: string; description: string; price: string };
type Category = { id: number; name: string; description: string; imagePath: string; items: MenuItem[] };

function useMenu() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/menu")
      .then((r) => r.json())
      .then((data) => setCategories(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return { categories, loading, refetch: () => {
    setLoading(true);
    fetch("/api/menu").then((r) => r.json()).then(setCategories).finally(() => setLoading(false));
  }};
}

function ImageLightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  return (
    <AnimatePresence>
      <motion.div
        key="lightbox"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm"
        onMouseUp={onClose}
        onTouchEnd={onClose}
        onMouseLeave={onClose}
        data-testid="lightbox-overlay"
      >
        <motion.img
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.7, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
          src={src}
          alt={alt}
          className="w-72 h-72 md:w-96 md:h-96 rounded-3xl object-cover shadow-2xl ring-2 ring-primary/40 pointer-events-none select-none"
          draggable={false}
        />
        <p className="absolute bottom-8 text-white/50 text-xs font-sans tracking-widest uppercase select-none">
          Release to close
        </p>
      </motion.div>
    </AnimatePresence>
  );
}

function MenuCard({
  item,
  image,
  index,
  onImagePress,
}: {
  item: MenuItem;
  image: string;
  index: number;
  onImagePress: (src: string, alt: string) => void;
}) {
  const holdTimer = { current: 0 };

  function startPress() {
    holdTimer.current = window.setTimeout(() => {
      onImagePress(image, item.name);
    }, 180);
  }
  function cancelPress() { clearTimeout(holdTimer.current); }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="group flex flex-col rounded-2xl overflow-hidden border border-border/50 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 bg-card cursor-pointer"
      data-testid={`menu-item-${index}`}
    >
      {/* Image — press & hold to enlarge */}
      <div
        className="relative w-full aspect-[4/3] overflow-hidden bg-muted select-none touch-none"
        onMouseDown={(e) => { e.preventDefault(); startPress(); }}
        onMouseUp={cancelPress}
        onMouseLeave={cancelPress}
        onTouchStart={(e) => { e.preventDefault(); startPress(); }}
        onTouchEnd={cancelPress}
        onContextMenu={(e) => e.preventDefault()}
        data-testid={`img-thumb-${index}`}
      >
        <img
          src={image}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none select-none"
          draggable={false}
        />
        {/* Hold-to-enlarge hint */}
        <div className="absolute bottom-2 right-2 bg-black/40 backdrop-blur-sm text-white/70 text-[10px] font-sans px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
          Hold to zoom
        </div>
      </div>

      {/* Text */}
      <div className="flex flex-col gap-1 p-4">
        <h4 className="font-serif text-base text-foreground font-semibold group-hover:text-primary transition-colors leading-snug">
          {item.name}
        </h4>
        <p className="text-muted-foreground text-xs leading-relaxed line-clamp-2">{item.description}</p>
        <span className="font-sans font-bold text-primary text-sm mt-1">{item.price}</span>
      </div>
    </motion.div>
  );
}

function MenuSection({ categories, loading }: { categories: Category[]; loading: boolean }) {
  const [activeTab, setActiveTab] = useState(0);
  const [page, setPage] = useState(0);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  const category = categories[activeTab];
  const totalPages = category ? Math.ceil(category.items.length / ITEMS_PER_PAGE) : 0;
  const visibleItems = category
    ? category.items.slice(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE)
    : [];

  function switchTab(idx: number) {
    setActiveTab(idx);
    setPage(0);
  }

  return (
    <>
      {lightbox && (
        <ImageLightbox src={lightbox.src} alt={lightbox.alt} onClose={() => setLightbox(null)} />
      )}

      <div id="menu" className="bg-background py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4 md:px-10">

          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-center mb-10"
          >
            <p className="text-primary font-sans font-medium tracking-[0.25em] uppercase text-xs mb-3">Explore</p>
            <h2 className="font-serif text-4xl md:text-5xl text-foreground">Our Menu</h2>
          </motion.div>

          {loading ? (
            <div className="flex justify-center items-center h-48 text-muted-foreground text-sm">Loading menu…</div>
          ) : categories.length === 0 ? (
            <div className="flex justify-center items-center h-48 text-muted-foreground text-sm">No menu items yet.</div>
          ) : (
            <>
              {/* Scrollable category tabs */}
              <div className="overflow-x-auto pb-2 mb-8" data-testid="menu-tabs">
                <div className="flex gap-2 w-max mx-auto px-1">
                  {categories.map((cat, idx) => (
                    <button
                      key={cat.id}
                      data-testid={`tab-${cat.name.toLowerCase().replace(/\s/g, "-")}`}
                      onClick={() => switchTab(idx)}
                      className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-sans font-semibold whitespace-nowrap border transition-all duration-200
                        ${activeTab === idx
                          ? "bg-primary text-white border-primary shadow-md shadow-primary/25"
                          : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-primary"
                        }`}
                    >
                      {cat.name}
                      <span className={`text-xs font-normal ${activeTab === idx ? "text-white/70" : "text-muted-foreground/60"}`}>
                        {cat.items.length}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Category name + description */}
              {category && (
                <div className="mb-6 px-1">
                  <h3 className="font-serif text-2xl text-foreground">{category.name}</h3>
                  {category.description && (
                    <p className="text-muted-foreground text-sm mt-1">{category.description}</p>
                  )}
                </div>
              )}

              {/* Grid */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeTab}-${page}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-3 md:gap-4"
                >
                  {visibleItems.map((item, idx) => (
                    <MenuCard
                      key={item.id}
                      item={item}
                      image={category.imagePath}
                      index={idx}
                      onImagePress={(src, alt) => setLightbox({ src, alt })}
                    />
                  ))}
                </motion.div>
              </AnimatePresence>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10" data-testid="pagination">
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      data-testid={`page-${i + 1}`}
                      onClick={() => setPage(i)}
                      className={`w-9 h-9 rounded-full text-sm font-bold font-sans transition-all duration-200 border
                        ${page === i
                          ? "bg-primary text-white border-primary shadow shadow-primary/20 scale-110"
                          : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-primary"
                        }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}

              {/* Count */}
              {category && (
                <p className="text-center text-xs text-muted-foreground/40 mt-4 font-sans">
                  {page * ITEMS_PER_PAGE + 1}–{Math.min((page + 1) * ITEMS_PER_PAGE, category.items.length)} of {category.items.length} items
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Section({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className={`py-24 px-6 md:px-12 max-w-6xl mx-auto ${className}`}
    >
      {children}
    </motion.section>
  );
}

function Home() {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, 200]);
  const opacity = useTransform(scrollY, [0, 500], [1, 0]);
  const { categories, loading } = useMenu();

  return (
    <div className="min-h-screen w-full bg-background selection:bg-primary selection:text-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex justify-between items-center bg-background/80 backdrop-blur-md border-b border-border/40">
        <div className="font-serif text-2xl font-bold text-foreground tracking-wide">Sushi Time</div>
        <nav className="hidden md:flex items-center gap-8">
          <a href="#menu" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Menu</a>
          <a href="#about" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">About</a>
          <a href="#visit" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Visit</a>
        </nav>
        <a
          href="https://wa.me/35799933688"
          target="_blank"
          rel="noopener noreferrer"
          data-testid="button-book-whatsapp"
        >
          <motion.div
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.97 }}
            className="relative flex items-center gap-2 bg-primary text-white font-sans font-bold text-sm rounded-full px-5 py-3 shadow-xl shadow-primary/40 cursor-pointer select-none"
          >
            {/* Pulse ring */}
            <span className="absolute inset-0 rounded-full animate-ping bg-primary opacity-20 pointer-events-none" />
            <SiWhatsapp className="text-xl shrink-0 text-green-300" />
            <span>Book Now</span>
            <span className="opacity-80 font-normal text-xs">+357 99933688</span>
          </motion.div>
        </a>
      </header>

      {/* Hero */}
      <div className="relative h-[100svh] w-full overflow-hidden bg-secondary">
        <motion.div style={{ y: y1 }} className="absolute inset-0 z-0">
          <img
            src="/hero-sushi.png"
            alt="Exquisite sushi on a dark slate"
            className="w-full h-full object-cover object-center opacity-60 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-secondary via-transparent to-transparent" />
        </motion.div>

        <motion.div
          style={{ opacity }}
          className="relative z-10 flex flex-col items-center justify-center h-full text-center px-6"
        >
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-primary font-sans font-medium tracking-[0.3em] uppercase mb-6 text-sm"
          >
            Authentic & Approachable
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="text-6xl md:text-8xl lg:text-9xl font-serif font-bold text-white mb-8 leading-tight tracking-tight drop-shadow-xl"
          >
            Sushi Time
          </motion.h1>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1 }}
          >
            <Button
              size="lg"
              className="rounded-full px-8 py-6 text-base shadow-2xl shadow-primary/30"
              onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })}
              data-testid="button-view-menu"
            >
              View Menu
            </Button>
          </motion.div>
        </motion.div>
      </div>

      {/* Intro */}
      <Section className="text-center max-w-4xl py-32">
        <h2 className="text-3xl md:text-5xl font-serif text-foreground leading-snug">
          A vibrant celebration of authentic Japanese craftsmanship.
          <br />
          <span className="text-muted-foreground italic">Warm, inviting, and alive with personality.</span>
        </h2>
      </Section>

      {/* Menu */}
      <MenuSection categories={categories} loading={loading} />

      {/* About */}
      <div id="about" className="bg-secondary text-secondary-foreground">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <div className="p-12 md:p-24 flex flex-col justify-center">
            <h2 className="text-4xl md:text-6xl font-serif mb-6 text-white">Step into Tokyo.</h2>
            <p className="text-lg md:text-xl text-secondary-foreground/80 leading-relaxed mb-8">
              We blend precise, refined culinary techniques with a lively dining atmosphere.
              Our space is designed to be your home away from home — deep navy walls, warm wood tones,
              and soft lighting that makes every meal feel special.
            </p>
            <div>
              <Button
                variant="outline"
                className="border-secondary-foreground/20 text-secondary-foreground hover:bg-white hover:text-secondary border rounded-full px-8"
                data-testid="button-read-story"
              >
                Read Our Story
              </Button>
            </div>
          </div>
          <div className="h-[50vh] lg:h-auto w-full relative">
            <img
              src="/restaurant-interior.png"
              alt="Sushi Time Restaurant Interior"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer id="visit" className="bg-background py-20 border-t border-border">
        <div className="max-w-6xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
          <div className="flex flex-col gap-4">
            <h3 className="font-serif text-3xl font-bold text-foreground">Sushi Time</h3>
            <p className="text-muted-foreground text-sm">Authentic & Approachable</p>
          </div>
          <div className="flex flex-col gap-4">
            <h4 className="font-bold text-foreground font-sans uppercase tracking-widest text-xs">Location</h4>
            <p className="text-muted-foreground text-sm leading-relaxed">
              123 Omakase Street<br />
              Culinary District, SF 94103
            </p>
          </div>
          <div className="flex flex-col gap-4">
            <h4 className="font-bold text-foreground font-sans uppercase tracking-widest text-xs">Hours</h4>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Mon–Thu: 5pm – 10pm<br />
              Fri–Sun: 12pm – 11pm
            </p>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-6 md:px-12 mt-20 pt-8 border-t border-border/50 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground/60">
          <p>© {new Date().getFullYear()} Sushi Time. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-primary transition-colors">Instagram</a>
            <a href="#" className="hover:text-primary transition-colors">Facebook</a>
            <a href="#" className="hover:text-primary transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/admin" component={AdminPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
