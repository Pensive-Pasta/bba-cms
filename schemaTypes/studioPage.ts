import { defineType } from 'sanity';
import ContentBlocksInput from '../components/ContentBlocksInput.js';

export default defineType({
  name: 'studioPage',
  title: 'Studio Page',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string', description: 'Page heading. If blank, uses Studio.' },
    {
      name: 'intro',
      title: 'Intro',
      type: 'text',
      description: 'Introduction shown at the top of the page.',
    },
    {
      name: 'featuredPage',
      title: 'Next page link',
      type: 'object',
      description: 'Enter a destination such as /work. The link text is generated automatically.',
      fields: [{ name: 'pageSlug', title: 'Destination slug', type: 'string' }],
    },
    {
      name: 'profileBlocks',
      title: 'Profile Content',
      type: 'array',
      hidden: true,
      of: [{ type: 'textBlock' }, { type: 'imageBlock' }, { type: 'galleryBlock' }],
    },
    {
      name: 'peopleBlocks',
      title: 'People Content',
      type: 'array',
      components: {input: ContentBlocksInput},
      of: [{ type: 'textBlock' }, { type: 'imageBlock' }, { type: 'galleryBlock' }],
    },
    {
  name: 'peopleIntro',
  title: 'People Intro Text',
  type: 'textBlock',
  hidden: true,
},
{
  name: 'people',
  title: 'People List',
  type: 'array',
  of: [{ type: 'person' }],
},
    {
      name: 'valuesBlocks',
      title: 'Values Content',
      type: 'array',
      components: {input: ContentBlocksInput},
      of: [{ type: 'textBlock' }, { type: 'imageBlock' }, { type: 'galleryBlock' }],
    },
    {
      name: 'awardsBlocks',
      title: 'Awards Content',
      type: 'array',
      components: {input: ContentBlocksInput},
      of: [{ type: 'textBlock' }, { type: 'imageBlock' }, { type: 'galleryBlock' }],
    },

            { name: 'seo', title: 'SEO', type: 'seo' }
  ],

  // ADD THIS:
  preview: {
    prepare() {
      return {
        title: 'Studio Page',
      };
    },
  },
});
