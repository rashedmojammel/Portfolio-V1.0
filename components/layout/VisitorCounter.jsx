'use client';

import { useEffect, useState } from 'react';
import Icon from '@/components/ui/Icon';

const SESSION_KEY = 'portfolio_visited';

export default function VisitorCounter() {
  const [count, setCount] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadCount() {
      let visited = false;
      try {
        visited = sessionStorage.getItem(SESSION_KEY) === 'true';
      } catch {
        // Storage can be blocked (private mode / embedded preview). Fall
        // through and count this as a first visit.
      }

      try {
        const response = await fetch('/api/visitors', {
          method: visited ? 'GET' : 'POST',
          cache: 'no-store',
        });
        if (!response.ok) return;

        const data = await response.json();

        if (!visited) {
          try {
            sessionStorage.setItem(SESSION_KEY, 'true');
          } catch {
            // Counting still works; the next reload may count again.
          }
        }

        if (!active) return;
        setCount(typeof data.count === 'number' ? data.count : null);
      } catch {
        // Offline or blocked request — leave the badge hidden.
      }
    }

    loadCount();
    return () => { active = false; };
  }, []);

  if (count === null) return null;

  const formatted = new Intl.NumberFormat('en-US').format(count);

  return (
    <span className="visitor-counter" aria-label={`${formatted} views`}>
      <Icon name="fas fa-eye" />
      <span>{formatted} views</span>
    </span>
  );
}
