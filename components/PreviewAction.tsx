import {useState} from 'react';
import {useClient, useCurrentUser, type DocumentActionComponent} from 'sanity';
import {createPreviewSecret} from '@sanity/preview-url-secret/create-secret';

export const previewDocumentTypes = new Set([
  'homePage', 'workPage', 'studioPage', 'insightPage', 'contactPage', 'legalPage',
  'project', 'insight',
]);

const previewOrigin = process.env.SANITY_STUDIO_PREVIEW_ORIGIN;

const PreviewAction: DocumentActionComponent = ({id, draft, published, onComplete}) => {
  const client = useClient({apiVersion: '2025-02-19'});
  const user = useCurrentUser();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  return {
    label: busy ? 'Opening preview…' : 'Preview',
    disabled: busy || !previewOrigin || (!draft && !published),
    title: previewOrigin ? 'Preview saved changes without publishing' : 'Set SANITY_STUDIO_PREVIEW_ORIGIN to enable previews',
    onHandle: async () => {
      if (!previewOrigin) return;
      const popup = window.open('about:blank', '_blank');
      if (!popup) {
        setError('Allow pop-ups for Sanity Studio, then click Preview again.');
        return;
      }
      popup.opener = null;
      popup.document.title = 'Opening BBA preview';
      popup.document.body.textContent = 'Opening draft preview…';
      setBusy(true);
      try {
        const origin = new URL(previewOrigin);
        if (origin.protocol !== 'https:' && !(origin.protocol === 'http:' && origin.hostname === 'localhost')) {
          throw new Error('Preview requires HTTPS, or localhost for development.');
        }
        const {secret} = await createPreviewSecret(client, 'bba-studio', window.location.href, user?.id);
        const url = new URL('/preview/enable', origin.origin);
        url.searchParams.set('sanity-preview-secret', secret);
        url.searchParams.set('sanity-preview-pathname', `/preview/document/${encodeURIComponent(id.replace(/^drafts\./, ''))}`);
        popup.location.replace(url.toString());
        onComplete();
      } catch {
        popup.close();
        setError('Could not open preview. Check your connection, preview origin and permission to create Sanity preview secrets, then retry.');
      } finally {
        setBusy(false);
      }
    },
    dialog: error ? {
      type: 'dialog',
      header: 'Preview unavailable',
      content: <p>{error}</p>,
      onClose: () => { setError(undefined); onComplete(); },
    } : undefined,
  };
};

export default PreviewAction;
