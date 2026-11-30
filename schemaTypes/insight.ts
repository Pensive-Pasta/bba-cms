import { defineType } from 'sanity';
import ContentBlocksInput from '../components/ContentBlocksInput.js';

export default defineType({
  name: 'insight',
  title: 'Insight',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required() },
    { name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title', maxLength: 96 }, validation: (rule) => rule.required() },
    {
  name: 'publishedAt',
  title: 'Published Date',
  description: 'The date shown on the article. This does not schedule publication.',
  validation: (rule) => rule.required(),
  type: 'datetime',
  initialValue: () => new Date().toISOString(),
},
    {
      name: 'actualPublishedAt',
      title: 'Actual publication date (optional)',
      type: 'datetime',
      description: 'For backdated articles, enter the date the article was first published. Otherwise leave blank.',
    },
    {
      name: 'type',
      title: 'Type',
      type: 'string',
      options: {
        list: [
          { title: 'News', value: 'news' },
          { title: 'Projects', value: 'projects' },
          { title: 'Perspectives', value: 'thinking' },
        ],
        layout: 'radio',
      },
      initialValue: 'news',
    },
    {
      name: 'contentBlocks',
      title: 'Content Blocks',
      description: "Edit and preview your content as a draft, then publish when you're ready for it to go live.",
      type: 'array',
      components: {input: ContentBlocksInput},
      of: [
        { type: 'textBlock' },
        { type: 'imageBlock' },
        { type: 'galleryBlock' },
        { type: 'youtubeVideoBlock' },
      ],
    },
    { name: 'seo', title: 'SEO', type: 'seo' }
  ],
});
