import {defineConfig} from 'sanity';
import {structureTool} from 'sanity/structure';
import {visionTool} from '@sanity/vision';
import {media} from 'sanity-plugin-media';
import {schemaTypes} from './schemaTypes';
import deskStructure from './deskStructure';
import MyLogo from './components/MyLogo';
import PreviewAction, {previewDocumentTypes} from './components/PreviewAction';

export default defineConfig({
  name: 'default',
  title: 'Wearebba',
  projectId: '9s2ar5mb',
  dataset: 'production',
  icon: MyLogo,             
  plugins: [structureTool({structure: deskStructure}), visionTool(), media()],
  schema: {types: schemaTypes},
  document: {
    actions: (actions, {schemaType}) => previewDocumentTypes.has(schemaType)
      ? [...actions, PreviewAction]
      : actions,
  },
});
