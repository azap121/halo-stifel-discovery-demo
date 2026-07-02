import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useEffect, useRef } from 'react';

export default function QAQuickStartLandingPage() {
  const navigate = useNavigate();
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data === 'navigateToQAWizard') {
        navigate('/projects/lindsay-qa-quick-wins-v2');
      }
    };

    window.addEventListener('message', handleMessage);

    // Inject navigation script into iframe after it loads
    const handleIframeLoad = () => {
      try {
        const iframeDoc = iframeRef.current?.contentDocument;
        if (iframeDoc) {
          // Create and inject a script that adds click handlers to potential CTA buttons
          const script = iframeDoc.createElement('script');
          script.textContent = `
            (function() {
              // Look for button/link elements that might be CTAs
              const buttons = document.querySelectorAll('button, a, [role="button"]');
              buttons.forEach(btn => {
                const text = btn.textContent.toLowerCase();
                // Match common CTA text
                if (text.includes('start') || text.includes('begin') || text.includes('setup') || text.includes('configure') || text.includes('launch') || text.includes('next')) {
                  btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    window.parent.postMessage('navigateToQAWizard', '*');
                  });
                }
              });
            })();
          `;
          iframeDoc.body.appendChild(script);
        }
      } catch (e) {
        // Cross-origin iframe - script injection won't work
        console.log('Cannot inject script into iframe (likely cross-origin)');
      }
    };

    const iframe = iframeRef.current;
    if (iframe) {
      iframe.addEventListener('load', handleIframeLoad);
    }

    return () => {
      window.removeEventListener('message', handleMessage);
      if (iframe) {
        iframe.removeEventListener('load', handleIframeLoad);
      }
    };
  }, [navigate]);

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <iframe
        ref={iframeRef}
        src="/qa-landing-page.html"
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          overflow: 'auto',
        }}
        title="Q&A Quick Start Landing Page"
      />

      {/* Fallback button in case iframe doesn't have clickable CTA */}
      <Button
        variant="contained"
        onClick={() => navigate('/projects/lindsay-qa-quick-wins-v2')}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1000,
          display: 'none', // Hidden by default, only show if needed
        }}
      >
        Go to Q&A Setup
      </Button>
    </Box>
  );
}
