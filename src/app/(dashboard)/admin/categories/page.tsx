"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Tags, Plus, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { adminService } from "@/services/adminService";

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<
    Awaited<ReturnType<typeof adminService.listCategories>>
  >([]);
  const [kindFilter, setKindFilter] = useState("");
  const [kind, setKind] = useState("SPECIALTY");
  const [name, setName] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadCategories = useCallback(async () => {
    try {
      const data = await adminService.listCategories(kindFilter || undefined);
      setItems(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load categories."
      );
    }
  }, [kindFilter]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadCategories(), 0);
    return () => window.clearTimeout(id);
  }, [loadCategories]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setError("");
    setMessage("");
    try {
      await adminService.createCategory({
        kind,
        name: name.trim(),
        sortOrder: Number(sortOrder) || 0,
      });
      setName("");
      await loadCategories();
      setMessage("Category added.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create category."
      );
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this category?")) return;
    try {
      await adminService.deleteCategory(id);
      await loadCategories();
      setMessage("Category deleted.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete category."
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Specialties & Categories
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage healthcare specialties, departments, organization types, event
          and course categories.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-[220px_1fr_110px_auto]"
      >
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
        >
          <option value="SPECIALTY">Specialty</option>
          <option value="DEPARTMENT">Department</option>
          <option value="JOB_CATEGORY">Job Category</option>
          <option value="ORGANIZATION_TYPE">Organization Type</option>
          <option value="COURSE_CATEGORY">Course Category</option>
          <option value="EVENT_CATEGORY">Event Category</option>
        </select>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name (e.g., Cardiology)"
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
        />
        <input
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          placeholder="Order"
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          <Plus size={16} />
          Add
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-semibold text-brand-dark">
            <Tags size={18} className="text-brand-secondary" />
            Configured Master Values ({items.length})
          </h2>
          <select
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          >
            <option value="">All Kinds</option>
            <option value="SPECIALTY">Specialties</option>
            <option value="DEPARTMENT">Departments</option>
            <option value="JOB_CATEGORY">Job Categories</option>
            <option value="ORGANIZATION_TYPE">Organization Types</option>
            <option value="COURSE_CATEGORY">Course Categories</option>
            <option value="EVENT_CATEGORY">Event Categories</option>
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3"
            >
              <div>
                <p className="text-[11px] font-medium text-brand-secondary">
                  {item.kind}
                </p>
                <p className="font-semibold text-brand-dark">{item.name}</p>
              </div>
              <button
                type="button"
                onClick={() => void handleDelete(item.id)}
                className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

