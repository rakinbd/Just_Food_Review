import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#252b50] bg-[#11162f] py-10 text-sm text-stone-300">
      <div className="container-page flex flex-wrap justify-between gap-6">
        <div className="flex items-center gap-4">
          <img src="/logo.png" alt="Just Food Review" className="h-20 w-auto" />
          <div>
            <p className="font-bold text-white">Honest reviews from real people.</p>
          </div>
        </div>
        <nav className="flex flex-wrap gap-5 text-stone-300">
          {[["/about", "About"], ["/contact", "Contact"], ["/explore", "Explore"], ["/add-restaurant", "For owners"]].map(([href, label]) => <Link key={href} href={href} className="hover:text-[#ff9a3d]">{label}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
