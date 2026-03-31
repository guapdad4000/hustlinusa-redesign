import React, { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, ShoppingCart, X, Plus, Minus } from 'lucide-react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import siteData from './data/site-data.json'

import PhysicsBackground from './components/PhysicsBackground'
import SplashBreakAnimation from './components/SplashBreakAnimation'
import FloatingEightBall from './components/FloatingEightBall'
import ChalkDust from './components/ChalkDust'
import { SoundProvider } from './components/SoundProvider'
import SoundToggle from './components/SoundToggle'
import BilliardParallax from './components/BilliardParallax'
import PoolStickScrollbar from './components/PoolStickScrollbar'

import hero1Image from './assets/generated-client-images/hero-1.webp'
import hero2Image from './assets/generated-client-images/hero-2.webp'
import jacketsCategoryImage from './assets/generated-client-images/jackets-category.webp'
import lifestyleCategoryImage from './assets/generated-client-images/lifestyle-category.webp'
import lifestyleHeroImage from './assets/generated-client-images/lifestyle-hero.webp'
import mensCategoryImage from './assets/generated-client-images/mens-category.webp'
import scullyHoodie1Image from './assets/generated-client-images/scully-hoodie-1.webp'
import scullyHoodie2Image from './assets/generated-client-images/scully-hoodie-2.webp'
import scullyShirt1Image from './assets/generated-client-images/scully-shirt-1.webp'
import scullyShirt2Image from './assets/generated-client-images/scully-shirt-2.webp'
import shirtsHeroImage from './assets/generated-client-images/shirts-hero.webp'
import womensCategoryImage from './assets/generated-client-images/womens-category.webp'
import womensHeroImage from './assets/generated-client-images/womens-hero.webp'
import workShirt1Image from './assets/generated-client-images/work-shirt-1.webp'
import workShirt2Image from './assets/generated-client-images/work-shirt-2.webp'
import workShirt3Image from './assets/generated-client-images/work-shirt-3.webp'
import logoWhiteImage from './assets/generated-client-images/logo-white.png'
import splashVideo from './assets/generated-client-images/splash.mp4'

gsap.registerPlugin(ScrollTrigger)

const BRAND = siteData.brand

const NAV_CATEGORIES = [
  { label: 'Shop', href: '#shop' },
  { label: 'Departments', href: '#departments' },
  { label: 'Story', href: '#story' },
  { label: 'Support', href: '#support' },
]

const HERO_SLIDES = [
  { image: hero2Image, kicker: 'Pool hall mood', title: 'Break the rules. Run the table.' },
  { image: scullyHoodie1Image, kicker: 'Hats + hoodies', title: 'Logo-driven fits built for nightlife and streetwear.' }
]

const FALLBACK_IMAGES = [
  hero1Image, hero2Image, jacketsCategoryImage, lifestyleHeroImage,
  mensCategoryImage, scullyHoodie1Image, scullyShirt1Image, shirtsHeroImage,
  womensHeroImage, workShirt1Image
]

const PRODUCTS = (siteData.all_products || siteData.featured).map((product, index) => {
  // If no main image from scraped data, pick a fallback
  const imgUrl = product.image && product.image.trim() !== '' ? product.image : FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
  // Parse price correctly
  let priceNum = 0;
  if (typeof product.price === 'string') {
    priceNum = Number(product.price.replace(/[^0-9.]/g, ''));
  } else if (typeof product.price === 'number') {
    priceNum = product.price;
  }
  return {
    id: product.code || index.toString(),
    name: product.title || product.name,
    category: product.category || 'Collection',
    price: priceNum,
    image: imgUrl,
    url: product.url,
    badge: product.badge,
    description: product.description,
  }
})

const COLLECTION_IMAGE_MAP = {
  "Men's": mensCategoryImage,
  "Women's": womensCategoryImage,
  Hats: scullyHoodie1Image,
  Jackets: jacketsCategoryImage,
  Accessories: scullyShirt1Image,
  'New Arrivals': scullyShirt2Image,
}
const COLLECTIONS = siteData.collections.map((collection) => ({
  ...collection,
  image: COLLECTION_IMAGE_MAP[collection.name] || lifestyleCategoryImage,
}))

const BRAND_PILLARS = [
  'Bold logo-driven streetwear with a strong point of view.',
  'Headwear, hoodies, outerwear, and graphic staples that are easy to shop.',
  'Direct phone support for customers who want a more personal buying experience.',
]

