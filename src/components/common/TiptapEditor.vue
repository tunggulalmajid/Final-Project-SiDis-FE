<template>
  <div class="border border-sea-fog rounded-card bg-canvas-white overflow-hidden focus-within:border-signal-blue focus-within:shadow-xl-2 transition-all">
    <!-- Toolbar -->
    <div v-if="editor" class="flex flex-wrap items-center gap-1 p-2.5 border-b border-sea-fog bg-ice-tint/50">
      <button
        v-for="btn in formatButtons"
        :key="btn.label"
        type="button"
        :title="btn.label"
        @click="btn.action()"
        :class="[
          'p-2 rounded-badge text-sm transition-colors cursor-pointer',
          btn.isActive()
            ? 'bg-signal-blue text-on-accent'
            : 'text-slate-channel hover:bg-ice-tint hover:text-midnight-harbor'
        ]"
      >
        <component :is="btn.icon" class="w-4 h-4" />
      </button>

      <span class="w-px h-5 bg-sea-fog mx-1" />

      <button
        type="button"
        title="Sisipkan Tautan"
        @click="toggleMediaPanel('link')"
        :class="[
          'p-2 rounded-badge text-sm transition-colors cursor-pointer',
          activePanel === 'link' || editor.isActive('link')
            ? 'bg-signal-blue text-canvas-white'
            : 'text-slate-channel hover:bg-ice-tint hover:text-midnight-harbor'
        ]"
      >
        <Link2 class="w-4 h-4" />
      </button>

      <button
        type="button"
        title="Sisipkan Gambar (URL)"
        @click="toggleMediaPanel('image')"
        :class="[
          'p-2 rounded-badge text-sm transition-colors cursor-pointer',
          activePanel === 'image'
            ? 'bg-signal-blue text-canvas-white'
            : 'text-slate-channel hover:bg-ice-tint hover:text-midnight-harbor'
        ]"
      >
        <ImagePlus class="w-4 h-4" />
      </button>

      <button
        type="button"
        title="Sisipkan Video YouTube (URL)"
        @click="toggleMediaPanel('youtube')"
        :class="[
          'p-2 rounded-badge text-sm transition-colors cursor-pointer',
          activePanel === 'youtube'
            ? 'bg-signal-blue text-canvas-white'
            : 'text-slate-channel hover:bg-ice-tint hover:text-midnight-harbor'
        ]"
      >
        <Youtube class="w-4 h-4" />
      </button>

      <span class="w-px h-5 bg-sea-fog mx-1" />

      <button
        type="button"
        title="Undo"
        :disabled="!editor.can().undo()"
        @click="editor.chain().focus().undo().run()"
        class="p-2 rounded-badge text-slate-channel hover:bg-ice-tint hover:text-midnight-harbor disabled:opacity-40 cursor-pointer"
      >
        <Undo2 class="w-4 h-4" />
      </button>
      <button
        type="button"
        title="Redo"
        :disabled="!editor.can().redo()"
        @click="editor.chain().focus().redo().run()"
        class="p-2 rounded-badge text-slate-channel hover:bg-ice-tint hover:text-midnight-harbor disabled:opacity-40 cursor-pointer"
      >
        <Redo2 class="w-4 h-4" />
      </button>
    </div>

    <!-- Inline Media / Link URL Input Panel -->
    <div v-if="activePanel" class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-3 border-b border-sea-fog bg-ice-tint/70">
      <input
        v-model="mediaUrlInput"
        type="url"
        :placeholder="panelPlaceholder"
        @keyup.enter.prevent="applyMediaPanel"
        class="flex-1 bg-canvas-white border border-sea-fog rounded-input px-4 py-2 text-sm text-midnight-harbor placeholder:text-pale-steel focus:outline-none focus:border-signal-blue"
      />
      <div class="flex flex-wrap items-center gap-2">
        <label
          v-if="activePanel === 'image'"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-button bg-canvas-white border border-sea-fog text-midnight-harbor text-sm font-semibold cursor-pointer hover:bg-ice-tint transition-colors"
        >
          <Upload class="w-4 h-4 text-signal-blue" />
          <span>{{ uploadingImage ? 'Mengunggah...' : 'Upload dari Laptop' }}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="hidden"
            :disabled="uploadingImage"
            @change="handleImageFileUpload"
          />
        </label>
        <BaseButton size="sm" @click="applyMediaPanel">Sisipkan</BaseButton>
        <BaseButton size="sm" variant="outline" @click="closeMediaPanel">Batal</BaseButton>
      </div>
    </div>

    <!-- Editor Surface -->
    <EditorContent :editor="editor" class="tiptap-editor article-prose p-4 max-h-96 overflow-y-auto" />
  </div>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import YoutubeExt from '@tiptap/extension-youtube';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import {
  Heading2,
  Heading3,
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Link2,
  ImagePlus,
  Youtube,
  Undo2,
  Redo2,
  Upload
} from 'lucide-vue-next';
import BaseButton from '@/components/common/BaseButton.vue';
import { contentService } from '@/services/contentService';
import { useToastStore } from '@/stores/toastStore';
import { resolveMediaUrl } from '@/utils/formatters';

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: 'Tulis konten artikel edukasi di sini...' }
});

