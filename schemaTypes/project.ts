import {imageAccessibilityFields} from './imageAccessibility.js'
import { defineField, defineType } from 'sanity';
import ContentBlocksInput from '../components/ContentBlocksInput.js';

export default defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fieldsets: [{
    name: 'advanced',
    title: 'Advanced settings',
    options: {collapsible: true, collapsed: true},
  }],
  fields: [
    defineField({
      name: 'projectNumber', title: 'Project Number', type: 'string',
      description: 'BBA project number. Keep this stable so future spreadsheet updates match this record.',
      validation: (rule) => rule.custom(async (value, context) => {
        if (!value) return true;
        const id = context.document?._id.replace(/^drafts\./, '');
        const count = await context.getClient({ apiVersion: '2025-02-19' }).fetch<number>(
          'count(*[_type == "project" && projectNumber == $value && !(_id in [$id, $draftId])])',
          { value, id, draftId: `drafts.${id}` }
        );
        return count === 0 ? true : 'This project number belongs to another Project.';
      }),
    }),
    defineField({
      name: 'typology', title: 'Typology', type: 'string',
      options: { list: ['Private Residential', 'Residential', 'Workplace', 'Community', 'Sport', 'Retail'] },
      validation: (rule) => rule.custom((value, context) =>
        context.document?.includeInWorkIndex && !value ? 'Enter a typology for the Work index.' : true),
    }),
    { name: 'title', title: 'Public Project Name', type: 'string', validation: (rule) => rule.required() },
    {
      name: 'slug', title: 'Slug', type: 'slug',
      options: { source: 'title', maxLength: 96 },
      description: 'Only needed for a project page. Preserve existing slugs to keep published URLs.',
      validation: (rule) => rule.custom((value, context) => context.document?.caseStudyEnabled &&
        (!(value as { current?: string } | undefined)?.current || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test((value as { current: string }).current))
        ? 'Enter a valid slug before enabling the project page.' : true),
    },
    {
      name: 'postCode', title: 'Code / outward postcode', type: 'string',
      description: 'Public outward code, for example PE8. Reused by project tiles and the index.',
      validation: (rule) => rule.custom((value, context) => context.document?.includeInWorkIndex && !value
        ? 'Enter a code for the Work index.' : true),
    },
    {
      name: 'county', title: 'County', type: 'string',
      validation: (rule) => rule.custom((value, context) => context.document?.includeInWorkIndex && !value
        ? 'Enter a county for the Work index.' : true),
    },
    { name: 'year', title: 'Year', type: 'number' },
    {
      name: 'type',
      title: 'Context',
      type: 'string',
      options: {
        list: ['urban', 'inter-urban', 'rural'],
        layout: 'radio',
      },
      validation: (rule) => rule.custom((value, context) => context.document?.includeInWorkIndex && !value
        ? 'Choose a context for the Work index.' : true),
    },
    {
  name: 'heroImage',
  validation: (rule) => rule.custom((value, context) => context.document?.caseStudyEnabled && !(value as { asset?: { _ref?: string } } | undefined)?.asset?._ref
    ? 'Select a hero image or video poster before enabling the project page.' : true),
  title: 'Hero Image',
  type: 'image',
  options: { hotspot: true },
  fields: [
    ...imageAccessibilityFields(),
    ],
  },
    defineField({
      name: 'heroVideo',
      title: 'Desktop hero video (optional)',
      type: 'file',
      options: { accept: 'video/mp4,video/webm' },
      description: 'Replaces the desktop Hero Image visually. Keep Hero Image as the poster/fallback and project tile. Use a short, compressed landscape montage (1920 × 1080), without audio.',
      validation: (rule) => rule.custom((file) =>
        !file?.asset?._ref || /-(mp4|webm)$/i.test(file.asset._ref)
          ? true
          : 'Please upload an MP4 or WebM video.'
      ),
    }),
    defineField({
      name: 'mobileHeroImage',
      title: 'Mobile hero image (optional)',
      type: 'image',
      options: { hotspot: true },
      description: 'Portrait-friendly image (for example 1080 × 1920). Overrides desktop media on mobile when no mobile video is provided; also used as the mobile video poster. Leave empty to reuse the desktop image/media.',
      fields: [...imageAccessibilityFields()],
    }),
    defineField({
      name: 'mobileHeroVideo',
      title: 'Mobile hero video (optional)',
      type: 'file',
      options: { accept: 'video/mp4,video/webm' },
      description: 'Overrides other hero media on mobile. Use a short, compressed portrait-friendly montage (1080 × 1920), without audio. If empty, mobile image takes priority, then desktop video, then Hero Image.',
      validation: (rule) => rule.custom((file) =>
        !file?.asset?._ref || /-(mp4|webm)$/i.test(file.asset._ref)
          ? true
          : 'Please upload an MP4 or WebM video.'
      ),
    }),
    {
      name: 'contentBlocks',
      description: "Edit and preview your content as a draft, then publish when you're ready for it to go live.",
      title: 'Content Blocks',
      type: 'array',
      components: {input: ContentBlocksInput},
      of: [
        { type: 'textBlock' },
        { type: 'imageBlock' },
        { type: 'galleryBlock' },
        { type: 'youtubeVideoBlock' },
      ],
    },
    {
  name: 'credits',
  title: 'Credits',
  type: 'array',
  of: [
    {
      type: 'object',
      fields: [
        { name: 'label', title: 'Label', type: 'string' },
        { name: 'value', title: 'Value', type: 'string' },
      ],
      preview: {
        select: { title: 'label', subtitle: 'value' },
      },
    },
  ],
},
    defineField({
      name: 'includeInWorkIndex', title: 'Include in Work index', type: 'boolean', fieldset: 'advanced', initialValue: false,
      description: 'Choose whether this project appears in the Work index. No photographs or full project page are needed.',
    }),
    defineField({
      name: 'excludeFromHomepage', title: 'Exclude from homepage', type: 'boolean', fieldset: 'advanced', initialValue: false,
      description: 'Keep this project off the homepage. Its Work grid, Work index and project page settings stay unchanged.',
    }),
    defineField({
      name: 'caseStudyEnabled', title: 'Enable project page', type: 'boolean', fieldset: 'advanced', initialValue: false,
      description: 'Include a full project page on the website. A slug, hero image and text are required; drafts can be previewed either way.',
      validation: (rule) => rule.custom((enabled, context) => {
        if (!enabled) return true;
        const document = context.document;
        const blocks = (document?.contentBlocks ?? []) as { _type: string; content?: { children?: { text?: string }[] }[] }[];
        const hasText = blocks.some((block) => block._type === 'textBlock' &&
          block.content?.some((paragraph) => paragraph.children?.some((span) => span.text?.trim())));
        if (!hasText) return 'Add editorial text before enabling the project page.';
        return true;
      }),
    }),
    { name: 'seo', title: 'SEO', type: 'seo' }
  ],
  preview: {
    select: { title: 'title', subtitle: 'postCode', media: 'heroImage' },
  },
});
