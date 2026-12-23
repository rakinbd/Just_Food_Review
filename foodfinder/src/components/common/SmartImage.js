const transform = (src, width) => src.replace("/image/upload/", `/image/upload/f_auto,q_auto,c_limit,w_${width}/`);

/** Responsive, lazy image. Cloudinary URLs get resized variants; missing images get a neutral block. */
export default function SmartImage({ src, alt, className = "", sizes = "(max-width: 640px) 100vw, 400px", eager = false }) {
  if (!src) return <div role="img" aria-label={alt} className={`grid place-items-center bg-brand-soft font-display text-3xl text-brand/60 ${className}`}>{alt?.[0]}</div>;
  const cloudinary = src.includes("res.cloudinary.com");
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cloudinary ? transform(src, 800) : src}
      srcSet={cloudinary ? [400, 800, 1600].map((w) => `${transform(src, w)} ${w}w`).join(", ") : undefined}
      sizes={cloudinary ? sizes : undefined}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding={eager ? "sync" : "async"}
      className={`object-cover ${className}`}
    />
  );
}