const emit = defineEmits(['update:modelValue']);

const toast = useToastStore();
const activePanel = ref(''); // '' | 'link' | 'image' | 'youtube'
const mediaUrlInput = ref('');
const uploadingImage = ref(false);

const editor = useEditor({
  content: props.modelValue,
  extensions: [
    StarterKit,
    Image.configure({ HTMLAttributes: { loading: 'lazy' } }),
    YoutubeExt.configure({ controls: true, nocookie: true }),
    Link.configure({ openOnClick: false }),
    Placeholder.configure({ placeholder: props.placeholder })
  ],
  onUpdate: ({ editor: ed }) => {
    emit('update:modelValue', ed.getHTML());
  }
});

watch(
  () => props.modelValue,
  (val) => {
    if (editor.value && val !== editor.value.getHTML()) {
      editor.value.commands.setContent(val || '', false);
    }
  }
);

onBeforeUnmount(() => {
  editor.value?.destroy();
});

const formatButtons = computed(() => {
  const ed = editor.value;
  if (!ed) return [];
  return [
    {
      label: 'Heading 2',
      icon: Heading2,
      isActive: () => ed.isActive('heading', { level: 2 }),
      action: () => ed.chain().focus().toggleHeading({ level: 2 }).run()
    },
    {
      label: 'Heading 3',
      icon: Heading3,
      isActive: () => ed.isActive('heading', { level: 3 }),
      action: () => ed.chain().focus().toggleHeading({ level: 3 }).run()
    },
    {
      label: 'Tebal',
      icon: Bold,
      isActive: () => ed.isActive('bold'),
      action: () => ed.chain().focus().toggleBold().run()
    },
    {
      label: 'Miring',
      icon: Italic,
      isActive: () => ed.isActive('italic'),
      action: () => ed.chain().focus().toggleItalic().run()
    },
    {
      label: 'Daftar Poin',
      icon: List,
      isActive: () => ed.isActive('bulletList'),
      action: () => ed.chain().focus().toggleBulletList().run()
    },
    {
      label: 'Daftar Nomor',
      icon: ListOrdered,
      isActive: () => ed.isActive('orderedList'),
      action: () => ed.chain().focus().toggleOrderedList().run()
    },
    {
      label: 'Kutipan',
      icon: Quote,
      isActive: () => ed.isActive('blockquote'),
      action: () => ed.chain().focus().toggleBlockquote().run()
    }
  ];
});

const panelPlaceholder = computed(() => {
  if (activePanel.value === 'image') return 'Tempel URL gambar (https://...)';
  if (activePanel.value === 'youtube') return 'Tempel URL video YouTube (https://www.youtube.com/watch?v=...)';
  return 'Tempel URL tautan (https://...)';
});

function toggleMediaPanel(type) {
  if (activePanel.value === type) {
    closeMediaPanel();
    return;
  }
  activePanel.value = type;
  mediaUrlInput.value = type === 'link' ? editor.value?.getAttributes('link').href || '' : '';
}

function closeMediaPanel() {
  activePanel.value = '';
  mediaUrlInput.value = '';
}

function applyMediaPanel() {
  const url = mediaUrlInput.value.trim();
  if (!editor.value) return;

  if (activePanel.value === 'link') {
    if (!url) {
      editor.value.chain().focus().unsetLink().run();
    } else {
      editor.value.chain().focus().setLink({ href: url }).run();
    }
  } else if (activePanel.value === 'image' && url) {
    editor.value.chain().focus().setImage({ src: resolveMediaUrl(url) }).run();
  } else if (activePanel.value === 'youtube' && url) {
    editor.value.chain().focus().setYoutubeVideo({ src: url }).run();
  }
  closeMediaPanel();
}

async function handleImageFileUpload(event) {
  const file = event.target.files?.[0];
  if (!file || !editor.value) return;
  uploadingImage.value = true;
  try {
    const res = await contentService.uploadThumbnail(file);
    const uploadedUrl = resolveMediaUrl(res.data?.thumbnail_url || '');
    if (uploadedUrl) {
      editor.value.chain().focus().setImage({ src: uploadedUrl }).run();
      toast.success('Gambar berhasil diunggah dan disisipkan.');
      closeMediaPanel();
    }
  } catch (err) {
    toast.error(err.message || 'Gagal mengunggah gambar.');
  } finally {
    uploadingImage.value = false;
    event.target.value = '';
  }
}
</script>
