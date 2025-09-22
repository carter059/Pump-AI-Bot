"use client";

import Image from 'next/image';
import React from 'react';

type BrandLogoProps = {
  variant?: 'mark' | 'wordmark';
  size?: number; // pixel height
  className?: string;
};

export function BrandLogo({ variant = 'wordmark', size = 40, className }: BrandLogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className || ''}`} aria-label="PumpBot AI">
      <Image src="/logo.svg" alt="PumpBot AI" width={size} height={size} priority />
      {variant === 'wordmark' && (
        <span className="text-2xl font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent leading-none">
          PumpBot AI
        </span>
      )}
    </div>
  );
}

export default BrandLogo;