const DEPARTMENT_SPOTLIGHT = [
  { name: "Men's", url: 'https://www.hustlinusa.com/SearchResults.asp?Cat=20', image: mensCategoryImage, subcategories: ['T-Shirts', 'Polos', 'Outerwear'] },
  { name: "Women's", url: 'https://www.hustlinusa.com/SearchResults.asp?Cat=21', image: womensCategoryImage, subcategories: ['T-Shirts', 'Tanks', 'Intimates'] },
  { name: 'Jackets', url: 'https://www.hustlinusa.com/SearchResults.asp?Cat=115', image: jacketsCategoryImage, subcategories: ['Denim', 'Windbreakers', 'Workwear'] },
  { name: 'Lifestyle', url: 'https://www.hustlinusa.com/default.asp', image: lifestyleCategoryImage, subcategories: ['Hats', 'Accessories', 'Kids'] },
]

const SUPPORT_PILLARS = [
  { title: 'Order support', points: ['Order status', 'Shipment tracking', 'Missing item help'] },
  { title: 'Account + returns', points: ['Account creation', 'Update account info', 'Return guidance'] },
  { title: 'Global shipping', points: ['Country availability', 'Payment choices', 'Shipping charges'] },
]

const GlowOrb = ({ className = '' }) => (
  <motion.div
    aria-hidden="true"
    animate={{ scale: [1, 1.2, 0.9, 1], opacity: [0.15, 0.3, 0.15, 0.15] }}
    transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
    className={`absolute rounded-full blur-[80px] pointer-events-none ${className}`}
  />
)

const Navbar = ({ cartCount, setCartOpen }) => {
  const [isScrolled, setIsScrolled] = useState(false)
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50)
    handleScroll()
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ${
        isScrolled ? 'bg-neutral-950/80 backdrop-blur-2xl border-b border-white/5 py-3' : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 flex items-center justify-between">
        <a href="#top" className="relative z-50 flex items-center group">
          <img src={logoWhiteImage} alt="Hustlin USA" className="h-8 md:h-10 w-auto object-contain transition-transform duration-500 group-hover:scale-105" />
        </a>

        <div className="hidden md:flex items-center gap-10">
          {NAV_CATEGORIES.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-400 hover:text-white transition-colors relative after:absolute after:-bottom-2 after:left-0 after:h-[1px] after:w-0 after:bg-white after:transition-all hover:after:w-full"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-6">
          <a href="#shop" className="hidden lg:flex group relative px-6 py-2.5 bg-white text-black font-semibold uppercase tracking-[0.2em] text-[10px] items-center justify-center overflow-hidden">
            <span className="relative z-10 flex items-center">Explore Collection <ArrowRight size={12} className="ml-2 group-hover:translate-x-1 transition-transform" /></span>
            <div className="absolute inset-0 bg-red-600 transform scale-x-0 origin-left transition-transform duration-500 group-hover:scale-x-100" />
            <span className="absolute z-10 flex items-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-500">Explore Collection <ArrowRight size={12} className="ml-2 translate-x-1" /></span>
          </a>
          <a href={`tel:${BRAND.phone}`} className="hidden lg:flex relative px-6 py-2.5 border border-white/20 text-white font-semibold uppercase tracking-[0.2em] text-[10px] items-center justify-center hover:bg-white/5 transition-colors">
            Order by Phone
          </a>
          <button
            onClick={() => setCartOpen(true)}
            className="group relative z-50 flex items-center gap-3 text-white transition-opacity hover:opacity-70 ml-2"
          >
            <span className="text-[10px] font-medium uppercase tracking-[0.2em]">Cart [{cartCount}]</span>
          </button>
        </div>
      </div>
    </motion.nav>
  )
}

const SplashPage = ({ onComplete }) => {
  useEffect(() => {
    const t = setTimeout(onComplete, 4500)
    return () => clearTimeout(t)
  }, [onComplete])

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: 'easeInOut' }}
      className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center overflow-hidden"
    >
      <video 
        className="absolute inset-0 h-full w-full object-cover mix-blend-luminosity opacity-50" 
        src={splashVideo} 
        autoPlay 
        muted 
        playsInline 
        onEnded={onComplete}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-80" />
    </motion.div>
  )
}

