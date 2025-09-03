"use client";
import { useEffect, useState } from "react";

export default function Home() {
  const API = "https://jsonplaceholder.typicode.com/posts";

  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState({ title: "", body: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // READ
  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API}?_limit=8`);
        const data = await res.json();
        setPosts(data);
      } catch (e) {
        setError("Gagal memuat data.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const resetForm = () => {
    setForm({ title: "", body: "" });
    setEditingId(null);
  };

  // CREATE
  async function createPost() {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, userId: 1 }),
      });
      const newPost = await res.json();
      setPosts((prev) => [newPost, ...prev]);
      resetForm();
    } catch {
      setError("Gagal menambah data.");
    } finally {
      setSubmitting(false);
    }
  }

  // UPDATE
  async function updatePost() {
    if (!editingId) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`${API}/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, userId: 1 }),
      });
      const updated = await res.json();
      setPosts((prev) => prev.map((p) => (p.id === editingId ? updated : p)));
      resetForm();
    } catch {
      setError("Gagal mengubah data.");
    } finally {
      setSubmitting(false);
    }
  }

  // DELETE
  async function deletePost(id) {
    setError("");
    try {
      await fetch(`${API}/${id}`, { method: "DELETE" });
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch {
      setError("Gagal menghapus data.");
    }
  }

  // SUBMIT
  function onSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      setError("Judul dan isi wajib diisi.");
      return;
    }
    editingId ? updatePost() : createPost();
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto p-6">
        {/* Judul utama */}
        <h1 className="text-3xl font-bold text-center mb-6 text-blue-700">
          CRUD
        </h1>

        {/* Card Form */}
        <div className="bg-white rounded-2xl shadow p-5 mb-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-800">
            {editingId ? "Edit Post" : "Tambah Post"}
          </h2>
          {error && (
            <div className="mb-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}
          <form onSubmit={onSubmit} className="space-y-3">
            <input
              className="w-full border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-400 text-gray-800"
              placeholder="Judul"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
            <textarea
              className="w-full border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-400 text-gray-800"
              placeholder="Isi"
              rows={3}
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting ? "Proses..." : editingId ? "Update" : "Tambah"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 rounded-xl bg-gray-200 text-gray-800 hover:bg-gray-300"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* List */}
        <div className="bg-white rounded-2xl shadow p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Daftar Post</h2>
            {loading && <span className="text-sm text-gray-500">Memuat…</span>}
          </div>

          <ul className="space-y-3">
            {posts.map((post) => (
              <li
                key={post.id}
                className="border rounded-xl p-4 flex items-start justify-between"
              >
                <div className="pr-3">
                  <h3 className="font-semibold text-blue-600">{post.title}</h3>
                  <p className="text-gray-700">{post.body}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => {
                      setEditingId(post.id);
                      setForm({ title: post.title, body: post.body });
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="px-3 py-1 rounded-lg bg-yellow-400 text-white hover:bg-yellow-500"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deletePost(post.id)}
                    className="px-3 py-1 rounded-lg bg-red-500 text-white hover:bg-red-600"
                  >
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {!loading && posts.length === 0 && (
            <div className="text-center text-gray-500 py-6">
              Tidak ada data.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}