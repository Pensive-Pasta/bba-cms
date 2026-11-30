import {useEffect} from 'react';
import type {ActiveToolLayoutProps} from 'sanity';
import {useRouter} from 'sanity/router';

export default function DefaultPagesLayout(props: ActiveToolLayoutProps) {
  const {state, navigate} = useRouter();

  useEffect(() => {
    // This router is scoped to the active tool. Only replace its empty root;
    // existing pane paths, document intents and other tools keep their routes.
    if (props.activeTool.name === 'structure' &&
      Object.keys(state).every((key) => key === '_searchParams')) {
      navigate({...state, panes: [[{id: 'pages'}]]}, {replace: true});
    }
  }, [props.activeTool.name, state, navigate]);

  return props.renderDefault(props);
}
