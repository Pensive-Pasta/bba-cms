import {useEffect, useId, useRef, useState} from 'react';
import {Box, Button, Dialog, Flex, Portal, PortalProvider, Text} from '@sanity/ui';
import {EyeOpenIcon} from '@sanity/icons';
import {useClient, useCurrentUser, type InputProps, type SanityDocument} from 'sanity';
import {createPreviewSecret} from '@sanity/preview-url-secret/create-secret';
import {createGlobalStyle} from 'styled-components';

const previewDocumentTypes = new Set([
  'homePage', 'workPage', 'studioPage', 'insightPage', 'contactPage', 'legalPage',
  'project', 'insight',
]);

const previewOrigin = process.env.SANITY_STUDIO_PREVIEW_ORIGIN;

const PreviewHeadingStyles = createGlobalStyle`
  form [data-bba-preview-heading] {
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 1rem;
    align-items: center;
  }

  [data-bba-preview-heading] > [data-testid="document-panel-document-title"] {
    grid-column: 1;
    min-width: 0;
  }

  [data-bba-preview-heading] > [data-bba-preview-slot] {
    grid-column: 2;
    justify-self: end;
    white-space: nowrap;
  }

  [data-bba-preview-heading] > :not([data-testid="document-panel-document-title"]):not([data-bba-preview-slot]) {
    grid-column: 1 / -1;
  }
`;

function PreviewButton({id, hasDocument, headingSlot}: {
  id: string;
  hasDocument: boolean;
  headingSlot: HTMLElement | null;
}) {
  const client = useClient({apiVersion: '2025-02-19'});
  const user = useCurrentUser();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const dialogId = useId();

  const openPreview = async () => {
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
    } catch {
      popup.close();
      setError('Could not open preview. Check your connection, preview origin and permission to create Sanity preview secrets, then retry.');
    } finally {
      setBusy(false);
    }
  };

  const button = <Button
      type="button"
      mode="ghost"
      icon={EyeOpenIcon}
      text={busy ? 'Opening preview…' : 'Preview'}
      disabled={busy || !previewOrigin || !id || !hasDocument}
      title={previewOrigin ? 'Preview saved changes without publishing' : 'Set SANITY_STUDIO_PREVIEW_ORIGIN to enable previews'}
      onClick={openPreview}
    />;

  return <>
    {headingSlot ? <PortalProvider element={headingSlot}>
      <Portal>{button}</Portal>
    </PortalProvider> : <Flex justify="flex-end" marginBottom={4}>{button}</Flex>}
    {error && <Dialog
      id={dialogId}
      header="Preview unavailable"
      onClose={() => setError(undefined)}
      width={1}
    >
      <Box padding={4}><Text>{error}</Text></Box>
    </Dialog>}
  </>;
}

function PreviewDocumentForm(props: InputProps) {
  const formRef = useRef<HTMLDivElement>(null);
  const [headingSlot, setHeadingSlot] = useState<HTMLElement | null>(null);
  const documentValue = props.value as Partial<SanityDocument> | undefined;

  useEffect(() => {
    // The native form title is outside the input extension. Scope the slot to
    // this form so multiple open document panes keep their own Preview button.
    const form = formRef.current?.closest('form');
    const heading = form?.querySelector('[data-testid="document-panel-document-title"]');
    const container = heading?.parentElement;
    if (!container) return;

    const slot = document.createElement('div');
    slot.dataset.bbaPreviewSlot = '';
    container.dataset.bbaPreviewHeading = '';
    container.appendChild(slot);
    setHeadingSlot(slot);

    return () => {
      slot.remove();
      delete container.dataset.bbaPreviewHeading;
    };
  }, [documentValue?._id]);

  // A saved draft or published document has a revision; initial form values do not.
  return <Box ref={formRef}>
    <PreviewHeadingStyles />
    <PreviewButton id={documentValue?._id || ''} hasDocument={Boolean(documentValue?._rev)} headingSlot={headingSlot} />
    {props.renderDefault(props)}
  </Box>;
}

export default function PreviewDocumentInput(props: InputProps) {
  if (props.id !== 'root' || props.schemaType.type?.name !== 'document' ||
    !previewDocumentTypes.has(props.schemaType.name)) {
    return props.renderDefault(props);
  }

  return <PreviewDocumentForm {...props} />;
}
