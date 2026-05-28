"use client";

import { useState } from "react";
import { PulseIcon, ListIcon, XIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { buttonVariants } from "../ui/button";
import LogoutButton from "./logout-button";

interface NavbarClientProps {
  initialSession: any;
}

export default function NavbarClient({ initialSession }: NavbarClientProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed top-4 left-1/2 z-20 w-full -translate-x-1/2 transform px-4">
      <div className="mx-auto flex max-w-5xl px-6 py-3 items-center justify-between bg-black/40 text-white backdrop-blur-md rounded-2xl border border-white/10 shadow-lg relative">
        {/* Logo and home link */}
        <div>
          <Link href="/">
            <h2 className="flex items-center gap-2 font-bold uppercase tracking-wider text-sm md:text-base">
              <PulseIcon className="text-primary size-5 animate-pulse" />
              PrepDoc AI
            </h2>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-2 md:gap-4">
          <Link href="/features" className={buttonVariants({ variant: "link", className: "text-white" })}>
            Features
          </Link>
          <Link href="/about" className={buttonVariants({ variant: "link", className: "text-white" })}>
            About
          </Link>
          
          {initialSession ? (
            <>
              <Link href="/dashboard" className={buttonVariants({ variant: "default" })}>
                Dashboard
              </Link>
              <LogoutButton />
            </>
          ) : (
            <Link href="/login" className={buttonVariants({ variant: "default" })}>
              Login
            </Link>
          )}
        </nav>

        {/* Mobile Navigation Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-1 text-white hover:text-primary transition-all cursor-pointer rounded-lg hover:bg-white/5"
          aria-label="Toggle navigation menu"
        >
          {isOpen ? <XIcon size={22} /> : <ListIcon size={22} />}
        </button>

        {/* Mobile Dropdown Menu */}
        {isOpen && (
          <div className="absolute top-[calc(100%+8px)] left-0 right-0 bg-black/90 border border-white/10 backdrop-blur-lg rounded-2xl p-4 flex flex-col gap-3 shadow-2xl md:hidden animate-slide-down">
            <Link 
              onClick={() => setIsOpen(false)} 
              href="/features" 
              className="w-full text-left py-2.5 px-4 hover:bg-white/5 hover:text-primary rounded-xl text-sm transition-all font-semibold"
            >
              Features
            </Link>
            <Link 
              onClick={() => setIsOpen(false)} 
              href="/about" 
              className="w-full text-left py-2.5 px-4 hover:bg-white/5 hover:text-primary rounded-xl text-sm transition-all font-semibold"
            >
              About
            </Link>
            <div className="border-t border-white/10 my-1" />
            {initialSession ? (
              <div className="flex flex-col gap-2">
                <Link 
                  onClick={() => setIsOpen(false)} 
                  href="/dashboard" 
                  className="w-full text-center py-2.5 bg-primary text-primary-foreground font-bold rounded-xl text-sm transition-all hover:bg-primary/90"
                >
                  Dashboard
                </Link>
                <div onClick={() => setIsOpen(false)}>
                  <LogoutButton />
                </div>
              </div>
            ) : (
              <Link 
                onClick={() => setIsOpen(false)} 
                href="/login" 
                className="w-full text-center py-2.5 bg-primary text-primary-foreground font-bold rounded-xl text-sm transition-all hover:bg-primary/90"
              >
                Login
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
