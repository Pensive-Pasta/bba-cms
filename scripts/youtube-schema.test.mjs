import {URL} from 'node:url'
import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {ConcreteRuleClass} from 'sanity'
import video from '../schemaTypes/youtubeVideoBlock.ts'
import {youtubeVideoId} from '../schemaTypes/youtubeUrl.js'

const url = video.fields.find((field) => field.name === 'url')
const context = {path: ['url'], type: {name: 'url', jsonType: 'string'}}

test('YouTube Video requires a supported URL and keeps caption optional', async () => {
  const rule = url.validation(new ConcreteRuleClass().type('string'))
  for (const value of [undefined, '', 'https://example.com/watch?v=7RHrlLThTTo', 'https://youtube.com/watch?v=bad']) {
    assert.ok((await rule.validate(value, context)).length, String(value))
  }
  for (const value of ['https://www.youtube.com/watch?v=7RHrlLThTTo', 'https://youtu.be/7RHrlLThTTo?si=share', 'https://m.youtube.com/watch?v=7RHrlLThTTo&t=10']) {
    assert.equal((await rule.validate(value, context)).length, 0, value)
    assert.equal(youtubeVideoId(value), '7RHrlLThTTo')
  }
  assert.equal(video.fields.find((field) => field.name === 'caption').validation, undefined)
  assert.equal(video.fields.length, 2)
})

test('YouTube URLs reject unsafe hosts, paths, schemes and malformed IDs', () => {
  for (const value of [null, {}, 'javascript:alert(1)', 'https://youtube.com.evil.test/watch?v=7RHrlLThTTo', 'https://evil.test@youtube.com/watch?v=7RHrlLThTTo', 'https://youtu.be/7RHrlLThTTo/other', 'https://youtube.com/playlist?list=7RHrlLThTTo', 'https://youtube.com/watch?v=7RHrlLThTT%3C']) {
    assert.equal(youtubeVideoId(value), null, String(value))
  }
})

test('previews identify the video without requiring network requests', () => {
  assert.deepEqual(video.preview.prepare({}), {title: 'YouTube Video Block', subtitle: 'Add a valid YouTube URL'})
  assert.deepEqual(video.preview.prepare({url: 'https://youtu.be/7RHrlLThTTo', caption: ' Project tour '}), {title: 'Project tour', subtitle: 'YouTube · 7RHrlLThTTo'})
})

test('the reusable block is registered and available in both existing content arrays', () => {
  for (const name of ['project', 'insight']) {
    const schema = readFileSync(new URL(`../schemaTypes/${name}.ts`, import.meta.url), 'utf8')
    assert.match(schema, /type: 'youtubeVideoBlock'/)
    for (const type of ['textBlock', 'imageBlock', 'galleryBlock']) assert.ok(schema.includes(`type: '${type}'`))
  }
  const registry = readFileSync(new URL('../schemaTypes/index.ts', import.meta.url), 'utf8')
  assert.match(registry, /import youtubeVideoBlock from/)
  assert.match(registry, /galleryBlock, youtubeVideoBlock\]/)
})
