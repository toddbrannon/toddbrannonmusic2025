import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export interface LightboxPage {
  src: string;
  srcSet: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

interface Props {
  page: LightboxPage | null;
  onClose: () => void;
}

/**
 * Larger view of a playbook page. Built on the native <dialog> so the browser
 * handles the hard parts: showModal() traps focus and makes the rest of the
 * page inert, Esc fires `close`, and focus returns to the opener. We also
 * restore focus ourselves in case a browser doesn't.
 */
export default function PageLightbox({ page, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<Element | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (page && !dialog.open) {
      openerRef.current = document.activeElement;
      dialog.showModal();
    } else if (!page && dialog.open) {
      dialog.close();
    }
  }, [page]);

  const handleClose = () => {
    onClose();
    const opener = openerRef.current;
    if (opener instanceof HTMLElement) opener.focus();
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onClick={(e) => {
        // Only the backdrop registers the dialog itself as the target.
        if (e.target === dialogRef.current) dialogRef.current?.close();
      }}
      aria-label={page ? `${page.caption} (larger view)` : 'Page preview'}
      className="m-auto w-[min(94vw,52rem)] max-h-[94vh] overflow-auto rounded-2xl bg-transparent p-0 backdrop:bg-black/85"
    >
      {page && (
        <figure className="relative rounded-2xl bg-white p-3 sm:p-4 shadow-2xl">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="absolute right-3 top-3 z-10 rounded-full bg-[#212121] p-2 text-white shadow-md hover:bg-black"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <img
            src={page.src}
            srcSet={page.srcSet}
            sizes="(min-width: 900px) 52rem, 94vw"
            alt={page.alt}
            width={page.width}
            height={page.height}
            className="mx-auto max-h-[80vh] w-auto rounded-md object-contain"
          />
          <figcaption className="mt-3 text-center text-sm text-[#555555]">{page.caption}</figcaption>
        </figure>
      )}
    </dialog>
  );
}
