import React, { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';

const ResizableImage = Image.extend({
  addAttributes() {
    return { ...this.parent?.(), width: { default: null, parseHTML: element => element.getAttribute('width'), renderHTML: attrs => attrs.width ? { width: attrs.width } : {} } };
  },
});
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableHeader from '@tiptap/extension-table-header';
import TableCell from '@tiptap/extension-table-cell';
import Youtube from '@tiptap/extension-youtube';
import Placeholder from '@tiptap/extension-placeholder';
import { Bold, Italic, Underline as UnderlineIcon, Strikethrough, AlignLeft, AlignCenter, AlignRight, AlignJustify, List, ListOrdered, Quote, Code, FileCode2, Link2, Minus, Table2, ImagePlus, Youtube as YoutubeIcon, RotateCcw, RotateCw, Eraser, Maximize2, Minimize2, Highlighter, Palette, ChevronDown } from 'lucide-react';
import { api } from './api';

export default function RichEditor({ value, onChange, onError }) {
  const [fullscreen, setFullscreen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imageAlt, setImageAlt] = useState('');
  const [imageWidth, setImageWidth] = useState('');
  const [imageCaption, setImageCaption] = useState('');
  const editor = useEditor({
    extensions: [StarterKit, Underline, TextAlign.configure({ types: ['heading', 'paragraph'] }), TextStyle, Color, Highlight.configure({ multicolor: true }), Link.configure({ openOnClick: false }), ResizableImage, Table.configure({ resizable: true }), TableRow, TableHeader, TableCell, Youtube, Placeholder.configure({ placeholder: "Start writing your story…" })],
    content: value || '<p></p>',
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });
  React.useEffect(() => { if (editor && value !== editor.getHTML()) editor.commands.setContent(value || '<p></p>', { emitUpdate: false }); }, [value, editor]);
  React.useEffect(() => { document.body.classList.toggle('editor-fullscreen-open', fullscreen); return () => document.body.classList.remove('editor-fullscreen-open'); }, [fullscreen]);
  React.useEffect(() => {
    if (!imageOpen && !tableOpen) return;
    const closeOnEscape = event => { if (event.key === 'Escape') { setImageOpen(false); setTableOpen(false); } };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [imageOpen, tableOpen]);
  if (!editor) return <div className="loading">Loading editor…</div>;
  const chain = () => editor.chain().focus();
  const tool = (label, Icon, run, active = false) => <button type="button" className={'editor-tool' + (active ? ' active' : '')} title={label} aria-label={label} aria-pressed={active} onClick={run}><Icon size={17}/></button>;
  const group = (children) => <span className="editor-tool-group">{children}</span>;
  async function uploadImage() {
    if (!imageFile) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(imageFile.type) || imageFile.size > 5 * 1024 * 1024) { onError?.('Choose a JPEG, PNG, or WebP image under 5 MB.'); return; }
    const data = new FormData(); data.append('image', imageFile);
    try { const result = await api('/uploads/editor', 'POST', data); chain().setImage({ src: result.url, alt: imageAlt || imageFile.name, width: imageWidth || null }).run(); if (imageCaption.trim()) chain().insertContent('<p><em>' + imageCaption.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) + '</em></p>').run(); setImageOpen(false); setImageFile(null); setImageAlt(''); setImageWidth(''); setImageCaption(''); }
    catch (error) { onError?.(error.message); }
  }
  return <div className={'rich-editor' + (fullscreen ? ' editor-fullscreen' : '')}>
    <div className="editor-toolbar" role="toolbar" aria-label="Story formatting">
      {group(<select title="Paragraph and headings" aria-label="Paragraph style" value={editor.isActive('heading') ? 'h' + editor.getAttributes('heading').level : 'p'} onChange={e => e.target.value === 'p' ? chain().setParagraph().run() : chain().setHeading({ level: Number(e.target.value[1]) }).run()}><option value="p">Paragraph</option>{[1,2,3,4,5,6].map(n => <option value={'h'+n} key={n}>Heading {n}</option>)}</select>)}
      {group(<>{tool('Bold · ⌘B', Bold, () => chain().toggleBold().run(), editor.isActive('bold'))}{tool('Italic · ⌘I', Italic, () => chain().toggleItalic().run(), editor.isActive('italic'))}{tool('Underline · ⌘U', UnderlineIcon, () => chain().toggleUnderline().run(), editor.isActive('underline'))}{tool('Strikethrough', Strikethrough, () => chain().toggleStrike().run(), editor.isActive('strike'))}</>)}
      {group(<>{tool('Align left', AlignLeft, () => chain().setTextAlign('left').run(), editor.isActive({ textAlign: 'left' }))}{tool('Align center', AlignCenter, () => chain().setTextAlign('center').run(), editor.isActive({ textAlign: 'center' }))}{tool('Align right', AlignRight, () => chain().setTextAlign('right').run(), editor.isActive({ textAlign: 'right' }))}{tool('Justify', AlignJustify, () => chain().setTextAlign('justify').run(), editor.isActive({ textAlign: 'justify' }))}</>)}
      {group(<>{tool('Bulleted list', List, () => chain().toggleBulletList().run(), editor.isActive('bulletList'))}{tool('Numbered list', ListOrdered, () => chain().toggleOrderedList().run(), editor.isActive('orderedList'))}{tool('Blockquote', Quote, () => chain().toggleBlockquote().run(), editor.isActive('blockquote'))}{tool('Inline code', Code, () => chain().toggleCode().run(), editor.isActive('code'))}{tool('Code block', FileCode2, () => chain().toggleCodeBlock().run(), editor.isActive('codeBlock'))}</>)}
      {group(<><label className="editor-color" title="Text color"><Palette size={17}/><input type="color" aria-label="Text color" onChange={e => chain().setColor(e.target.value).run()}/></label><label className="editor-color" title="Highlight color"><Highlighter size={17}/><input type="color" aria-label="Highlight color" onChange={e => chain().setHighlight({ color: e.target.value }).run()}/></label>{tool('Insert link', Link2, () => { const href = prompt('Link URL'); if (href) chain().setLink({ href }).run(); }, editor.isActive('link'))}{tool('Horizontal divider', Minus, () => chain().setHorizontalRule().run())}</>)}
      {group(<>{tool('Upload image', ImagePlus, () => setImageOpen(true))}{tool('Embed YouTube video', YoutubeIcon, () => { const src = prompt('YouTube video URL'); if (src) chain().setYoutubeVideo({ src }).run(); })}<span className="table-menu"><button type="button" className="editor-tool" title="Table tools" aria-label="Table tools" onClick={() => setTableOpen(!tableOpen)}><Table2 size={17}/><ChevronDown size={12}/></button>{tableOpen && <span className="table-dropdown">{[['Insert table', () => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()], ['Add row', () => chain().addRowAfter().run()], ['Delete row', () => chain().deleteRow().run()], ['Add column', () => chain().addColumnAfter().run()], ['Delete column', () => chain().deleteColumn().run()], ['Delete table', () => chain().deleteTable().run()]].map(([label, run]) => <button type="button" key={label} onClick={() => { run(); setTableOpen(false); }}>{label}</button>)}</span>}</span></>)}
      {group(<>{tool('Clear formatting', Eraser, () => chain().clearNodes().unsetAllMarks().run())}{tool('Undo · ⌘Z', RotateCcw, () => chain().undo().run())}{tool('Redo · ⇧⌘Z', RotateCw, () => chain().redo().run())}{tool(fullscreen ? 'Exit fullscreen' : 'Fullscreen writing', fullscreen ? Minimize2 : Maximize2, () => setFullscreen(!fullscreen))}</>)}
    </div>
    <BubbleMenu editor={editor} shouldShow={({ editor }) => !editor.state.selection.empty}><div className="editor-bubble">{tool('Bold', Bold, () => chain().toggleBold().run(), editor.isActive('bold'))}{tool('Italic', Italic, () => chain().toggleItalic().run(), editor.isActive('italic'))}{tool('Link', Link2, () => { const href = prompt('Link URL'); if (href) chain().setLink({ href }).run(); })}</div></BubbleMenu>
    <EditorContent editor={editor} className="rich-content" />
    {imageOpen && <div className="editor-modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setImageOpen(false); }}><div className="editor-modal" role="dialog" aria-modal="true" aria-label="Insert image"><h3>Add an image</h3><p>JPEG, PNG, or WebP, up to 5 MB.</p><label className="upload-picker"><ImagePlus size={25}/>{imageFile?.name || 'Choose an image'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setImageFile(e.target.files?.[0] || null)}/></label><label>Alt text<input autoFocus value={imageAlt} onChange={e => setImageAlt(e.target.value)} placeholder="Describe the image"/></label><label>Caption<input value={imageCaption} onChange={e => setImageCaption(e.target.value)} placeholder="Optional image caption"/></label><label>Display width<select value={imageWidth} onChange={e => setImageWidth(e.target.value)}><option value="">Full width</option><option value="400">Small · 400px</option><option value="800">Medium · 800px</option><option value="1200">Large · 1200px</option></select></label><div className="editor-modal-actions"><button type="button" className="btn outline" onClick={() => setImageOpen(false)}>Cancel</button><button type="button" className="btn primary" disabled={!imageFile} onClick={uploadImage}>Insert image</button></div></div></div>}
  </div>;
}
