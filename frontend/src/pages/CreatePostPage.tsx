import { useEffect, useRef, useState, type FormEvent } from "react"
import { createPost, type CreatePostInput } from "../api/posts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { PostFormGuide, PostManagementIntro } from '../components/posts/PostManagementLayout'

type FormValues = Omit<CreatePostInput, 'image' | 'area'> & {
  area: string
}

export function CreatePostPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [values, setValues] = useState<FormValues>({
    type: 'LOST',
    title: '',
    description: '',
    species: 'DOG',
    city: '',
    area: '',
  });

  const [image, setImage] = useState<File | null>(null);
  const [validationError, setValidationError] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    }
  }, [previewUrl]);

  const createMutation = useMutation({
    mutationFn: createPost,
    onSuccess: async created => {
      await queryClient.invalidateQueries({ queryKey: ['posts'] })
      void navigate(`/posts/${created.id}`)
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !values.title.trim() ||
      !values.description.trim() ||
      !values.city.trim()
    ) {
      setValidationError('Συμπλήρωσε τίτλο, περιγραφή και πόλη.');
      return;
    }

    if (!image) {
      setValidationError('Επίλεξε φωτογραφία.');
      return;
    }

    if (!image.type.startsWith('image/')) {
      setValidationError('Το αρχείο πρέπει να είναι εικόνα.');
      return;
    }

    if (image.size > 5 * 1024 * 1024) {
      setValidationError('Η εικόνα πρέπει να είναι μικρότερη από 5 MB.');
      return;
    }

    if (createMutation.isPending) return;

    setValidationError('');
    createMutation.mutate({
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
      city: values.city.trim(),
      area: values.area.trim() || undefined,
      image,
    });
  }

    return (
      <section className="paw-public-page paw-post-form-page">
        <PostManagementIntro
          eyebrow="ΔΗΜΟΣΙΕΥΣΗ"
          title="Δημιουργία αγγελίας"
          description="Συμπλήρωσε τα στοιχεία του κατοικιδίου, πρόσθεσε φωτογραφία και δήλωσε την περιοχή όπου χάθηκε ή βρέθηκε."
        />

        <div className="paw-post-form-layout">
          <form onSubmit={handleSubmit} className="paw-post-form-panel">
          <div className="paw-post-form-grid">
            <label className="paw-post-field">
              Κατηγορία
              <select
                value={values.type}
                onChange={event =>
                  setValues(previous => ({
                    ...previous,
                    type: event.target.value as FormValues['type'],
                  }))
                }
              >
                <option value="LOST">Χάθηκε</option>
                <option value="FOUND">Βρέθηκε</option>
              </select>
            </label>

            <label className="paw-post-field">
              Είδος ζώου
              <select
                value={values.species}
                onChange={event =>
                  setValues(previous => ({
                    ...previous,
                    species: event.target.value as FormValues['species'],
                  }))
                }
              >
                <option value="DOG">Σκύλος</option>
                <option value="CAT">Γάτα</option>
                <option value="OTHER">Άλλο</option>
              </select>
            </label>
          </div>

          <label className="paw-post-field">
            Τίτλος αγγελίας *
            <input
              required
              maxLength={255}
              placeholder="π.χ. Χάθηκε ο Μίλο στην Καλαμαριά"
              value={values.title}
              onChange={event =>
                setValues(previous => ({
                  ...previous,
                  title: event.target.value,
                }))
              }
            />
          </label>

          <label className="paw-post-field">
            Περιγραφή *
            <textarea
              required
              rows={6}
              maxLength={2000}
              placeholder="Περιέγραψε το ζωάκι και πού το είδες τελευταία."
              value={values.description}
              onChange={event =>
                setValues(previous => ({
                  ...previous,
                  description: event.target.value,
                }))
              }
            />
            <small>Μέχρι 2.000 χαρακτήρες.</small>
          </label>

          <div className="paw-post-form-grid">
            <label className="paw-post-field">
              Πόλη *
              <input
                required
                maxLength={255}
                placeholder="π.χ. Θεσσαλονίκη"
                value={values.city}
                onChange={event =>
                  setValues(previous => ({
                    ...previous,
                    city: event.target.value,
                  }))
                }
              />
            </label>

            <label className="paw-post-field">
              Περιοχή
              <input
                maxLength={255}
                placeholder="π.χ. Καλαμαριά"
                value={values.area}
                onChange={event =>
                  setValues(previous => ({
                    ...previous,
                    area: event.target.value,
                  }))
                }
              />
            </label>
          </div>

          <div className="paw-post-upload">
          <label className="paw-post-field" htmlFor="create-post-image">
            Φωτογραφία *
            <small>Αρχείο εικόνας · μέχρι 5 MB</small>
          </label>
            <input
              id="create-post-image"
              ref={imageInputRef}
              type="file"
              accept="image/*"
              required
              onChange={event => {
                const file = event.target.files?.[0] ?? null;
                setImage(file);
                setPreviewUrl(file ? URL.createObjectURL(file) : null);
              }}
            />
            {previewUrl && (
              <>
                <img src={previewUrl} alt="Προεπισκόπηση φωτογραφίας αγγελίας" />
                <button
                  type="button"
                  className="paw-post-remove-image"
                  onClick={() => {
                    setImage(null)
                    setPreviewUrl(null)
                    if (imageInputRef.current) imageInputRef.current.value = ''
                  }}
                >
                  Αφαίρεση φωτογραφίας
                </button>
              </>
            )}
          </div>

          {validationError && (
            <p role="alert" className="paw-post-form-error">
              {validationError}
            </p>
          )}

          {createMutation.isError && (
            <p role="alert" className="paw-post-form-error">
              Δεν δημοσιεύτηκε η αγγελία. Προσπάθησε ξανά.
            </p>
          )}

          <div className="paw-post-form-actions">
              <button
                type="button"
                disabled={createMutation.isPending}
                onClick={() => void navigate('/posts/my')}
              >
                Άκυρο
              </button>

              <button
                type="submit"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending
                  ? 'Δημοσίευση...'
                  : 'Δημοσίευση αγγελίας'}
              </button>
          </div>
          </form>
          <PostFormGuide />
        </div>
      </section>
    )
  }
