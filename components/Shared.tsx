import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { money, type Hotel } from "@/lib/stays";

interface BrandProps {
  name: string;
}
export function Brand({ name }: BrandProps) {
  return (
    <Link href="/" aria-label={name + " home"} className="brand">
      <Image src="/icon.svg" alt="" width={32} height={32} unoptimized />
      <i>{name.split(" ")[0]}</i> <span>{name.split(" ")[1]}</span>
    </Link>
  );
}
interface NavbarProps {
  brand: string;
}
export function Navbar({ brand }: NavbarProps) {
  return (
    <header className="site-header">
      <nav
        aria-label="Main navigation"
        className="wrap flex min-h-19 flex-wrap items-center justify-between gap-3 py-3"
      >
        <Brand name={brand} />
        <div className="flex flex-wrap items-center gap-4 sm:gap-8">
          <Link className="nav-link" href="/hotels">
            Hotels
          </Link>
          <Link className="nav-link" href="/destinations">
            Destinations
          </Link>
          <Link className="nav-link" href="/dashboard">
            My bookings
          </Link>
        </div>
      </nav>
    </header>
  );
}
interface FooterProps {
  brand: string;
}
export function Footer({ brand }: FooterProps) {
  return (
    <footer className="site-footer mt-16">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 py-7">
        <Brand name={brand} />
        <p className="small">Pakistan · A fictional hotel collection</p>
      </div>
    </footer>
  );
}
interface ActionProps {
  href: string;
  children: ReactNode;
}
export function Action({ href, children }: ActionProps) {
  return (
    <Link className="action" href={href}>
      {children}
      <span aria-hidden="true">↗</span>
    </Link>
  );
}
interface HeadingProps {
  label: string;
  title: string;
  description?: string;
}
export function Heading({ label, title, description }: HeadingProps) {
  return (
    <div className="heading">
      <p className="eyebrow">{label}</p>
      <h1>{title}</h1>
      {description && <p className="lead">{description}</p>}
    </div>
  );
}
interface BackProps {
  href: string;
  children: ReactNode;
}
export function Back({ href, children }: BackProps) {
  return (
    <Link className="back" href={href}>
      ← {children}
    </Link>
  );
}
interface PhotoProps {
  src: string;
  alt: string;
  priority?: boolean;
}
export function StayPhoto({ src, alt, priority = false }: PhotoProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={1500}
      height={1000}
      sizes="(max-width: 740px) 92vw, (max-width: 1000px) 60vw, 800px"
      priority={priority}
      className="block h-full w-full object-cover"
    />
  );
}
interface CardProps {
  hotel: Hotel;
  showStyle?: boolean;
}
export function HotelCard({ hotel, showStyle = false }: CardProps) {
  return (
    <Link
      href={"/hotels/" + hotel.id}
      className="card hotel-card"
      data-city={hotel.city}
    >
      <div className="aspect-[1.78] overflow-hidden">
        <StayPhoto
          src={hotel.image}
          alt={"Exterior or courtyard representing " + hotel.name}
        />
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between">
          <p className="eyebrow">{hotel.city}</p>
          <span aria-hidden="true" className="card-arrow">
            ↗
          </span>
        </div>
        <h3 className="card-title">{hotel.name}</h3>
        {showStyle && <p className="small">{hotel.style}</p>}
        {hotel.rooms[0] && <p className="mt-2">
          From <strong>{money(hotel.rooms[0].rate)}</strong> / night
        </p>}
      </div>
    </Link>
  );
}
