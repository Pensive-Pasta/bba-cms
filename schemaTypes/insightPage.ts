import { defineType } from 'sanity';

export default defineType({
  name: 'insightPage',
  title: 'Insight Page',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string' },
    { name: 'description', title: 'Intro', type: 'text', description: 'Introduction shown at the top of the page.' },
    {
      name: 'featuredPage',
      title: 'Next page link',
      type: 'object',
      description: 'Enter a destination such as /work. The link text is generated automatically.',
      fields: [{ name: 'pageSlug', title: 'Destination slug', type: 'string' }],
    },
            { name: 'seo', title: 'SEO', type: 'seo' }
  ],
});
