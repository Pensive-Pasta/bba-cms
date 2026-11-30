import { defineType } from 'sanity';

export default defineType({
  name: 'workPage',
  title: 'Work Page',
  type: 'document',
  fields: [
    { name: 'title', title: 'Page Title', type: 'string' },
    { name: 'description', title: 'Intro', type: 'text', description: 'Introduction shown at the top of the page.' },
    {
      name: 'featuredPage',
      title: 'Next page link',
      type: 'object',
      description: 'Enter a destination such as /work. The link text is generated automatically.',
      fields: [{ name: 'pageSlug', title: 'Destination slug', type: 'string' }],
    },
    {
      name: 'projects', title: 'Work grid projects', type: 'array',
      description: 'Choose projects and drag to reorder. Only enabled project pages with photography appear. This does not change the Work index.',
      of: [{ type: 'reference', to: [{ type: 'project' }], options: { filter: 'caseStudyEnabled == true && defined(heroImage.asset)' } }],
      validation: (rule) => rule.unique(),
    },
        { name: 'seo', title: 'SEO', type: 'seo' }
  ],
});
