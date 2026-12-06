import { splitWishDescription } from '@/app/lib/wishlist-links';

export function WishDescription({ text }: { text: string }) {
  return splitWishDescription(text).map((part, index) => part.href ? (
    <a
      key={index}
      href={part.href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-12 max-w-full items-center break-all underline decoration-cereja underline-offset-4"
    >
      {part.text}
    </a>
  ) : part.text);
}
