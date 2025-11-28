import { useEffect, useMemo, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'student-notes'
const emptyForm = { subject: '', summary: '' }

function App() {
  const [notes, setNotes] = useState(() => {
    try {
      const cached = localStorage.getItem(STORAGE_KEY)
      return cached ? JSON.parse(cached) : []
    } catch (error) {
      console.error('Unable to read notes from storage', error)
      return []
    }
  })
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
  }, [notes])

  const isEditing = useMemo(() => Boolean(editingId), [editingId])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const subject = form.subject.trim()
    const summary = form.summary.trim()
    if (!subject || !summary) return

    if (isEditing) {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === editingId ? { ...note, subject, summary, updatedAt: Date.now() } : note
        )
      )
      setEditingId(null)
    } else {
      const newNote = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        subject,
        summary,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }
      setNotes((prev) => [newNote, ...prev])
    }

    setForm(emptyForm)
  }

  const handleEdit = (note) => {
    setEditingId(note.id)
    setForm({ subject: note.subject, summary: note.summary })
  }

  const handleDelete = (id) => {
    setNotes((prev) => prev.filter((note) => note.id !== id))
    if (editingId === id) {
      setEditingId(null)
      setForm(emptyForm)
    }
  }

  const handleCancel = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  const formatDate = (timestamp) => {
    const date = new Date(timestamp)
    return date.toLocaleString()
  }

  return (
    <main className="app">
      <section className="panel">
        <h1>Student Notes</h1>
        <p className="subhead">
          Jot down quick reminders, edit them later, and keep everything safe in your browser.
        </p>

        <form className="note-form" onSubmit={handleSubmit}>
          <label>
            Subject
            <input
              name="subject"
              placeholder="e.g. Biology quiz"
              value={form.subject}
              onChange={handleChange}
              maxLength={60}
            />
          </label>

          <label>
            Notes
            <textarea
              name="summary"
              placeholder="Add key points, due dates, or study reminders."
              value={form.summary}
              onChange={handleChange}
              rows={4}
            />
          </label>

          <div className="form-actions">
            {isEditing && (
              <button type="button" className="ghost" onClick={handleCancel}>
                Cancel
              </button>
            )}
            <button type="submit">{isEditing ? 'Update Note' : 'Save Note'}</button>
          </div>
        </form>
      </section>

      <section className="notes">
        <header>
          <h2>Saved Notes</h2>
          <span>{notes.length} {notes.length === 1 ? 'note' : 'notes'}</span>
        </header>

        {notes.length === 0 ? (
          <p className="empty-state">No notes yet. Add your first note above!</p>
        ) : (
          <ul>
            {notes.map((note) => (
              <li key={note.id} className="note-card">
                <div className="note-head">
                  <h3>{note.subject}</h3>
                  <div className="note-actions">
                    <button type="button" onClick={() => handleEdit(note)}>
                      Edit
                    </button>
                    <button type="button" className="danger" onClick={() => handleDelete(note.id)}>
                      Delete
                    </button>
                  </div>
                </div>
                <p className="note-body">{note.summary}</p>
                <small>
                  Updated {formatDate(note.updatedAt)}
                  {note.createdAt !== note.updatedAt && ' (edited)'}
                </small>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
