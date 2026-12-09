'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, setPending] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = useRef(false);

  useEffect(() => {
    const stop = () => {
      active.current = false;
      setPending(false);
      if (timeout.current) clearTimeout(timeout.current);
    };
    // Navigation completed, including query-string pagination changes.
    stop();
  }, [pathname, searchParams]);

  useEffect(() => {
    const start = () => {
      if (timeout.current) clearTimeout(timeout.current);
      active.current = true;
      setPending(true);
      // Never leave a stuck progress indicator on a failed navigation.
      timeout.current = setTimeout(() => { active.current = false; setPending(false); }, 12000);
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || !/^https?:$/.test(url.protocol)) return;
      const current = new URL(window.location.href);
      if (url.pathname === current.pathname && url.search === current.search) return;
      start();
    };
    const onPop = () => start();
    const onPageShow = () => { active.current = false; setPending(false); };
    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPop);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('pageshow', onPageShow);
      if (timeout.current) clearTimeout(timeout.current);
    };
  }, []);

  return <div className={`navigation-progress${pending ? ' is-active' : ''}`} role="progressbar" aria-label="페이지 이동 중" aria-hidden={!pending}><span /></div>;
}
