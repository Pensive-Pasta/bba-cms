import {imageAccessibilityFields} from './imageAccessibility.js'
import { defineType, defineField } from "sanity";

export default defineType({
  name: "homePage",
  title: "Home Page",
  type: "document",

  fieldsets: [{
    name: "landing",
    title: "First-visit landing screen",
    options: { collapsible: true, collapsed: true },
  }],

  fields: [
    defineField({ name: "title", title: "Title", type: "string" }),
    defineField({ name: "intro", title: "Intro", type: "text", description: "Introduction shown at the top of the page." }),
    defineField({
      name: "featuredPage",
      title: "Next page link",
      type: "object",
      description: "Enter a destination such as /work. The link text is generated automatically.",
      fields: [
        defineField({ name: "pageTitle", title: "Page Title", type: "string", hidden: true }),
        defineField({ name: "pageSlug", title: "Destination slug", type: "string" }),
      ],
    }),
    defineField({
      name: "projectTiles", title: "Homepage project tiles", type: "array",
      hidden: true,
      description: "Drag to reorder tiles. Media tiles use the selected project's hero image or video. White postcode tiles never link.",
      validation: (rule) => rule.max(16),
      of: [{
        name: "projectTile", title: "Project / postcode tile", type: "object",
        fields: [
          defineField({ name: "display", title: "Display", type: "string", initialValue: "postcode", options: { list: [{ title: "White postcode", value: "postcode" }, { title: "Project media", value: "media" }], layout: "radio" }, validation: (rule) => rule.required() }),
          defineField({ name: "project", title: "Project", type: "reference", to: [{ type: "project" }], description: "Optional for white tiles. When selected, its postcode is reused automatically.", validation: (rule) => rule.custom((value, context) => (context.parent as { display?: string })?.display === "media" && !value?._ref ? "Choose a Project for a media tile." : true) }),
          defineField({ name: "label", title: "Postcode label", type: "string", hidden: ({ parent }) => Boolean(parent?.project), description: "Use only for an unassigned white postcode tile.", validation: (rule) => rule.custom((value, context) => { const tile = context.parent as { display?: string; project?: { _ref?: string } }; return tile?.display === "postcode" && !tile.project?._ref && !value?.trim() ? "Enter a postcode or select a Project." : true; }) }),
        ],
        preview: { select: { title: "project.title", postcode: "project.postCode", label: "label", display: "display", media: "project.heroImage" }, prepare({ title, postcode, label, display, media }) { return { title: title || label || "Choose a project or postcode", subtitle: display === "media" ? "Project media" : `White postcode: ${postcode || label || ""}`, media }; } },
      }],
    }),
    // Flat fields keep existing landing content and media selections intact.
    defineField({ name: "landingHeading", title: "Heading", type: "text", rows: 3, fieldset: "landing", description: "Add line breaks where you want them. If blank, uses ‘Progressive places for living, working, learning and community.’" }),
    defineField({ name: "heroImage", title: "Desktop image", type: "image", fieldset: "landing", options: { hotspot: true }, fields: [...imageAccessibilityFields()], description: "Background shown before the video plays. If empty, the site's existing fallback image is used." }),
    defineField({ name: "heroVideo", title: "Desktop video", type: "file", fieldset: "landing", options: { accept: "video/mp4,video/webm" }, description: "MP4 or WebM, played without sound. Visitors enter automatically when it ends or cannot play. Without video, or with reduced motion, they go straight in.", validation: rule => rule.custom(file => !file?.asset?._ref || /-(mp4|webm)$/i.test(file.asset._ref) ? true : "Please upload an MP4 or WebM video.") }),
    defineField({ name: "mobileHeroImage", title: "Mobile image", type: "image", fieldset: "landing", options: { hotspot: true }, fields: [...imageAccessibilityFields()], description: "Optional portrait background; otherwise the desktop image is used. Without a mobile video, choosing this skips the desktop video and opens the site directly on mobile." }),
    defineField({ name: "mobileHeroVideo", title: "Mobile video", type: "file", fieldset: "landing", options: { accept: "video/mp4,video/webm" }, description: "Optional MP4 or WebM for mobile, played without sound. If empty, uses the desktop video unless a mobile image is selected.", validation: rule => rule.custom(file => !file?.asset?._ref || /-(mp4|webm)$/i.test(file.asset._ref) ? true : "Please upload an MP4 or WebM video.") }),
    defineField({ name: "landingText", title: "Visitor introduction supporting text", type: "text", rows: 3, hidden: true }),

    defineField({ name: 'seo', title: 'SEO', type: 'seo' }),
  ],
});
