import { useEffect, useState } from 'react';

export default function AnimatedKeywordTitle({
  text = '',
  speed = 40,
  className = '',
  loop = false,
  delay = 0,
}) {
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    if (!text) {
      setDisplayText('');
      return;
    }

    let index = 0;
    let intervalId;
    let restartTimeoutId;

    const startTyping = () => {
      setDisplayText('');
      index = 0;

      intervalId = window.setInterval(() => {
        index += 1;
        setDisplayText(text.slice(0, index));

        if (index >= text.length) {
          window.clearInterval(intervalId);
          if (loop) {
            restartTimeoutId = window.setTimeout(startTyping, 800);
          }
        }
      }, Math.max(20, speed));
    };

    const initialTimeoutId = window.setTimeout(startTyping, Math.max(0, delay));

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(restartTimeoutId);
      window.clearTimeout(initialTimeoutId);
    };
  }, [text, speed, loop, delay]);

  const combinedClassName = ['keyword-title', className].filter(Boolean).join(' ');

  return <div className={combinedClassName}>{displayText}</div>;
}

