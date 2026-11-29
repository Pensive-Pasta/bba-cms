export default {
  name: 'textBlock',
  type: 'object',
  title: 'Text Block',
  fields: [
    {
      name: 'content',
      type: 'array',
      title: 'Content',
      of: [
        {
          type: 'block',
          styles: [
            { title: 'Normal', value: 'normal' },
            { title: 'Section heading', value: 'h2' },
          ],
          marks: {
            decorators: [
              { title: 'Strong', value: 'strong' },
            ],
            annotations: [
              {
                name: 'link',
                title: 'Link',
                type: 'object',
                fields: [
                  {
                    name: 'href',
                    title: 'URL or site path',
                    type: 'url',
                    description: 'Use an external URL or a site path such as /work/lakeside-activity-centre.',
                    validation: (rule: any) => rule.required().uri({allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel']}),
                  },
                ],
              },
            ],
          },
          lists: [],
        },
      ],
    },
  ],
  preview: {
    select: { title: 'content' },
prepare(value: Record<string, any>) {
  return {
    title: 'Text Block',
  };
}
  },
}