const Hero = () => {
  const container = useRef()
  const textRef = useRef()
  const [viewport, setViewport] = useState({ width: 1440, height: 900 })

  useEffect(() => {
    const updateViewport = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight })
    }
    updateViewport()
    window.addEventListener('resize', updateViewport)
    return () => window.removeEventListener('resize', updateViewport)
  }, [])

  const rackBalls = useMemo(() => {
    const balls = []
    const rows = 5
    let ballNum = 1
    const colors = [
      'bg-yellow-500', 'bg-blue-600', 'bg-red-600', 'bg-purple-600', 'bg-orange-500',
      'bg-green-600', 'bg-red-800', 'bg-black', 'bg-yellow-500', 'bg-blue-600',
      'bg-red-600', 'bg-purple-600', 'bg-orange-500', 'bg-green-600', 'bg-red-800',
    ]

    for (let i = 0; i < rows; i += 1) {
      for (let j = 0; j <= i; j += 1) {
        balls.push({
          id: ballNum,
          color: colors[ballNum - 1],
          row: i,
          col: j,
          explodeX: (Math.random() - 0.5) * viewport.width * 1.5,
          explodeY: (Math.random() - 0.5) * viewport.height * 1.5 + viewport.height * 0.2,
          rotate: Math.random() * 1080 - 540,
          scale: Math.random() * 0.5 + 0.8,
          delay: 0.9 + Math.random() * 0.22,
        })
        ballNum += 1
      }
    }
    return balls
  }, [viewport.width, viewport.height])

  useGSAP(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
    
    tl.fromTo('.hero-title-line', 
      { yPercent: 120, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 1.5, stagger: 0.15, delay: 0.5 }
    )
    .fromTo('.hero-subtitle', 
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 1 }, 
      "-=1"
    )
    .fromTo('.hero-cta', 
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 1, stagger: 0.1 },
      "-=0.8"
    )

    gsap.to('.hero-bg', {
      yPercent: 30,
      ease: 'none',
      scrollTrigger: {
        trigger: container.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    })
  }, { scope: container })

  return (
    <div ref={container} id="top" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black">
      <GlowOrb className="left-[10%] top-[20%] h-96 w-96 bg-red-900/20" />
      <GlowOrb className="right-[10%] bottom-[10%] h-[500px] w-[500px] bg-red-600/10" />
      <FloatingEightBall />
      
      <div className="absolute inset-0 hero-bg scale-110 origin-bottom">
        <img className="absolute inset-0 h-full w-full object-cover opacity-60" src={hero1Image} alt="Hero Background" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black/90" />
      </div>

      <div className="absolute inset-0 pointer-events-none z-0 flex items-center justify-center">
        <div className="relative top-[-92px] left-2 sm:left-0">
          {rackBalls.map((ball) => (
            <motion.div
              key={ball.id}
              initial={{
                x: (ball.col - ball.row / 2) * 52,
                y: ball.row * 45,
                rotate: 0,
                scale: 1,
                opacity: 0.95,
              }}
              animate={{
                x: ball.explodeX,
                y: ball.explodeY,
                rotate: ball.rotate,
                scale: ball.scale,
                opacity: 0,
              }}
              transition={{
                delay: ball.delay,
                duration: 2.1,
                ease: 'easeOut',
              }}
              className={`absolute w-10 h-10 sm:w-14 sm:h-14 rounded-full shadow-[inset_-5px_-5px_15px_rgba(0,0,0,0.6),3px_3px_10px_rgba(0,0,0,0.5)] flex items-center justify-center font-bold text-black text-xs sm:text-sm ${ball.color}`}
            >
              <div className="bg-white w-5 h-5 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shadow-inner">
                {ball.id}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ y: viewport.height * 0.4, x: 0, scale: 1 }}
          animate={{
            y: [viewport.height * 0.4, -viewport.height * 0.4, -viewport.height * 0.8],
            x: [0, 0, viewport.width * 0.3],
            scale: [1, 1.04, 0.96],
          }}
          transition={{
            duration: 2.15,
            times: [0, 0.34, 1],
            ease: ['easeIn', 'easeOut', 'easeOut'],
            delay: 0.45,
          }}
          className="absolute w-12 h-12 sm:w-16 sm:h-16 bg-white rounded-full shadow-[inset_-5px_-5px_15px_rgba(0,0,0,0.3),0_10px_20px_rgba(0,0,0,0.5)]"
        >
          <div className="absolute top-2 left-2 w-3 h-3 bg-white rounded-full opacity-80 blur-[1px]" />
        </motion.div>
      </div>

      <div ref={textRef} className="relative z-10 w-full max-w-[1600px] mx-auto px-6 md:px-12 flex flex-col items-center text-center mt-20">
        <div className="overflow-hidden py-4 w-full flex justify-center max-w-lg md:max-w-2xl lg:max-w-4xl">
          <img src={logoWhiteImage} alt="Hustlin USA" className="hero-title-line w-full h-auto object-contain drop-shadow-2xl brightness-200 contrast-125" />
        </div>

      </div>

      <div className="absolute inset-x-0 bottom-8 md:bottom-12 z-20 pointer-events-none">
        <NeonMarquee />
      </div>
    </div>
  )
}

