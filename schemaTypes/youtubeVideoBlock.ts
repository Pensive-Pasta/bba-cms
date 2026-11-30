import {defineField, defineType} from 'sanity'
import {youtubeVideoId} from './youtubeUrl.js'

export default defineType({
  name: 'youtubeVideoBlock',
  title: 'YouTube Video Block',
  type: 'object',
  fields: [
    defineField({
      name: 'url',
      title: 'YouTube URL',
      type: 'url',
      description: 'Paste a youtube.com/watch?v= or youtu.be/ video link. Drag this block to position it among your text and images.',
      validation: (rule) => rule.required().custom((value) =>
        !value || youtubeVideoId(value) ? true : 'Enter a valid YouTube watch or youtu.be video URL.'),
    }),
    defineField({name: 'caption', title: 'Caption (optional)', type: 'string'}),
  ],
  preview: {
    select: {url: 'url', caption: 'caption'},
    prepare({url, caption}) {
      const id = youtubeVideoId(url)
      return {
        title: caption?.trim() || 'YouTube Video Block',
        subtitle: id ? `YouTube · ${id}` : 'Add a valid YouTube URL',
      }
    },
  },
})
