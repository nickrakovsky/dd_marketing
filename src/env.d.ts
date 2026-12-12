/// <reference path="../.astro/types.d.ts" />

declare namespace App {
  interface Locals {
    /** Captured once at request start; never supplied by a visitor. */
    publicationDate?: Date;
    cloudflareEnv?: Record<string, unknown>;
    mdxImageCount?: number;
    /** Disable body-image priority when content above the article fills the viewport. */
    prioritizeMdxImage?: boolean;
  }
}
