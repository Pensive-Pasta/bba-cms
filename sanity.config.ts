import {defineConfig} from 'sanity';
import {structureTool} from 'sanity/structure';
import {visionTool} from '@sanity/vision';
import {media} from 'sanity-plugin-media';
import {schemaTypes} from './schemaTypes';
import deskStructure from './deskStructure';
import MyLogo from './components/MyLogo';
import PreviewDocumentInput from './components/PreviewDocumentInput';
import DefaultPagesLayout from './components/DefaultPagesLayout';

export default defineConfig({
  name: 'default',
  title: 'Wearebba',
  projectId: '9s2ar5mb',
  dataset: 'production',
  icon: MyLogo,             
  plugins: [structureTool({structure: deskStructure}), visionTool(), media()],
  schema: {types: schemaTypes},
  studio: {
    components: {activeToolLayout: DefaultPagesLayout},
  },
  form: {
    components: {input: PreviewDocumentInput},
  },
});
