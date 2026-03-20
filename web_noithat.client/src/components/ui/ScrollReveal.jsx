import { useEffect, useRef, useState } from 'react';

export default function ScrollReveal({ 
  children, 
  variant = 'slide-up', 
  delay = 0, 
  duration = 0.5,
  className = '' 
}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect(); // Kích hoạt 1 lần duy nhất
        }
      },
      { rootMargin: '100px 0px', threshold: 0 }
    );

    if (ref.current) { observer.observe(ref.current); }
    return () => observer.disconnect();
  }, []);

  const getTransform = () => {
    switch (variant) {
      case 'slide-up': return 'translateY(30px)';
      case 'slide-right': return 'translateX(-30px)';
      case 'slide-left': return 'translateX(30px)';
      case 'zoom-in': return 'scale(0.95)';
      case 'fade': 
      default: return 'none';
    }
  };

  const safeDelay = delay > 1 ? 0 : delay;

  return (
    <div 
      ref={ref} 
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'none' : getTransform(),
        transition: `opacity ${duration}s ease-out ${safeDelay}s, transform ${duration}s ease-out ${safeDelay}s`,
      }}
    >
      {children}
    </div>
  );
}
