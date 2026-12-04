'use client';

import { startTransition, useActionState, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { submitGuestPost, type GuestPostFormState } from '@/app/blog/write-for-us/actions';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Checkbox } from './ui/checkbox';
import { Button } from './ui/button';
import { FieldLabel, HelperText, ErrorText } from './ui/field';

const initialState: GuestPostFormState = { status: 'idle' };
const MAX_MB = 2.5;

export function GuestPostForm() {
  const [state, formAction, pending] = useActionState(submitGuestPost, initialState);
  const [fileError, setFileError] = useState<string | null>(null);

  // Submitting through a handler (not the form's action prop) stops React resetting the
  // fields when the server sends back validation errors.
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const file = data.get('file');
    if (file instanceof File && file.size > MAX_MB * 1024 * 1024) {
      setFileError(`The file is over ${MAX_MB} MB. Compress or remove large images and try again.`);
      return;
    }
    setFileError(null);
    startTransition(() => formAction(data));
  }

  if (state.status === 'success') {
    return (
      <div className="ds-card" style={{ maxWidth: '620px' }}>
        <h2 className="h4">Submission received</h2>
        <p className="body text-text-muted" style={{ marginTop: '8px' }}>
          Thanks for writing for us. We review every submission and will email you within 10 working days with our
          decision or suggested edits.
        </p>
      </div>
    );
  }

  const err = state.fieldErrors ?? {};
  const fileMsg = fileError ?? err.file;

  return (
    <form onSubmit={onSubmit} className="ds-card ds-stack" style={{ gap: '20px', maxWidth: '620px' }} noValidate>
      <div>
        <h2 className="h4">Submit your article</h2>
        <p className="small text-text-muted">Fields marked * are required.</p>
      </div>

      {/* Honeypot; hidden from people, bots that fill every field trip it. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Input id="name" name="name" label="Full name" placeholder="Ada Okafor" autoComplete="name" required error={err.name} />
      <Input
        id="email"
        name="email"
        type="email"
        label="Email address"
        placeholder="ada@example.com"
        autoComplete="email"
        required
        error={err.email}
      />
      <Input
        id="title"
        name="title"
        label="Working title"
        placeholder="How we cut our school's admin time in half"
        required
        error={err.title}
      />
      <Textarea
        id="bio"
        name="bio"
        label="Short bio"
        rows={3}
        maxLength={400}
        placeholder="Ada is an operations lead at a Lagos logistics firm who writes about practical automation."
        helper="One or two sentences, written in the third person. This appears under your article."
        required
        error={err.bio}
      />
      <Input
        id="link"
        name="link"
        type="url"
        label="Profile link"
        placeholder="https://www.linkedin.com/in/your-name"
        helper="Optional. LinkedIn, your website or a portfolio. We add it to your bio."
        error={err.link}
      />

      <div className="ds-field">
        <FieldLabel htmlFor="file" required>
          Article file
        </FieldLabel>
        <input
          id="file"
          name="file"
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="ds-control"
          aria-invalid={!!fileMsg}
          aria-describedby={fileMsg ? 'file-err' : 'file-help'}
          required
          onChange={() => setFileError(null)}
        />
        {fileMsg ? (
          <ErrorText id="file-err">{fileMsg}</ErrorText>
        ) : (
          <HelperText id="file-help">
            Word (.docx), up to {MAX_MB} MB. Put your title at the top. Images can go in the document.
          </HelperText>
        )}
      </div>

      <Textarea
        id="note"
        name="note"
        label="Note to the editor"
        rows={3}
        maxLength={1500}
        placeholder="Anything we should know, such as where an idea came from or images you can send separately."
        helper="Optional."
        error={err.note}
      />

      <Checkbox id="agreed" name="agreed" required>
        This article is my own original work, has not been published elsewhere, and I agree to the guidelines above and
        the <Link href="/privacy">privacy policy</Link>.
      </Checkbox>
      {err.agreed && <p className="small ds-error-text">{err.agreed}</p>}

      {state.status === 'error' && state.message && <p className="small ds-error-text">{state.message}</p>}

      <Button variant="primary" size="lg" type="submit" loading={pending}>
        Submit article
      </Button>
    </form>
  );
}
