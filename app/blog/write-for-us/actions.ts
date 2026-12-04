'use server';

import { z } from 'zod';
import { sendGuestPostSubmission } from '@/lib/mailer';

/** Graph sendMail caps a whole request at ~4 MB and base64 adds a third, so keep files under 2.5 MB. */
const MAX_FILE_BYTES = 2.5 * 1024 * 1024;
const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const schema = z.object({
  name: z.string().trim().min(1, 'Enter your full name.').max(100),
  email: z.string().trim().email('Enter a valid email address.').max(200),
  title: z.string().trim().min(5, 'Give your article a working title.').max(160),
  bio: z
    .string()
    .trim()
    .min(20, 'Add a short bio of at least one sentence.')
    .max(400, 'Keep your bio under 400 characters.'),
  link: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v), 'Enter a full link starting with https://')
    .optional()
    .default(''),
  note: z.string().trim().max(1500, 'Keep your note under 1,500 characters.').optional().default(''),
  agreed: z.literal('on', { message: 'Confirm the article is yours and you agree to the guidelines.' }),
  // Honeypot: real users never fill this in.
  website: z.string().max(0).optional().or(z.literal('')),
});

type FieldKey = 'name' | 'email' | 'title' | 'bio' | 'link' | 'note' | 'file' | 'agreed';

export interface GuestPostFormState {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: Partial<Record<FieldKey, string>>;
}

function str(v: FormDataEntryValue | null) {
  return typeof v === 'string' ? v : '';
}

export async function submitGuestPost(_prev: GuestPostFormState, formData: FormData): Promise<GuestPostFormState> {
  const parsed = schema.safeParse({
    name: str(formData.get('name')),
    email: str(formData.get('email')),
    title: str(formData.get('title')),
    bio: str(formData.get('bio')),
    link: str(formData.get('link')),
    note: str(formData.get('note')),
    agreed: formData.get('agreed'),
    website: str(formData.get('website')),
  });

  const fieldErrors: GuestPostFormState['fieldErrors'] = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as FieldKey;
      if (key && !fieldErrors[key]) {
        fieldErrors[key] =
          key === 'agreed' ? 'Confirm the article is yours and you agree to the guidelines.' : issue.message;
      }
    }
  }

  const file = formData.get('file');
  let bytes: Buffer | null = null;
  if (!(file instanceof File) || file.size === 0) {
    fieldErrors.file = 'Attach your article as a Word (.docx) file.';
  } else if (!/\.docx$/i.test(file.name)) {
    fieldErrors.file = 'Upload a Word (.docx) file. In Google Docs, use File > Download > Microsoft Word.';
  } else if (file.size > MAX_FILE_BYTES) {
    fieldErrors.file = 'The file is over 2.5 MB. Compress or remove large images and try again; we can collect images later.';
  } else {
    bytes = Buffer.from(await file.arrayBuffer());
    // A .docx is a zip archive, so it must start with "PK".
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
      fieldErrors.file = 'That file does not look like a valid Word document.';
      bytes = null;
    }
  }

  if (!parsed.success || !bytes || Object.keys(fieldErrors).length) {
    return { status: 'error', message: 'Check the highlighted fields and try again.', fieldErrors };
  }

  if (parsed.data.website) {
    // Honeypot tripped: pretend success, send nothing.
    return { status: 'success' };
  }

  const safeName = (file as File).name.replace(/[^\w.\- ]+/g, '_').slice(0, 120);
  const result = await sendGuestPostSubmission({
    name: parsed.data.name,
    email: parsed.data.email,
    title: parsed.data.title,
    bio: parsed.data.bio,
    link: parsed.data.link ?? '',
    note: parsed.data.note ?? '',
    file: { name: safeName, contentType: DOCX_TYPE, contentBytes: bytes.toString('base64') },
  });

  if (!result.ok) return { status: 'error', message: result.error };
  return { status: 'success' };
}