const DepartmentsGrid = () => {
  return (
    <section className="bg-black py-4 px-4 md:px-8 border-t border-white/5">
      <div className="max-w-[1600px] mx-auto">
        <div className="flex justify-between items-end mb-10">
            <h2 className="text-sm font-medium text-neutral-500 uppercase tracking-[0.3em] pl-2 md:pl-4">Shop By Department</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 h-auto lg:h-[70vh]">
          {DEPARTMENT_SPOTLIGHT.map((dept, idx) => (
            <a
              href={dept.url}
              key={dept.name}
              className="group relative block w-full h-[50vh] lg:h-full overflow-hidden transition-all duration-700 hover:z-10 bg-neutral-900"
            >
              <motion.div 
                 initial={{ scale: 1.15, opacity: 0 }}
                 whileInView={{ scale: 1, opacity: 1 }}
                 viewport={{ once: true, margin: "0px 0px -100px 0px" }}
                 transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: idx * 0.1 }}
                 className="absolute inset-0 w-full h-full"
              >
                <img
                  src={dept.image}
                  alt={dept.name}
                  className="w-full h-full object-cover origin-center transition-transform duration-1000 ease-[0.16,1,0.3,1] group-hover:scale-110 opacity-70 group-hover:opacity-100 mix-blend-luminosity group-hover:mix-blend-normal"
                />
              </motion.div>
              
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none transition-opacity duration-700 group-hover:opacity-60" />

              <div className="absolute inset-x-0 bottom-0 p-8 flex flex-col items-center text-center transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 ease-[0.16,1,0.3,1]">
                <h3 className="text-3xl md:text-3xl lg:text-4xl font-black uppercase tracking-[0.15em] text-white drop-shadow-2xl mb-3">
                  {dept.name}
                </h3>
                <p className="text-[10px] text-white font-bold uppercase tracking-[0.3em] opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 flex items-center gap-2">
                  Explore <ArrowRight size={12} className="transform translate-x-0 group-hover:translate-x-1 transition-transform" />
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

const ProductSection = ({ addToCart }) => {
  const [activeCategory, setActiveCategory] = useState("Men's")
  const categories = useMemo(() => ['New', "Men's", "Women's", 'Hats', 'Jackets', 'Accessories'], [])
  
  // Filter products by category, prioritizing the matched term, limit to 8 for crisp layout
  const filteredProducts = useMemo(() => {
    let list = PRODUCTS;
    if (activeCategory === 'New') {
      list = list.filter(p => p.badge === 'New');
      if (list.length < 4) list = PRODUCTS.slice(0, 8); // fallback
    } else {
      list = PRODUCTS.filter(p => p.category && p.category.includes(activeCategory));
      if (list.length === 0) list = PRODUCTS.slice(0, 8); // fallback if empty
    }
    return list.slice(0, 12);
  }, [activeCategory])

  return (
    <div className="py-32 bg-black" id="shop">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
          <div>
            <h2 className="text-sm font-medium text-neutral-500 uppercase tracking-[0.3em] mb-4">Latest Drops</h2>
            <div className="flex gap-4 sm:gap-8 flex-wrap">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`text-2xl md:text-5xl font-bold uppercase tracking-tighter transition-colors duration-500 ${
                    activeCategory === cat ? 'text-white' : 'text-neutral-800 hover:text-neutral-500'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-neutral-900 border border-neutral-900">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} addToCart={addToCart} />
            ))}
          </AnimatePresence>
        </motion.div>
        
        <div className="mt-16 text-center">
            <button className="text-xs uppercase tracking-[0.2em] font-medium text-neutral-400 hover:text-white transition-colors relative after:absolute after:-bottom-2 after:left-0 after:h-[1px] after:w-0 after:bg-white after:transition-all hover:after:w-full">
              View All Products
            </button>
        </div>
      </div>
    </div>
  )
}

const ProductCard = React.forwardRef(({ product, addToCart }, ref) => {
  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="group relative bg-black aspect-[3/4] overflow-hidden flex flex-col"
    >
      <div className="absolute inset-0 bg-neutral-900/50 z-0" />
      <img
        src={product.image}
        alt={product.name}
        className="absolute inset-0 w-full h-full object-cover object-center opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-[0.16,1,0.3,1] mix-blend-screen"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
      
      {product.badge && (
        <div className="absolute top-4 left-4 z-10 px-3 py-1 bg-white text-black text-[9px] font-bold uppercase tracking-[0.2em]">
          {product.badge}
        </div>
      )}

      <div className="relative z-10 mt-auto p-6 transform translate-y-8 group-hover:translate-y-0 transition-transform duration-500 ease-[0.16,1,0.3,1]">
        <div className="flex justify-between items-end gap-4 mb-4">
          <div>
            <p className="text-[9px] text-red-500 font-bold uppercase tracking-[0.2em] mb-2">{product.category}</p>
            <h3 className="text-sm text-white font-medium uppercase tracking-widest line-clamp-2 leading-snug">{product.name}</h3>
          </div>
          <p className="text-sm font-light text-white">${product.price.toFixed(2)}</p>
        </div>
        
        <button
          onClick={() => addToCart(product)}
          className="w-full py-3 border border-white/20 text-xs font-medium uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-colors duration-300 opacity-0 group-hover:opacity-100"
        >
          Add to Cart
        </button>
      </div>
    </motion.div>
  )
})

const DepartmentHoverList = () => {
  const container = useRef();
  
  return (
    <div ref={container} className="py-32 bg-neutral-950 text-white relative" id="departments">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <p className="text-sm font-medium text-neutral-500 uppercase tracking-[0.3em] mb-12">Departments</p>
        
        <div className="flex flex-col border-t border-white/10">
          {DEPARTMENT_SPOTLIGHT.map((dept, i) => (
            <DepartmentListItem key={dept.name} dept={dept} index={i} />
          ))}
        </div>
      </div>
    </div>
  )
}

const DepartmentListItem = ({ dept, index }) => {
  const [isHovered, setIsHovered] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);
  };

  return (
    <div 
      className="relative border-b border-white/10 py-12 md:py-16 flex flex-col md:flex-row md:items-center justify-between group cursor-crosshair"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseMove={handleMouseMove}
    >
      <div className="flex items-center gap-8 md:gap-20 relative z-10 pointer-events-none">
        <span className="text-sm font-light text-neutral-500 w-8">0{index + 1}</span>
        <h3 className="text-4xl md:text-7xl font-bold uppercase tracking-tighter text-white/50 group-hover:text-white transition-colors duration-500">
          {dept.name}
        </h3>
      </div>
      
      <div className="mt-8 md:mt-0 flex gap-4 relative z-10 pointer-events-none">
        {dept.subcategories.map(sub => (
          <span key={sub} className="text-xs uppercase tracking-[0.1em] text-neutral-400 border border-neutral-700 rounded-full px-4 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 group-hover:border-white/30">
            {sub}
          </span>
        ))}
      </div>

      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            style={{ x, y, translateX: '-50%', translateY: '-50%' }}
            className="absolute top-0 left-0 w-64 h-80 pointer-events-none z-0 overflow-hidden mix-blend-luminosity grayscale contrast-125"
          >
            <img src={dept.image} alt={dept.name} className="w-full h-full object-cover" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const StoryPinSection = () => {
  const container = useRef()
  const pinText = useRef()
  const scrollWrapper = useRef()

  useGSAP(() => {
    // Pin logic: We pin the left text while the right side scrolls through images
    const mm = gsap.matchMedia();
    
    mm.add("(min-width: 1024px)", () => {
      ScrollTrigger.create({
        trigger: container.current,
        start: "top top",
        end: "bottom bottom",
        pin: pinText.current,
        pinSpacing: false
      });
    });
  }, { scope: container })

  return (
    <div ref={container} className="bg-black text-white relative grid lg:grid-cols-2 items-start" id="story">
      <div ref={pinText} className="lg:h-screen flex flex-col justify-center p-6 md:p-12 lg:p-24 border-b lg:border-b-0 lg:border-r border-white/10 z-10 bg-black">
        <p className="text-sm font-medium text-red-500 uppercase tracking-[0.3em] mb-8">The Legacy</p>
        <h2 className="text-3xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter leading-[0.9] mb-8">
          Built from<br/>Hustle Culture
        </h2>
        <div className="space-y-6 text-neutral-400 text-sm md:text-base leading-relaxed max-w-md font-light">
          {BRAND.about.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </div>
      
      <div ref={scrollWrapper} className="flex flex-col pt-[100px] pb-[100px] px-6 lg:px-24 gap-24 relative overflow-hidden">
        {BRAND_PILLARS.map((point, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            key={idx} 
            className="flex flex-col gap-6"
          >
            <span className="text-red-500 font-bold font-mono text-xl">0{idx + 1}</span>
            <p className="text-2xl md:text-4xl font-medium uppercase tracking-tight leading-tight">{point}</p>
            <div className="w-full h-[50vh] bg-neutral-900 overflow-hidden relative group">
              <img src={idx === 0 ? hero1Image : idx === 1 ? hero2Image : lifestyleHeroImage} alt="Lifestyle" className="w-full h-full object-cover grayscale opacity-70 group-hover:opacity-100 group-hover:scale-105 transition-all duration-1000" />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

const NEON_STYLES = [
  {
    fontClass: 'font-serif italic text-red-500',
    shadow: '0 0 5px #fff, 0 0 10px #fff, 0 0 20px #dc2626, 0 0 40px #dc2626, 0 0 80px #dc2626',
    duration: 2,
    times: [0, 0.1, 0.2, 0.25, 0.3, 0.4, 1]
  },
  {
    fontClass: 'font-sans font-thin tracking-[0.3em] text-cyan-400',
    shadow: '0 0 5px #fff, 0 0 10px #fff, 0 0 20px #22d3ee, 0 0 40px #22d3ee, 0 0 80px #22d3ee',
    duration: 3.5,
    times: [0, 0.4, 0.45, 0.5, 0.6, 0.9, 1]
  },
  {
    fontClass: 'font-mono font-bold text-green-500',
    shadow: '0 0 5px #fff, 0 0 10px #fff, 0 0 20px #22c55e, 0 0 40px #22c55e, 0 0 80px #22c55e',
    duration: 4.2,
    times: [0, 0.15, 0.2, 0.8, 0.85, 0.9, 1]
  },
  {
    fontClass: 'font-display font-black tracking-tighter text-yellow-500',
    shadow: '0 0 5px #fff, 0 0 10px #fff, 0 0 20px #eab308, 0 0 40px #eab308, 0 0 80px #eab308',
    duration: 1.8,
    times: [0, 0.05, 0.1, 0.2, 0.25, 0.3, 1]
  },
  {
    fontClass: 'font-semibold text-pink-500',
    shadow: '0 0 5px #fff, 0 0 10px #fff, 0 0 20px #ec4899, 0 0 40px #ec4899, 0 0 80px #ec4899',
    duration: 5,
    times: [0, 0.5, 0.55, 0.6, 0.95, 0.98, 1]
  }
];

const NeonMarquee = () => {
  return (
    <div className="overflow-hidden flex relative z-20 w-full pointer-events-none opacity-90">
      
      <motion.div 
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 40, ease: "linear", repeat: Infinity }}
        className="flex items-center gap-16 md:gap-24 w-max"
      >
        {/* We repeat the array twice to ensure smooth scrolling */}
        {[...Array(4)].map((_, groupIdx) => (
          <React.Fragment key={groupIdx}>
            {NEON_STYLES.map((styleObj, i) => (
              <React.Fragment key={`${groupIdx}-${i}`}>
                <motion.span
                  animate={{ opacity: [1, 0.3, 1, 0.8, 0.1, 1, 1] }}
                  transition={{ 
                    duration: styleObj.duration, 
                    times: styleObj.times,
                    repeat: Infinity,
                    repeatType: "loop",
                    ease: "linear",
                  }}
                  className={`whitespace-nowrap ${styleObj.fontClass} text-2xl md:text-5xl uppercase`}
                  style={{ textShadow: styleObj.shadow }}
                >
                  {BRAND.tagline}
                </motion.span>
                <div className="w-2 h-2 md:w-4 md:h-4 rounded-full bg-neutral-800 shadow-[inset_0_2px_4px_rgba(0,0,0,0.8),0_0_2px_rgba(255,255,255,0.1)] border border-neutral-700/50" />
              </React.Fragment>
            ))}
          </React.Fragment>
        ))}
      </motion.div>
    </div>
  )
}

const AccordionCollections = () => {
  const [expanded, setExpanded] = useState(0)

  return (
    <div className="py-32 bg-neutral-950 px-6 md:px-12 flex flex-col md:flex-row gap-4 h-[80vh] min-h-[600px]">
      {COLLECTIONS.slice(0, 4).map((col, i) => {
        const isActive = expanded === i;
        return (
          <motion.div
            key={col.name}
            layout
            onClick={() => setExpanded(i)}
            initial={false}
            animate={{ flex: isActive ? 4 : 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className={`relative overflow-hidden cursor-pointer rounded-sm group flex flex-col justify-end bg-neutral-900 border border-white/5 ${isActive ? 'p-8' : 'p-4 items-center'}`}
          >
            <img src={col.image} alt={col.name} className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-80 transition-opacity duration-700 mix-blend-luminosity" />
            <div className={`absolute inset-0 bg-gradient-to-t ${isActive ? 'from-black via-black/40' : 'from-black/80 via-black/80'} to-transparent transition-colors duration-700`} />
            
            <div className="relative z-10 pointer-events-none w-full">
               {isActive ? (
                 <motion.div
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.5, delay: 0.2 }}
                 >
                   <p className="text-red-500 font-bold uppercase tracking-[0.2em] text-xs mb-2">Collection</p>
                   <h3 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-white mb-4">{col.name}</h3>
                   <p className="text-neutral-400 text-sm max-w-sm leading-relaxed">{col.description}</p>
                 </motion.div>
               ) : (
                 <h3 className="text-white font-bold uppercase tracking-[0.2em] text-sm transform -rotate-90 origin-bottom-left whitespace-nowrap absolute bottom-8 left-1/2 -translate-x-1/2 group-hover:text-red-500 transition-colors">
                   {col.name}
                 </h3>
               )}
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

const SupportSection = () => {
  return (
    <div className="py-32 bg-black border-t border-white/10" id="support">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 grid lg:grid-cols-[1fr_2fr] gap-16">
        <div>
          <h2 className="text-3xl font-black uppercase tracking-tighter mb-6">Client<br/>Services</h2>
          <p className="text-neutral-400 text-sm leading-relaxed mb-8 max-w-xs">
            Direct ordering support, shipping guidance, and essential brand policies.
          </p>
          <a href={`tel:${BRAND.phone}`} className="inline-flex items-center gap-4 text-xs font-bold uppercase tracking-[0.2em] hover:text-red-500 transition-colors">
            Call {BRAND.phone} <ArrowRight size={14} />
          </a>
        </div>
        
        <div className="grid sm:grid-cols-2 gap-x-12 gap-y-16">
          {SUPPORT_PILLARS.map((pillar) => (
            <div key={pillar.title} className="group">
              <h3 className="text-white font-bold uppercase tracking-[0.1em] text-sm mb-6 border-b border-white/10 pb-4 group-hover:border-red-500 transition-colors flex justify-between items-center">
                {pillar.title}
                <Plus size={14} className="text-neutral-600 group-hover:text-red-500 transition-colors" />
              </h3>
              <ul className="space-y-4">
                {pillar.points.map((pt) => (
                  <li key={pt} className="text-neutral-500 text-xs uppercase tracking-wider hover:text-white transition-colors cursor-pointer">{pt}</li>
                ))}
              </ul>
            </div>
          ))}
          
          <div className="group">
             <h3 className="text-white font-bold uppercase tracking-[0.1em] text-sm mb-6 border-b border-white/10 pb-4 group-hover:border-red-500 transition-colors flex justify-between items-center">
                Company Info
                <Plus size={14} className="text-neutral-600 group-hover:text-red-500 transition-colors" />
              </h3>
              <ul className="space-y-4">
                <li><a href="https://www.hustlinusa.com/affiliate_info.asp" className="text-neutral-500 text-xs uppercase tracking-wider hover:text-white transition-colors">Affiliate Program</a></li>
                <li><a href="https://www.hustlinusa.com/Terms_privacy.asp" className="text-neutral-500 text-xs uppercase tracking-wider hover:text-white transition-colors">Privacy & Terms</a></li>
              </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

const CartDrawer = ({ cartOpen, setCartOpen, cartItems, removeFromCart, cartTotal }) => (
  <AnimatePresence>
    {cartOpen && (
      <div className="fixed inset-0 z-[100] overflow-hidden flex justify-end">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 bg-black/40 backdrop-blur-md"
          onClick={() => setCartOpen(false)}
        />
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="relative w-full max-w-md bg-black h-full shadow-2xl flex flex-col border-l border-white/10"
        >
          <div className="flex items-center justify-between px-6 py-6 border-b border-white/10">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em]">Cart [{cartItems.length}]</h2>
            <button onClick={() => setCartOpen(false)} className="text-neutral-500 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-8">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-neutral-600">
                <ShoppingCart size={48} className="mb-4 opacity-50" />
                <p className="text-xs uppercase tracking-[0.2em]">Your cart is empty</p>
              </div>
            ) : (
              <ul className="space-y-8">
                {cartItems.map((item) => (
                  <li key={item.id} className="flex gap-4">
                    <div className="w-20 h-24 bg-neutral-900 overflow-hidden">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 flex flex-col">
                      <div className="flex justify-between gap-4">
                        <h3 className="text-xs uppercase tracking-widest font-medium text-white">{item.name}</h3>
                        <p className="text-xs font-bold">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                      <p className="text-[10px] text-neutral-500 uppercase tracking-widest mt-1">{item.category}</p>
                      <div className="mt-auto flex justify-between items-end">
                        <p className="text-[10px] text-neutral-500 uppercase tracking-widest">Qty {item.quantity}</p>
                        <button onClick={() => removeFromCart(item.id)} className="text-[10px] text-red-500 uppercase tracking-widest hover:text-white transition-colors">Remove</button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {cartItems.length > 0 && (
            <div className="p-6 border-t border-white/10 bg-neutral-950">
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs uppercase tracking-[0.2em] font-medium">Subtotal</span>
                <span className="text-lg font-bold">${cartTotal.toFixed(2)}</span>
              </div>
              <button className="w-full py-4 bg-white text-black text-xs font-bold uppercase tracking-[0.2em] hover:bg-neutral-200 transition-colors">
                Checkout
              </button>
            </div>
          )}
        </motion.div>
      </div>
    )}
  </AnimatePresence>
)

const Footer = () => (
  <footer className="bg-neutral-950 pt-32 pb-12 relative overflow-hidden border-t border-white/10" id="contact">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,_rgba(255,255,255,0.03)_0%,_transparent_100%)] pointer-events-none" />
    <div className="max-w-[1600px] mx-auto px-6 md:px-12 relative z-10 flex flex-col md:flex-row justify-between items-end gap-12">
      <div>
        <img src={logoWhiteImage} alt="Hustlin USA" className="h-8 md:h-12 w-auto mb-8" />
        <div className="flex gap-6 mb-8">
           {['Instagram', 'Twitter', 'Facebook'].map(s => (
              <a key={s} href="#" className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 hover:text-white transition-colors">{s}</a>
           ))}
        </div>
        <p className="text-[10px] text-neutral-600 uppercase tracking-widest">
          &copy; {new Date().getFullYear()} Hustlin USA Clothing Company LLC.
        </p>
      </div>
      
      <div className="text-right">
        <h2 className="text-5xl md:text-8xl font-black uppercase tracking-tighter text-white/5 whitespace-nowrap hidden md:block select-none">
          Hustlin
        </h2>
        <p className="text-[10px] text-neutral-600 uppercase tracking-widest mt-4">
          And It Don't Stop.
        </p>
      </div>
    </div>
  </footer>
)

export default function App() {
  const [cartOpen, setCartOpen] = useState(false)
  const [cartItems, setCartItems] = useState([])
  const [showSplash, setShowSplash] = useState(true)

  const addToCart = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
      }
      return [...prev, { ...product, quantity: 1 }]
    })
    setCartOpen(true)
  }

  const removeFromCart = (id) => setCartItems((prev) => prev.filter((item) => item.id !== id))
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <SoundProvider>
      <div className="min-h-screen bg-black text-neutral-100 font-sans selection:bg-red-600 selection:text-white">
        <PhysicsBackground />
        <BilliardParallax />
        <ChalkDust />
        <SoundToggle />
        <PoolStickScrollbar />

        <AnimatePresence>
          {showSplash && <SplashBreakAnimation onComplete={() => setShowSplash(false)} />}
        </AnimatePresence>

        <Navbar cartCount={cartCount} setCartOpen={setCartOpen} />
      <CartDrawer cartOpen={cartOpen} setCartOpen={setCartOpen} cartItems={cartItems} removeFromCart={removeFromCart} cartTotal={cartTotal} />
      
      <main>
        <Hero />
        <DepartmentsGrid />
        <ProductSection addToCart={addToCart} />
        <StoryPinSection />
        <DepartmentHoverList />
        <AccordionCollections />
        <SupportSection />
      </main>
      
      <Footer />
      </div>
    </SoundProvider>
  )
}
