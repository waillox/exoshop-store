import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
}

export const SEO = ({ 
  title, 
  description = "ExoShop - Premium Tech & Electronics in Morocco. Fast shipping, best prices, and cash on delivery.",
  keywords = "electronics, smartphones, laptops, morocco, shopping, tech",
  image = "https://picsum.photos/seed/exoshop/1200/630",
  url = "https://exoshop.ma",
  type = "website"
}: SEOProps) => {
  const fullTitle = title ? `${title} | ExoShop` : "ExoShop | Premium Tech & Electronics Morocco";

  useEffect(() => {
    // Update title
    document.title = fullTitle;

    // Update meta tags
    const updateMetaTag = (name: string, content: string, attr: 'name' | 'property' = 'name') => {
      let element = document.querySelector(`meta[${attr}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    updateMetaTag('description', description);
    updateMetaTag('keywords', keywords);
    
    // Open Graph
    updateMetaTag('og:title', fullTitle, 'property');
    updateMetaTag('og:description', description, 'property');
    updateMetaTag('og:image', image, 'property');
    updateMetaTag('og:url', url, 'property');
    updateMetaTag('og:type', type, 'property');

    // Twitter
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', fullTitle);
    updateMetaTag('twitter:description', description);
    updateMetaTag('twitter:image', image);

  }, [fullTitle, description, keywords, image, url]);

  return null;
};
